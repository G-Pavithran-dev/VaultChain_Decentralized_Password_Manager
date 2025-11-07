const hre = require("hardhat");

async function main() {
  const VaultFactory = await hre.ethers.getContractFactory("PasswordVaultFactory");
  const factory = await VaultFactory.deploy();
  await factory.waitForDeployment();

  console.log("✅ PasswordVaultFactory deployed to:", factory.target);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
