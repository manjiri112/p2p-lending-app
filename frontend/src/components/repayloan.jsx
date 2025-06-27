import React, { useState } from 'react';

const RepaymentForm = ({ contract }) => {
  const [loanId, setLoanId] = useState('');
  const [amount, setAmount] = useState('');

  const handleRepay = async (e) => {
    e.preventDefault();
    if (!contract) {
      alert("Smart contract not connected");
      return;
    }

    try {
      const tx = await contract.repayLoan(parseInt(loanId));
      await tx.wait();
      alert(`✅ Repaid Loan ID ${loanId}`);
      setLoanId('');
      setAmount('');
    } catch (err) {
      console.error('Repayment failed:', err);
      alert('❌ Repayment failed. Check network, loan status, or token approval.');
    }
  };

  return (
    <div className="card slide-up" style={{ marginTop: '30px' }}>
      <h3>💳 Repay Loan</h3>
      <form onSubmit={handleRepay} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <input
          type="number"
          placeholder="Loan ID"
          value={loanId}
          onChange={(e) => setLoanId(e.target.value)}
          required
        />
        <button type="submit" className="btn-primary">Repay</button>
      </form>
    </div>
  );
};

export default RepaymentForm;
