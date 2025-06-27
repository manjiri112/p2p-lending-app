// components/LoanClosure.jsx
import React, { useEffect, useState } from 'react';

const LoanClosure = ({ contract }) => {
  const [closedLoans, setClosedLoans] = useState([]);

  useEffect(() => {
    const fetchClosedLoans = async () => {
      if (!contract) return;
      const totalLoans = await contract.totalLoans();
      const list = [];
      for (let i = 0; i < totalLoans; i++) {
        const loan = await contract.loans(i);
        if (loan.isRepaid) {
          list.push({ ...loan, id: i });
        }
      }
      setClosedLoans(list);
    };

    fetchClosedLoans();
  }, [contract]);

  return (
    <div>
      <h2>Closed Loans</h2>
      {closedLoans.length === 0 ? (
        <p>No closed loans</p>
      ) : (
        <ul>
          {closedLoans.map((loan) => (
            <li key={loan.id}>
              Loan #{loan.id} | Amount: {loan.amount.toString()} | Status: Closed
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default LoanClosure;
