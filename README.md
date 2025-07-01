# P2P Lending App

A decentralized peer-to-peer (P2P) lending platform built with Solidity, Hardhat, and React. This project allows users to lend and borrow tokens using smart contracts, with support for collateralized loans and mock tokens for local testing.

## Features
- Deploys a lending platform smart contract
- Supports mock ERC20 tokens (e.g., Mock USDC, Mock Collateral Token)
- Allows adding supported collateral tokens
- Provides a React-based frontend for interacting with the platform
- Includes a deployment script for local and testnet environments

## Project Structure
```
p2p-lending-app/
  contracts/           # Solidity smart contracts
  scripts/             # Deployment scripts (e.g., deploy.js)
  artifacts/           # Compiled contract artifacts
  deployments/         # Deployment info per network
  frontend/            # React frontend app
  hardhat.config.js    # Hardhat configuration
  package.json         # Project dependencies
```

## Prerequisites
- [Node.js](https://nodejs.org/) (v16+ recommended)
- [npm](https://www.npmjs.com/) or [yarn]
- [Hardhat](https://hardhat.org/)

## Setup
1. **Clone the repository:**
   ```bash
   git clone <repo-url>
   cd p2p-lending-app
   ```
2. **Install dependencies:**
   ```bash
   npm install
   cd frontend && npm install
   ```

## Smart Contracts
- `LendingPlatform.sol`: Main lending platform contract
- `MockERC20Token.sol`: Mock ERC20 token for testing (used as USDC and Collateral)

## Deployment
1. **Compile contracts:**
   ```bash
   npx hardhat compile
   ```
2. **Deploy contracts locally:**
   ```bash
   npx hardhat run scripts/deploy.js --network localhost
   ```
   - The script deploys Mock USDC, Mock Collateral Token, and the Lending Platform contract.
   - It distributes test tokens to several accounts for testing.
   - Deployment info is saved in `deployments/<network>.json`.

3. **Deploy to a testnet:**
   Update your Hardhat config with the appropriate network and run:
   ```bash
   npx hardhat run scripts/deploy.js --network <network-name>
   ```

## Frontend
1. **Start the frontend app:**
   ```bash
   cd frontend
   npm start
   ```
2. **Configuration:**
   - The frontend uses contract ABIs from `frontend/src/abi/` and deployment addresses from `deployments/`.
   - Update the frontend config or constants as needed to point to the correct contract addresses.

## Usage
- Lenders can fund loans, and borrowers can request and repay loans using the web interface.
- The platform supports collateralized loans using the deployed mock tokens.

## Development
- **Add new features:** Edit or add contracts in `contracts/` and update the frontend in `frontend/src/`.
- **Test contracts:**
  ```bash
  npx hardhat test
  ```

## License
MIT
