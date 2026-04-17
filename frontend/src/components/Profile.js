import React, { useState, useEffect } from 'react';
import { useAuth, useUser } from '@clerk/clerk-react';
import { FaUser, FaBell, FaShieldAlt, FaCreditCard, FaSignOutAlt, FaExchangeAlt } from 'react-icons/fa';

const Profile = () => {
  const { getToken, signOut } = useAuth();
  const { user } = useUser();
  const [profile, setProfile] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    notifications: true,
    twoFactorEnabled: false
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setProfile({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        email: user.primaryEmailAddress?.emailAddress || '',
        phone: user.primaryPhoneNumber?.phoneNumber || '',
        notifications: true,
        twoFactorEnabled: user.twoFactorEnabled || false
      });
    }
  }, [user]);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      // In a real app, you'd call an API to update user profile
      // For now, we'll just show a success message
      alert('Profile updated successfully!');
    } catch (error) {
      alert('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleNotificationToggle = async () => {
    try {
      const token = await getToken();
      const res = await fetch('http://localhost:5000/api/notifications', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ enabled: !profile.notifications })
      });

      if (res.ok) {
        setProfile(prev => ({ ...prev, notifications: !prev.notifications }));
      }
    } catch (error) {
      alert('Failed to update notification settings');
    }
  };

  return (
    <div className="card">
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '2rem' }}>
        <FaUser size={30} color="#4A90E2" />
        <h2 style={{ marginLeft: '1rem' }}>Profile & Settings</h2>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '2rem' }}>
        {/* Profile Information */}
        <div>
          <h3>Personal Information</h3>
          <form onSubmit={handleUpdateProfile}>
            <div className="form-group">
              <label htmlFor="firstName">First Name</label>
              <input
                id="firstName"
                type="text"
                value={profile.firstName}
                onChange={(e) => setProfile(prev => ({ ...prev, firstName: e.target.value }))}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="lastName">Last Name</label>
              <input
                id="lastName"
                type="text"
                value={profile.lastName}
                onChange={(e) => setProfile(prev => ({ ...prev, lastName: e.target.value }))}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                value={profile.email}
                onChange={(e) => setProfile(prev => ({ ...prev, email: e.target.value }))}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="phone">Phone Number</label>
              <input
                id="phone"
                type="tel"
                value={profile.phone}
                onChange={(e) => setProfile(prev => ({ ...prev, phone: e.target.value }))}
              />
            </div>
            <button type="submit" className="btn" disabled={loading}>
              {loading ? 'Updating...' : 'Update Profile'}
            </button>
          </form>
        </div>

        {/* Security Settings */}
        <div>
          <h3>Security & Privacy</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '1rem',
              background: 'var(--card-bg)',
              borderRadius: '8px',
              border: '1px solid var(--border-color)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <FaShieldAlt size={20} color="#4A90E2" style={{ marginRight: '0.5rem' }} />
                <div>
                  <strong>Two-Factor Authentication</strong>
                  <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.9rem', color: 'var(--text-color)', opacity: 0.7 }}>
                    Add an extra layer of security
                  </p>
                </div>
              </div>
              <div style={{
                width: '50px',
                height: '24px',
                background: profile.twoFactorEnabled ? '#4CAF50' : '#ccc',
                borderRadius: '12px',
                position: 'relative',
                cursor: 'pointer',
                transition: 'background 0.3s ease'
              }}>
                <div style={{
                  width: '20px',
                  height: '20px',
                  background: 'white',
                  borderRadius: '50%',
                  position: 'absolute',
                  top: '2px',
                  left: profile.twoFactorEnabled ? '28px' : '2px',
                  transition: 'left 0.3s ease'
                }}></div>
              </div>
            </div>

            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '1rem',
              background: 'var(--card-bg)',
              borderRadius: '8px',
              border: '1px solid var(--border-color)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <FaBell size={20} color="#4A90E2" style={{ marginRight: '0.5rem' }} />
                <div>
                  <strong>Push Notifications</strong>
                  <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.9rem', color: 'var(--text-color)', opacity: 0.7 }}>
                    Receive alerts about transactions
                  </p>
                </div>
              </div>
              <div
                style={{
                  width: '50px',
                  height: '24px',
                  background: profile.notifications ? '#4CAF50' : '#ccc',
                  borderRadius: '12px',
                  position: 'relative',
                  cursor: 'pointer',
                  transition: 'background 0.3s ease'
                }}
                onClick={handleNotificationToggle}
              >
                <div style={{
                  width: '20px',
                  height: '20px',
                  background: 'white',
                  borderRadius: '50%',
                  position: 'absolute',
                  top: '2px',
                  left: profile.notifications ? '28px' : '2px',
                  transition: 'left 0.3s ease'
                }}></div>
              </div>
            </div>
          </div>

          <div style={{ marginTop: '2rem' }}>
            <h4>Account Actions</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <button
                className="btn"
                style={{ background: '#FF9800', border: 'none' }}
                onClick={() => alert('Change password functionality would be implemented here')}
              >
                <FaShieldAlt style={{ marginRight: '0.5rem' }} />
                Change Password
              </button>
              <button
                className="btn"
                style={{ background: '#f44336', border: 'none' }}
                onClick={() => signOut()}
              >
                <FaSignOutAlt style={{ marginRight: '0.5rem' }} />
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Account Summary */}
      <div style={{ marginTop: '2rem', padding: '1.5rem', background: 'var(--card-bg)', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
        <h3>Account Summary</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1rem', marginTop: '1rem' }}>
          <div style={{ textAlign: 'center' }}>
            <FaCreditCard size={24} color="#4A90E2" />
            <p style={{ margin: '0.5rem 0', fontWeight: 'bold' }}>Wallet Balance</p>
            <p style={{ color: '#4CAF50', fontSize: '1.2rem', fontWeight: 'bold' }}>$0.00</p>
          </div>
          <div style={{ textAlign: 'center' }}>
            <FaExchangeAlt size={24} color="#4A90E2" />
            <p style={{ margin: '0.5rem 0', fontWeight: 'bold' }}>Total Transactions</p>
            <p style={{ color: '#2196F3', fontSize: '1.2rem', fontWeight: 'bold' }}>0</p>
          </div>
          <div style={{ textAlign: 'center' }}>
            <FaShieldAlt size={24} color="#4A90E2" />
            <p style={{ margin: '0.5rem 0', fontWeight: 'bold' }}>Account Status</p>
            <p style={{ color: '#4CAF50', fontSize: '1.2rem', fontWeight: 'bold' }}>Active</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;