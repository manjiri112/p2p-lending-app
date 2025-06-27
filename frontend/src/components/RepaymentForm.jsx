// components/RepaymentForm.jsx
import React, { useState } from 'react';

const RepaymentForm = ({ contract }) => {
  const [loanId, setLoanId] = useState('');
  const [amount, setAmount] = useState('');

  const handleRepay = async () => {
    try {
      const tx = await contract.repayLoan(loanId, ethers.parseUnits(amount, 18));
      await tx.wait();
      alert('Repayment successful!');
    } catch (err) {
      console.error('Repayment failed:', err);
      alert('Repayment failed');
    }
  };

  return (
    <div>
      <h2>Repay Loan</h2>
      <input
        type="number"
        placeholder="Loan ID"
        value={loanId}
        onChange={(e) => setLoanId(e.target.value)}
      />
      <input
        type="text"
        placeholder="Amount (in tokens)"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
      />
      <button onClick={handleRepay}>Repay</button>
    </div>
  );
};

export default RepaymentForm;
