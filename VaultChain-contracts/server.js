// server.js
import express from 'express'
import cors from 'cors'
import { ethers } from 'ethers'
import dotenv from 'dotenv'
import PasswordVaultFactoryArtifact from './artifacts/contracts/PasswordVaultFactory.sol/PasswordVaultFactory.json' with { type: 'json' }
import PasswordVaultArtifact from './artifacts/contracts/PasswordVault.sol/PasswordVault.json' with { type: 'json' }

dotenv.config()
const app = express()
app.use(cors())
app.use(express.json())

// --- Blockchain setup ---
const provider = new ethers.JsonRpcProvider(process.env.RPC_URL)
const wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider)
const factory = new ethers.Contract(
  process.env.FACTORY_ADDRESS,
  PasswordVaultFactoryArtifact.abi,
  wallet
)

console.log('✅ Server wallet:', wallet.address)
console.log('✅ Connected to factory:', factory.target)

// --- Helper to fetch user's vault ---
async function getUserVault(user) {
  const vaultAddress = await factory.userVaults(user)
  if (vaultAddress === ethers.ZeroAddress) throw new Error('Vault not found')
  return new ethers.Contract(vaultAddress, PasswordVaultArtifact.abi, wallet)
}

// --- API Routes ---

// 1️⃣ Create vault for user
app.post('/createVault', async (req, res) => {
  try {
    console.log('Creating vault...')
    const tx = await factory.createVault()
    const receipt = await tx.wait()
    const event = receipt.logs.find(
      (log) => log.fragment && log.fragment.name === 'VaultCreated'
    )
    const vaultAddress = event?.args?.[1]
    res.json({ success: true, vaultAddress })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: err.message })
  }
})

// 2️⃣ Add password
app.post('/addPassword/:user', async (req, res) => {
  try {
    const { user } = req.params
    const { username, encryptedPassword, url, email } = req.body
    const vault = await getUserVault(user)
    const tx = await vault.addPassword(username, encryptedPassword, url, email)
    await tx.wait()
    res.json({ success: true, message: 'Password added' })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: err.message })
  }
})

// 3️⃣ Get single password
app.get('/getPassword/:user/:index', async (req, res) => {
  try {
    const { user, index } = req.params
    const vault = await getUserVault(user)
    const result = await vault.getPassword(index)
    const [username, email, url, encryptedPassword] = result
    res.json({ username, email, url, encryptedPassword })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: err.message })
  }
})

// 4️⃣ Get all passwords (string format)
app.get('/getAllPasswords/:user', async (req, res) => {
  try {
    const { user } = req.params
    const vault = await getUserVault(user)
    const result = await vault.getAllPassword()
    res.json({ data: result })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: err.message })
  }
})

// 5️⃣ Delete a password by index
app.delete('/deletePassword/:user/:index', async (req, res) => {
  try {
    const { user, index } = req.params
    const vault = await getUserVault(user)
    const tx = await vault.deletePassword(index)
    await tx.wait()
    res.json({ success: true, message: 'Password deleted' })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: err.message })
  }
})

// 6️⃣ Destroy entire vault
app.delete('/destroyVault/:user', async (req, res) => {
  try {
    const { user } = req.params
    const vault = await getUserVault(user)
    const tx = await vault.destroyVault()
    await tx.wait()
    res.json({ success: true, message: 'Vault destroyed' })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: err.message })
  }
})

// --- Start Server ---
const PORT = 5000
app.listen(PORT, () =>
  console.log(`🚀 VaultChain Server running on port ${PORT}`)
)
