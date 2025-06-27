require("@nomicfoundation/hardhat-toolbox");
require("dotenv").config();

/** @type import('hardhat/config').HardhatUserConfig */
module.exports = {
  solidity: {
    version: "0.8.19",  // Keeping your original version
    settings: {
      optimizer: {
        enabled: true,
        runs: 200,
      },
    },
  },
  networks: {
    hardhat: {
      chainId: 1337,
      accounts: {
        count: 10,
        accountsBalance: "10000000000000000000000" // 10,000 ETH
      }
    },
    localhost: {
      url: "http://127.0.0.1:8545",
      chainId: 1337
    },
    networks: {
  sepolia: {
    url: 'https://sepolia.infura.io/v3/a9aa55ed6ef04c1097b810f3175ae46e', // or Alchemy/Ankr etc.
    accounts: ["a8fcb42d9abe07a5d436cd6e2588b5840b5f126b6bb9c2e1ebfb9ca89a33da"]
  }
}
  },
  paths: {
    sources: "./contracts",
    tests: "./test",
    cache: "./cache",
    artifacts: "./artifacts"
  },
  mocha: {
    timeout: 40000
  }
};
