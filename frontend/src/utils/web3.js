import Web3 from "web3";
import LendingPlatformABI from "./LendingPlatform.json";
const CONTRACT_ADDRESS = "0x..."; // replace with deployed contract address

const getWeb3 = async () => {
  if (window.ethereum) {
    const web3 = new Web3(window.ethereum);
    await window.ethereum.request({ method: "eth_requestAccounts" });
    return web3;
  }
  alert("MetaMask not detected");
};

const getContract = async (web3) => {
  return new web3.eth.Contract(LendingPlatformABI, CONTRACT_ADDRESS);
};

export { getWeb3, getContract };
