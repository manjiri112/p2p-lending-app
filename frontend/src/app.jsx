import React, { useEffect, useState } from 'react';
import { ethers } from 'ethers';
import LoanForm from './components/loanform';
import LoanList from './components/loanlist';
import LenderReview from './components/LenderReview';
import RepaymentSchedule from './components/RepaymentSchedule';
import RepaymentForm from './components/RepaymentForm';
import LoanClosure from './components/LoanClosure';
import Chart from './components/Chart';
import LendingPlatformABI from './abi/LendingPlatform.json';
import './components/styles.css';
import { getLendingContract, requestLoan, fetchActiveLoans } from './utils/contractUtils';

const CONTRACT_ADDRESS = '0x28eC5691CBF592f93d65f7305982794c79144AA8'; // ✅ Latest deployed contract

const App = () => {
  const [account, setAccount] = useState('');
  const [contract, setContract] = useState(null);
  const [loans, setLoans] = useState([]);
  const [darkMode, setDarkMode] = useState(true);

 useEffect(() => {
  const load = async () => {
    if (window.ethereum) {
      try {
        // ✅ Auto-switch to Sepolia if not already
        const sepoliaChainId = '0xaa36a7';
        const currentChainId = await window.ethereum.request({ method: 'eth_chainId' });

        if (currentChainId !== sepoliaChainId) {
          try {
            await window.ethereum.request({
              method: 'wallet_switchEthereumChain',
              params: [{ chainId: sepoliaChainId }],
            });
          } catch (switchError) {
            alert('Please manually switch to Sepolia in MetaMask.');
            return;
          }
        }

        const provider = new ethers.BrowserProvider(window.ethereum);
        const signer = await provider.getSigner();
        const accounts = await provider.send('eth_requestAccounts', []);
        setAccount(accounts[0]);

        const lendingPlatform = new ethers.Contract(CONTRACT_ADDRESS, LendingPlatformABI.abi, signer);
        setContract(lendingPlatform);

        const totalLoans = await lendingPlatform.totalLoans();
        const loanData = [];
        for (let i = 0; i < totalLoans; i++) {
          const loan = await lendingPlatform.loans(i);
          loanData.push({ ...loan, id: i });
        }
        setLoans(loanData);
      } catch (err) {
        console.error('Wallet connection or contract loading failed:', err);
      }
    } else {
      alert('Please install MetaMask');
    }
  };

  load();
}, []);
  const requestLoan = async (amount, interestRate, duration) => {
    try {
      const collateralToken = "0xFb8A75a9dDc4C843e29086Db669Bded57e02DeA7"; // Replace with your actual collateral token
      const tx = await contract.createLoanRequest(
        ethers.parseUnits(amount, 18),
        interestRate,
        duration,
        ethers.parseUnits("10", 18),
        collateralToken,
        "Frontend loan request"
      );
      await tx.wait();
      alert('Loan Requested Successfully');
    } catch (err) {
      console.error('Request loan failed:', err);
      alert('Transaction failed');
    }
  };

  return (
    <div className={darkMode ? 'dark' : 'light'} style={{ padding: '20px', fontFamily: 'Segoe UI' }}>
      {/* 🔝 Navbar */}
      <div className="navbar">
        <div className="logo">📊 P2P Lending Dashboard</div>
        <button
          onClick={() => setDarkMode(!darkMode)}
          className="theme-toggle"
          title="Toggle Theme"
        >
          {darkMode ? '🌙' : '☀️'}
        </button>
      </div>

      <p><strong>🔗 Connected Wallet:</strong> {account}</p>

      {/* 📊 Dashboard Cards */}
      <div style={{
        display: 'flex',
        gap: '20px',
        marginTop: '20px',
        flexWrap: 'wrap'
      }}>
        <Card title="Total Loans" value={loans.length} color="#4caf50" />
        <Card title="My Address" value={account.substring(0, 8) + '...'} color="#2196f3" />
        <Card title="Contract Address" value={CONTRACT_ADDRESS.substring(0, 10) + '...'} color="#ff9800" />
      </div>

      {/* 📉 Chart */}
      <div style={{ marginTop: '30px' }}>
        <h2>📈 Loan Activity Overview</h2>
        <Chart />
      </div>

      {/* 📝 Request Loan */}
      <div id="request" style={{ marginTop: '30px' }}>
        <h2>📝 Request Loan</h2>
        <LoanForm onRequestLoan={requestLoan} />
      </div>

      {/* 📂 Active Loans */}
      <div id="active" style={{ marginTop: '30px' }}>
        <h2>📂 Active Loans</h2>
        <LoanList loans={loans} />
      </div>

      <hr />

      {/* 💼 Loan Actions */}
      <div id="review"><LenderReview contract={contract} account={account} /></div>
      <div id="repayment"><RepaymentSchedule contract={contract} account={account} /></div>
      <div><RepaymentForm contract={contract} /></div>
      <div id="closure"><LoanClosure contract={contract} /></div>

      {/* 📱 Bottom Navigation */}
      <footer className="bottom-nav">
        <a href="#request">📥 Request</a>
        <a href="#active">📂 Loans</a>
        <a href="#repayment">💳 Repay</a>
        <a href="#closure">✅ Close</a>
      </footer>
    </div>
  );
};

const Card = ({ title, value, color }) => (
  <div style={{
    backgroundColor: color,
    color: '#fff',
    borderRadius: '10px',
    padding: '20px',
    minWidth: '180px',
    flex: '1',
    textAlign: 'center',
    boxShadow: '0 4px 10px rgba(0,0,0,0.15)'
  }}>
    <h3>{title}</h3>
    <p style={{ fontSize: '1.5em', fontWeight: 'bold' }}>{value}</p>
  </div>
);

export default App;
