import React, { useState } from 'react';
import { useAuth } from '@clerk/clerk-react';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { FaCreditCard, FaCheckCircle } from 'react-icons/fa';

// Initialize Stripe
const stripePromise = loadStripe(process.env.REACT_APP_STRIPE_PUBLISHABLE_KEY || 'pk_test_ZGFybGluZy1raXRlLTkwLmNsZXJrLmFjY291bnRzLmRldiQ');

const AddFundsForm = () => {
  const { getToken } = useAuth();
  const stripe = useStripe();
  const elements = useElements();
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!stripe || !elements) return;

    setLoading(true);
    try {
      const token = await getToken();
      const res = await fetch('http://localhost:5000/api/add-funds', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ amount })
      });

      const { clientSecret } = await res.json();
      if (!res.ok) throw new Error('Failed to create payment intent');

      const { error } = await stripe.confirmCardPayment(clientSecret, {
        payment_method: {
          card: elements.getElement(CardElement),
        }
      });

      if (error) {
        alert(error.message);
      } else {
        // Confirm payment on backend
        await fetch('http://localhost:5000/api/confirm-payment', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ paymentIntentId: clientSecret.split('_secret_')[0] })
        });
        setSuccess(true);
        setAmount('');
        elements.getElement(CardElement).clear();
      }
    } catch (error) {
      alert('Payment failed: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="card">
        <div style={{ textAlign: 'center', color: '#4CAF50' }}>
          <FaCheckCircle size={50} />
          <h3>Payment Successful!</h3>
          <p>Funds have been added to your wallet.</p>
          <button
            className="btn"
            onClick={() => setSuccess(false)}
            style={{ marginTop: '1rem' }}
          >
            Add More Funds
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '1rem' }}>
        <FaCreditCard size={30} color="#4A90E2" />
        <h2 style={{ marginLeft: '1rem' }}>Add Funds</h2>
      </div>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="amount">Amount ($)</label>
          <input
            id="amount"
            type="number"
            placeholder="Enter amount to add"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            min="1"
            step="0.01"
            required
          />
        </div>
        <div className="form-group">
          <label>Card Details</label>
          <div style={{
            padding: '0.75rem',
            border: '2px solid #e0e0e0',
            borderRadius: '8px',
            background: 'white'
          }}>
            <CardElement options={{
              style: {
                base: {
                  fontSize: '16px',
                  color: '#424770',
                  '::placeholder': {
                    color: '#aab7c4',
                  },
                },
                invalid: {
                  color: '#9e2146',
                },
              },
            }} />
          </div>
        </div>
        <button
          type="submit"
          className="btn"
          disabled={!stripe || loading}
          style={{ width: '100%' }}
        >
          {loading ? 'Processing...' : `Add $${amount || '0.00'}`}
        </button>
      </form>
      <p style={{ marginTop: '1rem', fontSize: '0.9rem', color: '#666', textAlign: 'center' }}>
        🔒 Secure payment processing powered by Stripe
      </p>
    </div>
  );
};

const AddFunds = () => {
  return (
    <Elements stripe={stripePromise}>
      <AddFundsForm />
    </Elements>
  );
};

export default AddFunds;