// scripts/demo-deploy.js
const { ethers } = require('hardhat')

async function main() {
  console.log('🚀 Starting Hardhat local deployment...')

  // Get first signer (local test account)
  const [deployer, user1] = await ethers.getSigners()
  console.log('Deployer:', deployer.address)
  console.log('User1 (owner for vault):', user1.address)

  // Deploy PasswordVaultFactory
  const Factory = await ethers.getContractFactory('PasswordVaultFactory')
  const factory = await Factory.deploy()
  await factory.waitForDeployment()
  console.log('✅ Factory deployed at:', factory.target)

  // Create a new vault for user1
  const tx = await factory.connect(user1).createVault()
  const receipt = await tx.wait()
  const event = receipt.logs.find(
    (log) => log.fragment && log.fragment.name === 'VaultCreated'
  )

  const vaultAddress = event ? event.args[1] : null
  console.log('🆕 Vault created at:', vaultAddress)

  // Attach the deployed vault
  const Vault = await ethers.getContractFactory('PasswordVault')
  const vault = Vault.attach(vaultAddress)

  // Add passwords
  console.log('🔐 Adding sample passwords...')
  await vault
    .connect(user1)
    .addPassword(
      'GitHub',
      'enc_pass_123',
      'https://github.com',
      'user@example.com'
    )

  await vault
    .connect(user1)
    .addPassword(
      'Gmail',
      'enc_pass_456',
      'https://mail.google.com',
      'pavi@gmail.com'
    )

  console.log('✅ Passwords added!')

  // Read single password
  console.log('📄 Fetching password at index 0...')
  const p1 = await vault.connect(user1).getPassword(0)
  console.log('→', p1)

  // Read all passwords
  console.log('📚 Fetching all passwords...')
  const all = await vault.connect(user1).getAllPassword()
  console.log('→ All Passwords (encoded string):', all)

  console.log('\n🎉 Demo completed successfully!')
}

main().catch((err) => {
  console.error('❌ Error:', err)
  process.exitCode = 1
})
