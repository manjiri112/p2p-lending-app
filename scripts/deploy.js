const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("Starting deployment...");

  // Get the deployer account
  const [deployer] = await hre.ethers.getSigners();
  const balance = await hre.ethers.provider.getBalance(deployer.address);
  console.log("Deploying contracts with account:", deployer.address);
  console.log("Account balance:", balance.toString());

  // 1. Deploy Mock USDC Token
  console.log("\n1. Deploying Mock USDC Token...");
  const MockToken = await hre.ethers.getContractFactory("MockERC20Token");
  const mockUSDC = await MockToken.deploy(
    "Mock USDC",
    "mUSDC",
    18,
    hre.ethers.parseEther("1000000")
  );
  await mockUSDC.waitForDeployment();
  const mockUSDCAddress = await mockUSDC.getAddress();
  console.log("Mock USDC deployed to:", mockUSDCAddress);

  // 2. Deploy Collateral Token
  console.log("\n2. Deploying Mock Collateral Token...");
  const mockCollateral = await MockToken.deploy(
    "Mock Collateral Token",
    "MCT",
    18,
    hre.ethers.parseEther("1000000")
  );
  await mockCollateral.waitForDeployment();
  const mockCollateralAddress = await mockCollateral.getAddress();
  console.log("Mock Collateral deployed to:", mockCollateralAddress);

  // 3. Deploy Lending Platform
  console.log("\n3. Deploying Lending Platform...");
  const LendingPlatform = await hre.ethers.getContractFactory("LendingPlatform");
  const lendingPlatform = await LendingPlatform.deploy(mockUSDCAddress);
  await lendingPlatform.waitForDeployment();
  const lendingPlatformAddress = await lendingPlatform.getAddress();
  console.log("Lending Platform deployed to:", lendingPlatformAddress);

  // 4. Add supported collateral token
  console.log("\n4. Adding supported collateral...");
  await lendingPlatform.addSupportedToken(mockCollateralAddress);
  console.log("Collateral token added");

  // 5. Setup test accounts
  console.log("\n5. Setting up test accounts...");
  const accounts = await hre.ethers.getSigners();

  for (let i = 1; i <= 3; i++) {
    if (accounts[i]) {
      await mockUSDC.transfer(accounts[i].address, hre.ethers.parseEther("10000"));
      console.log(`→ Sent 10,000 mUSDC to account ${i}: ${accounts[i].address}`);
    }
  }

  for (let i = 4; i <= 6; i++) {
    if (accounts[i]) {
      await mockCollateral.transfer(accounts[i].address, hre.ethers.parseEther("5000"));
      console.log(`→ Sent 5,000 MCT to account ${i}: ${accounts[i].address}`);
    }
  }

  // Deployment Summary
  console.log("\n✅ Deployment Summary:");
  console.log("Mock USDC Token:", mockUSDCAddress);
  console.log("Mock Collateral Token:", mockCollateralAddress);
  console.log("Lending Platform:", lendingPlatformAddress);
  console.log("Network:", hre.network.name);
  console.log("Deployer:", deployer.address);

  // Save deployment info
  const deploymentInfo = {
    network: hre.network.name,
    mockUSDC: mockUSDCAddress,
    mockCollateral: mockCollateralAddress,
    lendingPlatform: lendingPlatformAddress,
    deployer: deployer.address,
    timestamp: new Date().toISOString()
  };

  const deploymentsDir = path.join(__dirname, "..", "deployments");
  if (!fs.existsSync(deploymentsDir)) fs.mkdirSync(deploymentsDir);

  fs.writeFileSync(
    path.join(deploymentsDir, `${hre.network.name}.json`),
    JSON.stringify(deploymentInfo, null, 2)
  );

  console.log(`📁 Deployment saved to: deployments/${hre.network.name}.json`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Deployment failed:", error);
    process.exit(1);
  });
