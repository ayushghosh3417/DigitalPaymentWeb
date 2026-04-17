import React, { useState } from 'react';
import { useAuth } from '@clerk/clerk-react';
import { FaMoneyBillWave, FaCreditCard, FaUniversity } from 'react-icons/fa';

const Withdraw = () => {
  const { getToken } = useAuth();
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState('bank');
  const [accountDetails, setAccountDetails] = useState({
    accountNumber: '',
    routingNumber: '',
    bankName: '',
    cardNumber: '',
    expiryDate: '',
    cvv: ''
  });
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1); // 1: amount, 2: method, 3: details, 4: confirm

  const handleWithdraw = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const token = await getToken();
      const res = await fetch('http://localhost:5000/api/withdraw', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          amount,
          method,
          accountDetails: method === 'bank' ? {
            accountNumber: accountDetails.accountNumber,
            routingNumber: accountDetails.routingNumber,
            bankName: accountDetails.bankName
          } : {
            cardNumber: accountDetails.cardNumber,
            expiryDate: accountDetails.expiryDate,
            cvv: accountDetails.cvv
          }
        })
      });

      const data = await res.json();
      if (res.ok) {
        alert('Withdrawal request submitted successfully!');
        setStep(1);
        setAmount('');
        setAccountDetails({
          accountNumber: '',
          routingNumber: '',
          bankName: '',
          cardNumber: '',
          expiryDate: '',
          cvv: ''
        });
      } else {
        alert(data.error);
      }
    } catch (error) {
      alert('Failed to process withdrawal');
    } finally {
      setLoading(false);
    }
  };

  const nextStep = () => {
    if (step === 1 && !amount) {
      alert('Please enter an amount');
      return;
    }
    setStep(step + 1);
  };

  const prevStep = () => setStep(step - 1);

  return (
    <div className="card">
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '2rem' }}>
        <FaMoneyBillWave size={30} color="#4A90E2" />
        <h2 style={{ marginLeft: '1rem' }}>Withdraw Funds</h2>
      </div>

      {/* Progress Indicator */}
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '2rem' }}>
        {[1, 2, 3, 4].map(num => (
          <div key={num} style={{
            width: '40px',
            height: '40px',
            borderRadius: '50%',
            background: step >= num ? '#4A90E2' : '#e0e0e0',
            color: step >= num ? 'white' : '#666',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 0.5rem',
            fontWeight: 'bold'
          }}>
            {num}
          </div>
        ))}
      </div>

      <form onSubmit={handleWithdraw}>
        {step === 1 && (
          <div>
            <h3>Enter Withdrawal Amount</h3>
            <div className="form-group">
              <label htmlFor="amount">Amount ($)</label>
              <input
                id="amount"
                type="number"
                placeholder="Enter amount to withdraw"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                min="1"
                step="0.01"
                required
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '2rem' }}>
              <div></div>
              <button type="button" className="btn" onClick={nextStep}>
                Next
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div>
            <h3>Select Withdrawal Method</h3>
            <div style={{ display: 'grid', gap: '1rem' }}>
              <div
                style={{
                  padding: '1rem',
                  border: `2px solid ${method === 'bank' ? '#4A90E2' : '#e0e0e0'}`,
                  borderRadius: '8px',
                  cursor: 'pointer',
                  background: method === 'bank' ? 'rgba(74, 144, 226, 0.1)' : 'transparent'
                }}
                onClick={() => setMethod('bank')}
              >
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <FaUniversity size={24} color="#4A90E2" style={{ marginRight: '1rem' }} />
                  <div>
                    <h4>Bank Transfer</h4>
                    <p style={{ margin: '0.25rem 0', fontSize: '0.9rem', color: 'var(--text-color)', opacity: 0.7 }}>
                      Transfer to your bank account (2-3 business days)
                    </p>
                  </div>
                </div>
              </div>

              <div
                style={{
                  padding: '1rem',
                  border: `2px solid ${method === 'card' ? '#4A90E2' : '#e0e0e0'}`,
                  borderRadius: '8px',
                  cursor: 'pointer',
                  background: method === 'card' ? 'rgba(74, 144, 226, 0.1)' : 'transparent'
                }}
                onClick={() => setMethod('card')}
              >
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <FaCreditCard size={24} color="#4A90E2" style={{ marginRight: '1rem' }} />
                  <div>
                    <h4>Debit Card</h4>
                    <p style={{ margin: '0.25rem 0', fontSize: '0.9rem', color: 'var(--text-color)', opacity: 0.7 }}>
                      Instant transfer to debit card (instant)
                    </p>
                  </div>
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '2rem' }}>
              <button type="button" className="btn" style={{ background: '#666' }} onClick={prevStep}>
                Back
              </button>
              <button type="button" className="btn" onClick={nextStep}>
                Next
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div>
            <h3>Enter {method === 'bank' ? 'Bank' : 'Card'} Details</h3>
            {method === 'bank' ? (
              <>
                <div className="form-group">
                  <label htmlFor="bankName">Bank Name</label>
                  <input
                    id="bankName"
                    type="text"
                    placeholder="Enter bank name"
                    value={accountDetails.bankName}
                    onChange={(e) => setAccountDetails(prev => ({ ...prev, bankName: e.target.value }))}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="routingNumber">Routing Number</label>
                  <input
                    id="routingNumber"
                    type="text"
                    placeholder="Enter routing number"
                    value={accountDetails.routingNumber}
                    onChange={(e) => setAccountDetails(prev => ({ ...prev, routingNumber: e.target.value }))}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="accountNumber">Account Number</label>
                  <input
                    id="accountNumber"
                    type="text"
                    placeholder="Enter account number"
                    value={accountDetails.accountNumber}
                    onChange={(e) => setAccountDetails(prev => ({ ...prev, accountNumber: e.target.value }))}
                    required
                  />
                </div>
              </>
            ) : (
              <>
                <div className="form-group">
                  <label htmlFor="cardNumber">Card Number</label>
                  <input
                    id="cardNumber"
                    type="text"
                    placeholder="Enter card number"
                    value={accountDetails.cardNumber}
                    onChange={(e) => setAccountDetails(prev => ({ ...prev, cardNumber: e.target.value }))}
                    required
                  />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="form-group">
                    <label htmlFor="expiryDate">Expiry Date</label>
                    <input
                      id="expiryDate"
                      type="text"
                      placeholder="MM/YY"
                      value={accountDetails.expiryDate}
                      onChange={(e) => setAccountDetails(prev => ({ ...prev, expiryDate: e.target.value }))}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="cvv">CVV</label>
                    <input
                      id="cvv"
                      type="text"
                      placeholder="CVV"
                      value={accountDetails.cvv}
                      onChange={(e) => setAccountDetails(prev => ({ ...prev, cvv: e.target.value }))}
                      required
                    />
                  </div>
                </div>
              </>
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '2rem' }}>
              <button type="button" className="btn" style={{ background: '#666' }} onClick={prevStep}>
                Back
              </button>
              <button type="button" className="btn" onClick={nextStep}>
                Next
              </button>
            </div>
          </div>
        )}

        {step === 4 && (
          <div>
            <h3>Confirm Withdrawal</h3>
            <div style={{ background: 'var(--card-bg)', padding: '1.5rem', borderRadius: '8px', border: '1px solid var(--border-color)', marginBottom: '2rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <span>Amount:</span>
                <strong>${amount}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <span>Method:</span>
                <strong>{method === 'bank' ? 'Bank Transfer' : 'Debit Card'}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <span>Processing Time:</span>
                <strong>{method === 'bank' ? '2-3 business days' : 'Instant'}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Fee:</span>
                <strong>$2.99</strong>
              </div>
            </div>
            <div style={{ background: '#FFF3CD', color: '#856404', padding: '1rem', borderRadius: '8px', marginBottom: '2rem' }}>
              <strong>Important:</strong> Withdrawals are processed within the specified timeframes. Please ensure all details are correct as withdrawals cannot be reversed.
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '2rem' }}>
              <button type="button" className="btn" style={{ background: '#666' }} onClick={prevStep}>
                Back
              </button>
              <button type="submit" className="btn" disabled={loading}>
                {loading ? 'Processing...' : 'Confirm Withdrawal'}
              </button>
            </div>
          </div>
        )}
      </form>
    </div>
  );
};

export default Withdraw;