import React, { useState, useEffect } from 'react';
import { useAuth } from '@clerk/clerk-react';
import { FaBell } from 'react-icons/fa';

const Alerts = () => {
  const { getToken } = useAuth();
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAlerts();
  }, []);

  const fetchAlerts = async () => {
    try {
      const token = await getToken();
      const res = await fetch('/api/alerts', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setAlerts(data);
    } catch (error) {
      console.error('Error fetching alerts:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="card">Loading alerts...</div>;
  }

  return (
    <div className="card">
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '1rem' }}>
        <FaBell size={30} color="#4A90E2" />
        <h2 style={{ marginLeft: '1rem' }}>Fraud Alerts</h2>
      </div>
      {alerts.length === 0 ? (
        <p>No alerts.</p>
      ) : (
        <ul className="alert-list">
          {alerts.map((alert) => (
            <li key={alert.id} className="alert-item">
              <strong>{alert.message}</strong>
              <br />
              <small>{new Date(alert.timestamp).toLocaleString()}</small>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default Alerts;