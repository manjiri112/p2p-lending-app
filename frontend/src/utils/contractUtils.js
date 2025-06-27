import { ethers } from 'ethers';
import LendingPlatformABI from '../abi/LendingPlatform.json';

// Set your contract address (ideally from your deployment summary)
const CONTRACT_ADDRESS = '0x28eC5691CBF592f93d65f7305982794c79144AA8'; // ✅ Replace with final deployed address

// Returns contract instance using signer
export const getLendingPlatformContract = async () => {
  if (!window.ethereum) throw new Error("MetaMask is not installed");
  const provider = new ethers.BrowserProvider(window.ethereum);
  const signer = await provider.getSigner();
  return new ethers.Contract(CONTRACT_ADDRESS, LendingPlatformABI.abi, signer);
};

// Helper function to get total loans
export const getTotalLoans = async () => {
  const contract = await getLendingPlatformContract();
  return await contract.totalLoans();
};

// Helper to fetch loan by ID
export const getLoanById = async (loanId) => {
  const contract = await getLendingPlatformContract();
  return await contract.loans(loanId);
};

// Request a new loan
export const requestLoan = async ({ amount, interestRate, duration, collateralAddress, collateralAmount }) => {
  const contract = await getLendingPlatformContract();
  const tx = await contract.requestLoan(
    ethers.parseUnits(amount, 18),
    interestRate,
    duration,
    collateralAddress,
    ethers.parseUnits(collateralAmount, 18)
  );
  return await tx.wait();
};

// Repay a loan
export const repayLoan = async (loanId, amount) => {
  const contract = await getLendingPlatformContract();
  const tx = await contract.repayLoan(loanId, {
    value: ethers.parseUnits(amount, 18)
  });
  return await tx.wait();
};
