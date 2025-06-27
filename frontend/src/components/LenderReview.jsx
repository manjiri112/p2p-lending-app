// components/LenderReview.jsx
import React, { useEffect, useState } from 'react';

const LenderReview = ({ contract, account }) => {
  const [pendingLoans, setPendingLoans] = useState([]);

  useEffect(() => {
    const fetchPendingLoans = async () => {
      if (!contract) return;
      try {
        const totalLoans = await contract.totalLoans();
        const loans = [];
        for (let i = 0; i < totalLoans; i++) {
          const loan = await contract.loans(i);
          if (!loan.isApproved) {
            loans.push({ ...loan, id: i });
          }
        }
        setPendingLoans(loans);
      } catch (err) {
        console.error('Error fetching pending loans:', err);
      }
    };

    fetchPendingLoans();
  }, [contract]);

  const approveLoan = async (id) => {
    try {
      const tx = await contract.approveLoan(id);
      await tx.wait();
      alert('Loan Approved!');
    } catch (err) {
      console.error('Approve failed:', err);
      alert('Approval failed');
    }
  };

  return (
    <div>
      <h2>Pending Loan Approvals</h2>
      {pendingLoans.length === 0 ? (
        <p>No pending loans</p>
      ) : (
        <ul>
          {pendingLoans.map((loan) => (
            <li key={loan.id}>
              Amount: {loan.amount.toString()} | Interest: {loan.interestRate}% | Duration: {loan.duration} days
              <button onClick={() => approveLoan(loan.id)}>Approve</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default LenderReview;
