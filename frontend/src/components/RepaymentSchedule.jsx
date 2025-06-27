// components/RepaymentSchedule.jsx
import React, { useEffect, useState } from 'react';

const RepaymentSchedule = ({ contract, account }) => {
  const [myLoans, setMyLoans] = useState([]);

  useEffect(() => {
    const fetchLoans = async () => {
      if (!contract) return;
      try {
        const totalLoans = await contract.totalLoans();
        const loans = [];
        for (let i = 0; i < totalLoans; i++) {
          const loan = await contract.loans(i);
          if (loan.borrower.toLowerCase() === account.toLowerCase()) {
            loans.push({ ...loan, id: i });
          }
        }
        setMyLoans(loans);
      } catch (err) {
        console.error('Error fetching loans:', err);
      }
    };

    fetchLoans();
  }, [contract, account]);

  return (
    <div>
      <h2>My Repayment Schedule</h2>
      {myLoans.length === 0 ? (
        <p>No loans found</p>
      ) : (
        <ul>
          {myLoans.map((loan) => (
            <li key={loan.id}>
              Loan ID: {loan.id} | Amount: {loan.amount.toString()} | Remaining: {loan.remainingAmount?.toString() || 'N/A'} | Status: {loan.isRepaid ? 'Repaid' : 'Ongoing'}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default RepaymentSchedule;
