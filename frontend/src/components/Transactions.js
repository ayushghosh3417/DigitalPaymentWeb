import React, { useState, useEffect } from 'react';
import { useAuth } from '@clerk/clerk-react';
import { FaHistory } from 'react-icons/fa';

const Transactions = () => {
  const { getToken } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    try {
      const token = await getToken();
      const res = await fetch('/api/transactions', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setTransactions(data);
    } catch (error) {
      console.error('Error fetching transactions:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="card">Loading transactions...</div>;
  }

  return (
    <div className="card">
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '1rem' }}>
        <FaHistory size={30} color="#4A90E2" />
        <h2 style={{ marginLeft: '1rem' }}>Transaction History</h2>
      </div>
      {transactions.length === 0 ? (
        <p>No transactions yet.</p>
      ) : (
        <ul className="transaction-list">
          {transactions.map((tx) => (
            <li key={tx.id} className="transaction-item">
              <div>
                <strong>{tx.description || 'Transfer'}</strong>
                <br />
                <small>{new Date(tx.timestamp).toLocaleString()}</small>
              </div>
              <div className={`transaction-amount ${tx.amount < 0 ? 'negative' : ''}`}>
                {tx.amount < 0 ? '-' : '+'}${Math.abs(tx.amount).toFixed(2)}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default Transactions;