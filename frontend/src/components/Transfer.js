import React, { useState } from 'react';
import { useAuth } from '@clerk/clerk-react';
import { FaExchangeAlt } from 'react-icons/fa';

const Transfer = () => {
  const { getToken } = useAuth();
  const [toUserId, setToUserId] = useState('');
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);

  const handleTransfer = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const token = await getToken();
      const res = await fetch('/api/transfer', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ toUserId, amount })
      });
      const data = await res.json();
      alert(data.message || data.error);
      if (res.ok) {
        setToUserId('');
        setAmount('');
      }
    } catch (error) {
      alert('Transfer failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '1rem' }}>
        <FaExchangeAlt size={30} color="#4A90E2" />
        <h2 style={{ marginLeft: '1rem' }}>Transfer Money</h2>
      </div>
      <form onSubmit={handleTransfer}>
        <div className="form-group">
          <label htmlFor="toUserId">Recipient User ID</label>
          <input
            id="toUserId"
            type="text"
            placeholder="Enter recipient's user ID"
            value={toUserId}
            onChange={(e) => setToUserId(e.target.value)}
            required
          />
        </div>
        <div className="form-group">
          <label htmlFor="amount">Amount ($)</label>
          <input
            id="amount"
            type="number"
            placeholder="Enter amount"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            min="0.01"
            step="0.01"
            required
          />
        </div>
        <button type="submit" className="btn" disabled={loading}>
          {loading ? 'Processing...' : 'Transfer'}
        </button>
      </form>
    </div>
  );
};

export default Transfer;