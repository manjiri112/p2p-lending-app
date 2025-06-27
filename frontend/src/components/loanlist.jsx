import React from 'react';

const LoanList = ({ loans }) => {
  return (
    <div>
      <h2>Active Loan Requests</h2>
      <ul>
        {loans.map((loan, index) => (
          <li key={index}>
            <strong>Borrower:</strong> {loan.borrower}<br />
            <strong>Amount:</strong> {loan.amount} tokens<br />
            <strong>Interest:</strong> {loan.interestRate}%<br />
            <strong>Duration:</strong> {loan.duration} days<br />
            <strong>Status:</strong> {loan.isFunded ? 'Funded' : 'Pending'}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default LoanList;
