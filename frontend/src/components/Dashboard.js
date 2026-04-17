import React, { useState } from 'react';
import { FaWallet, FaExchangeAlt, FaHistory, FaBell, FaChartBar, FaSignOutAlt, FaMoon, FaSun, FaCreditCard, FaUser, FaMoneyBillWave } from 'react-icons/fa';
import { UserButton } from '@clerk/clerk-react';
import { useTheme } from '../contexts/ThemeContext';
import Wallet from './Wallet';
import Transfer from './Transfer';
import Transactions from './Transactions';
import Alerts from './Alerts';
import Analytics from './Analytics';
import AddFunds from './AddFunds';
import Profile from './Profile';
import Withdraw from './Withdraw';

const Dashboard = () => {
  const { isDark, toggleTheme } = useTheme();
  const [activeTab, setActiveTab] = useState('wallet');

  const tabs = [
    { id: 'wallet', label: 'Wallet', icon: <FaWallet /> },
    { id: 'addFunds', label: 'Add Funds', icon: <FaCreditCard /> },
    { id: 'withdraw', label: 'Withdraw', icon: <FaMoneyBillWave /> },
    { id: 'transfer', label: 'Transfer', icon: <FaExchangeAlt /> },
    { id: 'transactions', label: 'History', icon: <FaHistory /> },
    { id: 'alerts', label: 'Alerts', icon: <FaBell /> },
    { id: 'analytics', label: 'Analytics', icon: <FaChartBar /> },
    { id: 'profile', label: 'Profile', icon: <FaUser /> },
  ];

  return (
    <div className="dashboard">
      <aside className="sidebar">
        <div className="sidebar-header">
          <h2>FinTech Wallet</h2>
        </div>
        <nav className="sidebar-nav">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              className={`nav-item ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </nav>
        <div className="sidebar-footer">
          <UserButton />
        </div>
      </aside>
      <main className="main-content">
        <header className="content-header">
          <h1>{tabs.find(tab => tab.id === activeTab)?.label}</h1>
          <button className="theme-toggle" onClick={toggleTheme}>
            {isDark ? <FaSun /> : <FaMoon />}
          </button>
        </header>
        <div className="content-body">
          {activeTab === 'wallet' && <Wallet />}
          {activeTab === 'addFunds' && <AddFunds />}
          {activeTab === 'withdraw' && <Withdraw />}
          {activeTab === 'transfer' && <Transfer />}
          {activeTab === 'transactions' && <Transactions />}
          {activeTab === 'alerts' && <Alerts />}
          {activeTab === 'analytics' && <Analytics />}
          {activeTab === 'profile' && <Profile />}
        </div>
      </main>
    </div>
  );
};

export default Dashboard;