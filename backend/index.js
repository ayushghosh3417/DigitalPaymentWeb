const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { Pool } = require('pg');
const { requireAuth } = require('@clerk/clerk-sdk-node');

dotenv.config();

const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

const app = express();
app.use(cors());
app.use(express.json());

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const PORT = process.env.PORT || 5000;

app.get('/', (req, res) => {
  res.send('Digital Wallet Backend');
});

// Get wallet balance
app.get('/api/wallet', requireAuth(), async (req, res) => {
  const userId = req.auth.userId;
  try {
    const result = await pool.query('SELECT * FROM wallets WHERE user_id = $1', [userId]);
    if (result.rows.length === 0) {
      // Create wallet if not exists
      await pool.query('INSERT INTO wallets (user_id, balance) VALUES ($1, $2)', [userId, 0.00]);
      res.json({ balance: 0.00 });
    } else {
      res.json({ balance: result.rows[0].balance });
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get transaction history
app.get('/api/transactions', requireAuth(), async (req, res) => {
  const userId = req.auth.userId;
  try {
    const result = await pool.query(`
      SELECT t.*, w1.user_id as from_user, w2.user_id as to_user
      FROM transactions t
      JOIN wallets w1 ON t.from_wallet_id = w1.id
      JOIN wallets w2 ON t.to_wallet_id = w2.id
      WHERE w1.user_id = $1 OR w2.user_id = $1
      ORDER BY t.timestamp DESC
    `, [userId]);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Transfer money
app.post('/api/transfer', requireAuth(), async (req, res) => {
  const { toUserId, amount } = req.body;
  const fromUserId = req.auth.userId;
  const amt = parseFloat(amount);

  if (amt <= 0) return res.status(400).json({ error: 'Invalid amount' });

  try {
    // Check sender balance
    const senderWallet = await pool.query('SELECT * FROM wallets WHERE user_id = $1', [fromUserId]);
    if (senderWallet.rows.length === 0 || senderWallet.rows[0].balance < amt) {
      return res.status(400).json({ error: 'Insufficient balance' });
    }

    // Check receiver wallet
    let receiverWallet = await pool.query('SELECT * FROM wallets WHERE user_id = $1', [toUserId]);
    if (receiverWallet.rows.length === 0) {
      await pool.query('INSERT INTO wallets (user_id, balance) VALUES ($1, $2)', [toUserId, 0.00]);
      receiverWallet = await pool.query('SELECT * FROM wallets WHERE user_id = $1', [toUserId]);
    }

    // Advanced Fraud Detection
    const fraudAlerts = [];

    // Rule 1: Large transaction threshold
    if (amt > 1000) {
      fraudAlerts.push(`Large transaction of $${amt} detected`);
    }

    // Rule 2: Check transaction frequency (more than 5 transactions in last hour)
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
    const recentTransactions = await pool.query(
      'SELECT COUNT(*) FROM transactions WHERE from_wallet_id = $1 AND created_at > $2',
      [senderWallet.rows[0].id, oneHourAgo]
    );
    if (parseInt(recentTransactions.rows[0].count) >= 5) {
      fraudAlerts.push('High transaction frequency detected - potential fraud');
    }

    // Rule 3: Check if amount is unusually high compared to user's average
    const userTransactions = await pool.query(
      'SELECT AVG(amount) as avg_amount FROM transactions WHERE from_wallet_id = $1',
      [senderWallet.rows[0].id]
    );
    const avgAmount = parseFloat(userTransactions.rows[0].avg_amount || 0);
    if (avgAmount > 0 && amt > avgAmount * 3) {
      fraudAlerts.push(`Unusual transaction amount ($${amt}) compared to average ($${avgAmount.toFixed(2)})`);
    }

    // Rule 4: Check for round number transactions (potential money laundering)
    if (amt % 1000 === 0 && amt >= 5000) {
      fraudAlerts.push('Round number transaction detected - potential money laundering');
    }

    // Rule 5: Check for transfers to same recipient multiple times in short period
    const recentToSameRecipient = await pool.query(
      'SELECT COUNT(*) FROM transactions WHERE from_wallet_id = $1 AND to_wallet_id = $2 AND created_at > $3',
      [senderWallet.rows[0].id, receiverWallet.rows[0].id, oneHourAgo]
    );
    if (parseInt(recentToSameRecipient.rows[0].count) >= 3) {
      fraudAlerts.push('Multiple transfers to same recipient in short time - potential fraud');
    }

    // Insert fraud alerts
    for (const alert of fraudAlerts) {
      await pool.query('INSERT INTO alerts (user_id, message) VALUES ($1, $2)', [fromUserId, alert]);
    }

    // Perform transfer
    await pool.query('UPDATE wallets SET balance = balance - $1 WHERE user_id = $2', [amt, fromUserId]);
    await pool.query('UPDATE wallets SET balance = balance + $1 WHERE user_id = $2', [amt, toUserId]);
    await pool.query('INSERT INTO transactions (from_wallet_id, to_wallet_id, amount, description) VALUES ($1, $2, $3, $4)',
      [senderWallet.rows[0].id, receiverWallet.rows[0].id, amt, 'Transfer']);

    res.json({
      message: 'Transfer successful',
      alerts: fraudAlerts.length > 0 ? fraudAlerts : null
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get alerts
app.get('/api/alerts', requireAuth(), async (req, res) => {
  const userId = req.auth.userId;
  try {
    const result = await pool.query('SELECT * FROM alerts WHERE user_id = $1 ORDER BY timestamp DESC', [userId]);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update notification settings
app.post('/api/notifications', requireAuth(), async (req, res) => {
  const { enabled } = req.body;
  const userId = req.auth.userId;

  try {
    // In a real app, you'd store this in a user preferences table
    // For now, we'll just return success
    res.json({ message: 'Notification settings updated', enabled });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Payment analytics (enhanced with detailed insights)
app.get('/api/analytics', requireAuth(), async (req, res) => {
  const userId = req.auth.userId;
  try {
    // Get user's wallet
    const walletResult = await pool.query('SELECT id FROM wallets WHERE user_id = $1', [userId]);
    if (walletResult.rows.length === 0) {
      return res.json({
        total_transactions: 0,
        total_amount: 0,
        monthly_spending: [],
        transaction_types: {},
        top_recipients: [],
        spending_trends: [],
        average_transaction: 0,
        largest_transaction: 0
      });
    }

    const walletId = walletResult.rows[0].id;

    // Total transactions and amount
    const totalsResult = await pool.query(`
      SELECT COUNT(*) as total_transactions, COALESCE(SUM(amount), 0) as total_amount
      FROM transactions
      WHERE from_wallet_id = $1 OR to_wallet_id = $1
    `, [walletId]);

    // Monthly spending for last 6 months
    const monthlyResult = await pool.query(`
      SELECT
        DATE_TRUNC('month', created_at) as month,
        SUM(CASE WHEN from_wallet_id = $1 THEN amount ELSE 0 END) as sent,
        SUM(CASE WHEN to_wallet_id = $1 THEN amount ELSE 0 END) as received
      FROM transactions
      WHERE (from_wallet_id = $1 OR to_wallet_id = $1) AND created_at >= NOW() - INTERVAL '6 months'
      GROUP BY DATE_TRUNC('month', created_at)
      ORDER BY month DESC
    `, [walletId]);

    // Transaction types breakdown
    const typesResult = await pool.query(`
      SELECT description, COUNT(*) as count, SUM(amount) as total
      FROM transactions
      WHERE from_wallet_id = $1
      GROUP BY description
      ORDER BY total DESC
    `, [walletId]);

    // Top recipients
    const recipientsResult = await pool.query(`
      SELECT w.user_id, SUM(t.amount) as total_sent, COUNT(*) as transaction_count
      FROM transactions t
      JOIN wallets w ON t.to_wallet_id = w.id
      WHERE t.from_wallet_id = $1
      GROUP BY w.user_id
      ORDER BY total_sent DESC
      LIMIT 5
    `, [walletId]);

    // Spending trends (daily for last 30 days)
    const trendsResult = await pool.query(`
      SELECT DATE(created_at) as date, SUM(amount) as daily_total
      FROM transactions
      WHERE from_wallet_id = $1 AND created_at >= NOW() - INTERVAL '30 days'
      GROUP BY DATE(created_at)
      ORDER BY date DESC
    `, [walletId]);

    // Average and largest transaction
    const statsResult = await pool.query(`
      SELECT
        AVG(amount) as average_transaction,
        MAX(amount) as largest_transaction
      FROM transactions
      WHERE from_wallet_id = $1
    `, [walletId]);

    const analytics = {
      total_transactions: parseInt(totalsResult.rows[0].total_transactions),
      total_amount: parseFloat(totalsResult.rows[0].total_amount),
      monthly_spending: monthlyResult.rows.map(row => ({
        month: row.month,
        sent: parseFloat(row.sent),
        received: parseFloat(row.received)
      })),
      transaction_types: typesResult.rows.reduce((acc, row) => {
        acc[row.description] = {
          count: parseInt(row.count),
          total: parseFloat(row.total)
        };
        return acc;
      }, {}),
      top_recipients: recipientsResult.rows.map(row => ({
        user_id: row.user_id,
        total_sent: parseFloat(row.total_sent),
        transaction_count: parseInt(row.transaction_count)
      })),
      spending_trends: trendsResult.rows.map(row => ({
        date: row.date,
        amount: parseFloat(row.daily_total)
      })),
      average_transaction: parseFloat(statsResult.rows[0].average_transaction || 0),
      largest_transaction: parseFloat(statsResult.rows[0].largest_transaction || 0)
    };

    res.json(analytics);
  } catch (err) {
    console.error('Analytics error:', err);
    res.status(500).json({ error: err.message });
  }
});

// Add funds via Stripe
app.post('/api/add-funds', requireAuth(), async (req, res) => {
  const { amount } = req.body;
  const userId = req.auth.userId;
  const amt = parseFloat(amount);

  if (amt <= 0) return res.status(400).json({ error: 'Invalid amount' });

  try {
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amt * 100), // Stripe uses cents
      currency: 'usd',
      metadata: { userId },
    });

    res.json({ clientSecret: paymentIntent.client_secret });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Confirm payment and add to wallet
app.post('/api/confirm-payment', requireAuth(), async (req, res) => {
  const { paymentIntentId } = req.body;
  const userId = req.auth.userId;

  try {
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
    if (paymentIntent.status === 'succeeded') {
      const amount = paymentIntent.amount / 100; // Convert back to dollars
      await pool.query('UPDATE wallets SET balance = balance + $1 WHERE user_id = $2', [amount, userId]);
      await pool.query('INSERT INTO transactions (from_wallet_id, to_wallet_id, amount, description) VALUES ((SELECT id FROM wallets WHERE user_id = $1), (SELECT id FROM wallets WHERE user_id = $1), $2, $3)',
        [userId, amount, 'Added funds']);
      res.json({ message: 'Funds added successfully' });
    } else {
      res.status(400).json({ error: 'Payment not completed' });
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Withdraw funds
app.post('/api/withdraw', requireAuth(), async (req, res) => {
  const { amount, method, accountDetails } = req.body;
  const userId = req.auth.userId;
  const amt = parseFloat(amount);
  const fee = 2.99; // Withdrawal fee
  const totalAmount = amt + fee;

  if (amt <= 0) return res.status(400).json({ error: 'Invalid amount' });

  try {
    // Check sender balance
    const senderWallet = await pool.query('SELECT * FROM wallets WHERE user_id = $1', [userId]);
    if (senderWallet.rows.length === 0 || senderWallet.rows[0].balance < totalAmount) {
      return res.status(400).json({ error: 'Insufficient balance (including fee)' });
    }

    // Deduct from wallet
    await pool.query('UPDATE wallets SET balance = balance - $1 WHERE user_id = $2', [totalAmount, userId]);

    // Create withdrawal transaction
    await pool.query('INSERT INTO transactions (from_wallet_id, to_wallet_id, amount, description) VALUES ($1, $1, $2, $3)',
      [senderWallet.rows[0].id, -amt, `Withdrawal via ${method === 'bank' ? 'Bank Transfer' : 'Debit Card'}`]);

    // In a real app, you'd integrate with payment processors for actual withdrawal
    // For now, we'll just log the withdrawal request
    console.log(`Withdrawal request: User ${userId}, Amount: $${amt}, Method: ${method}, Details:`, accountDetails);

    // Create withdrawal alert
    await pool.query('INSERT INTO alerts (user_id, message) VALUES ($1, $2)',
      [userId, `Withdrawal of $${amt} requested via ${method === 'bank' ? 'bank transfer' : 'debit card'}. Processing time: ${method === 'bank' ? '2-3 business days' : 'instant'}.`]);

    res.json({
      message: 'Withdrawal request submitted successfully',
      amount: amt,
      fee: fee,
      total: totalAmount,
      method: method,
      processingTime: method === 'bank' ? '2-3 business days' : 'instant'
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});