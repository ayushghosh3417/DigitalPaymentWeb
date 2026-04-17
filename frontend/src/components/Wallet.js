import React, { useState, useEffect } from 'react';
import { useAuth } from '@clerk/clerk-react';
import { FaWallet } from 'react-icons/fa';

const Wallet = () => {
  const { getToken } = useAuth();
  const [balance, setBalance] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBalance();
  }, []);

  const fetchBalance = async () => {
    try {
      const token = await getToken();
      const res = await fetch('/api/wallet', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setBalance(data.balance);
    } catch (error) {
      console.error('Error fetching balance:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="card">Loading...</div>;
  }

  return (
    <div className="card">
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '1rem' }}>
        <FaWallet size={30} color="#4A90E2" />
        <h2 style={{ marginLeft: '1rem' }}>Wallet Balance</h2>
      </div>
      <div className="balance">${balance.toFixed(2)}</div>
    </div>
  );
};

export default Wallet;