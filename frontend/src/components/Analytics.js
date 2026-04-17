import React, { useState, useEffect } from 'react';
import { useAuth } from '@clerk/clerk-react';
import { Bar, Line, Pie, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';
import { FaChartBar, FaChartLine, FaChartPie, FaDollarSign, FaExchangeAlt, FaCalendarAlt } from 'react-icons/fa';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

const Analytics = () => {
  const { getToken } = useAuth();
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const token = await getToken();
      const res = await fetch('http://localhost:5000/api/analytics', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setAnalytics(data);
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="card">Loading analytics...</div>;
  }

  if (!analytics) {
    return <div className="card">No analytics data available</div>;
  }

  // Monthly spending chart
  const monthlyData = {
    labels: analytics.monthly_spending.map(item =>
      new Date(item.month).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
    ).reverse(),
    datasets: [
      {
        label: 'Money Sent',
        data: analytics.monthly_spending.map(item => item.sent).reverse(),
        backgroundColor: 'rgba(255, 99, 132, 0.5)',
        borderColor: 'rgba(255, 99, 132, 1)',
        borderWidth: 1,
      },
      {
        label: 'Money Received',
        data: analytics.monthly_spending.map(item => item.received).reverse(),
        backgroundColor: 'rgba(75, 192, 192, 0.5)',
        borderColor: 'rgba(75, 192, 192, 1)',
        borderWidth: 1,
      },
    ],
  };

  // Transaction types pie chart
  const transactionTypesData = {
    labels: Object.keys(analytics.transaction_types),
    datasets: [{
      data: Object.values(analytics.transaction_types).map(type => type.total),
      backgroundColor: [
        'rgba(255, 99, 132, 0.8)',
        'rgba(54, 162, 235, 0.8)',
        'rgba(255, 205, 86, 0.8)',
        'rgba(75, 192, 192, 0.8)',
        'rgba(153, 102, 255, 0.8)',
      ],
      borderWidth: 1,
    }],
  };

  // Spending trends line chart
  const trendsData = {
    labels: analytics.spending_trends.map(item =>
      new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    ).reverse(),
    datasets: [{
      label: 'Daily Spending',
      data: analytics.spending_trends.map(item => item.amount).reverse(),
      borderColor: 'rgba(75, 192, 192, 1)',
      backgroundColor: 'rgba(75, 192, 192, 0.2)',
      tension: 0.1,
    }],
  };

  return (
    <div className="card">
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '2rem' }}>
        <FaChartBar size={30} color="#4A90E2" />
        <h2 style={{ marginLeft: '1rem' }}>Payment Analytics</h2>
      </div>

      {/* Summary Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
        <div style={{ textAlign: 'center', padding: '1rem', background: 'var(--card-bg)', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
          <FaExchangeAlt size={24} color="#4A90E2" />
          <h3>{analytics.total_transactions}</h3>
          <p>Total Transactions</p>
        </div>
        <div style={{ textAlign: 'center', padding: '1rem', background: 'var(--card-bg)', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
          <FaDollarSign size={24} color="#4A90E2" />
          <h3>${analytics.total_amount.toFixed(2)}</h3>
          <p>Total Amount</p>
        </div>
        <div style={{ textAlign: 'center', padding: '1rem', background: 'var(--card-bg)', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
          <FaChartLine size={24} color="#4A90E2" />
          <h3>${analytics.average_transaction.toFixed(2)}</h3>
          <p>Average Transaction</p>
        </div>
        <div style={{ textAlign: 'center', padding: '1rem', background: 'var(--card-bg)', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
          <FaCalendarAlt size={24} color="#4A90E2" />
          <h3>${analytics.largest_transaction.toFixed(2)}</h3>
          <p>Largest Transaction</p>
        </div>
      </div>

      {/* Charts Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '2rem' }}>
        {/* Monthly Spending */}
        <div>
          <h3>Monthly Overview</h3>
          <Bar data={monthlyData} options={{
            responsive: true,
            plugins: {
              legend: { position: 'top' },
              title: { display: true, text: 'Monthly Money Flow' },
            },
          }} />
        </div>

        {/* Transaction Types */}
        <div>
          <h3>Transaction Types</h3>
          <Doughnut data={transactionTypesData} options={{
            responsive: true,
            plugins: {
              legend: { position: 'right' },
              title: { display: true, text: 'Spending by Category' },
            },
          }} />
        </div>

        {/* Spending Trends */}
        <div style={{ gridColumn: '1 / -1' }}>
          <h3>Spending Trends (Last 30 Days)</h3>
          <Line data={trendsData} options={{
            responsive: true,
            plugins: {
              legend: { position: 'top' },
              title: { display: true, text: 'Daily Spending Pattern' },
            },
          }} />
        </div>
      </div>

      {/* Top Recipients */}
      {analytics.top_recipients.length > 0 && (
        <div style={{ marginTop: '2rem' }}>
          <h3>Top Recipients</h3>
          <div style={{ display: 'grid', gap: '0.5rem' }}>
            {analytics.top_recipients.map((recipient, index) => (
              <div key={recipient.user_id} style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '0.75rem',
                background: 'var(--card-bg)',
                borderRadius: '8px',
                border: '1px solid var(--border-color)'
              }}>
                <span>#{index + 1} User {recipient.user_id.slice(-8)}</span>
                <span>${recipient.total_sent.toFixed(2)} ({recipient.transaction_count} transactions)</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Analytics;