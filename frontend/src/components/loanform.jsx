import React, { useState } from 'react';

const LoanForm = ({ onRequestLoan }) => {
  const [amount, setAmount] = useState('');
  const [interestRate, setInterestRate] = useState('');
  const [duration, setDuration] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onRequestLoan(amount, interestRate, duration);
  };

  return (
    <form onSubmit={handleSubmit}>
      <h2>Request a Loan</h2>
      <input type="number" placeholder="Amount" value={amount} onChange={e => setAmount(e.target.value)} required />
      <input type="number" placeholder="Interest %" value={interestRate} onChange={e => setInterestRate(e.target.value)} required />
      <input type="number" placeholder="Duration (days)" value={duration} onChange={e => setDuration(e.target.value)} required />
      <button type="submit">Request Loan</button>
    </form>
  );
};

export default LoanForm;
