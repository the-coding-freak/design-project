# SecureShare - Complete Setup Guide

This guide will walk you through setting up the SecureShare decentralized file-sharing platform from scratch.

## 📋 Table of Contents

1. [Prerequisites Installation](#prerequisites-installation)
2. [Project Setup](#project-setup)
3. [Ganache Configuration](#ganache-configuration)
4. [Smart Contract Deployment](#smart-contract-deployment)
5. [MetaMask Setup](#metamask-setup)
6. [Frontend Configuration](#frontend-configuration)
7. [Running the Application](#running-the-application)
8. [Testing](#testing)
9. [Troubleshooting](#troubleshooting)
10. [Production Deployment](#production-deployment)

---

## Prerequisites Installation

### 1. Install Node.js and npm

**Windows:**
- Download from https://nodejs.org/ (LTS version recommended)
- Run the installer
- Verify installation:
```bash
node --version
npm --version
```

**macOS:**
```bash
brew install node
```

**Linux:**
```bash
curl -fsSL https://deb.nodesource.com/setup_lts.x | sudo -E bash -
sudo apt-get install -y nodejs
```

### 2. Install Truffle

```bash
npm install -g truffle
```

Verify installation:
```bash
truffle version
```

### 3. Install Ganache

**Option A: Ganache GUI (Recommended for beginners)**
- Download from https://trufflesuite.com/ganache/
- Install the application
- Launch Ganache

**Option B: Ganache CLI**
```bash
npm install -g ganache-cli
```

### 4. Install MetaMask

1. Go to https://metamask.io/
2. Click "Download"
3. Add the browser extension (Chrome, Firefox, Brave, Edge)
4. Create a new wallet or import existing one
5. **IMPORTANT**: Save your seed phrase securely!

### 5. (Optional) Install IPFS

For production deployment:

**Windows:**
```bash
# Download from https://dist.ipfs.io/#go-ipfs
# Extract and add to PATH
```

**macOS:**
```bash
brew install ipfs
```

**Linux:**
```bash
wget https://dist.ipfs.io/go-ipfs/v0.18.0/go-ipfs_v0.18.0_linux-amd64.tar.gz
tar -xvzf go-ipfs_v0.18.0_linux-amd64.tar.gz
cd go-ipfs
sudo bash install.sh
```

---

## Project Setup

### Step 1: Clone or Download the Project

```bash
# If using Git
git clone <repository-url>
cd SecureShare

# Or extract the ZIP file and navigate to the directory
cd SecureShare
```

### Step 2: Install All Dependencies

```bash
npm run install-all
```

This will install:
- Root project dependencies (Truffle, testing tools)
- Frontend dependencies (React, Web3.js)
- Backend dependencies (encryption, IPFS)

**Manual Installation (if the above fails):**

```bash
# Install root dependencies
npm install

# Install frontend dependencies
cd client
npm install

# Install backend dependencies
cd ../backend
npm install

# Return to root
cd ..
```

### Step 3: Verify Installation

```bash
# Check Truffle
truffle version

# Check if node_modules exist
ls -la node_modules/
ls -la client/node_modules/
ls -la backend/node_modules/
```

---

## Ganache Configuration

### Using Ganache GUI

1. **Launch Ganache**
2. **Create New Workspace**
   - Click "New Workspace"
   - Name it "SecureShare"
3. **Configure Server**
   - Navigate to "Server" tab
   - Set Hostname: `127.0.0.1`
   - Set Port Number: `7545`
   - Set Network ID: `5777`
4. **Configure Accounts**
   - Navigate to "Accounts & Keys" tab
   - Set "Total Accounts to Generate": `10`
   - Set "Account Default Balance": `100` ETH
   - (Optional) Set a custom Mnemonic for consistent addresses
5. **Save Workspace**
6. **Start the Workspace**

### Using Ganache CLI

```bash
# Start Ganache CLI on port 7545
ganache-cli -p 7545 -i 5777 --accounts 10 --defaultBalanceEther 100

# Or use npm script
npm run ganache
```

**Keep this terminal window open** - Ganache must run continuously.

### Verify Ganache is Running

Open a new terminal and run:
```bash
curl http://localhost:7545
```

You should see a JSON-RPC response.

---

## Smart Contract Deployment

### Step 1: Compile Contracts

```bash
truffle compile
```

**Expected Output:**
```
Compiling your contracts...
===========================
✓ Fetching solc version list from solc-bin
✓ Downloading compiler
> Compiling ./contracts/Migrations.sol
> Compiling ./contracts/SecureShare.sol
> Artifacts written to ./build/contracts
> Compiled successfully using:
   - solc: 0.8.19+commit.7dd6d404
```

### Step 2: Deploy to Ganache

```bash
truffle migrate --network development
```

**Expected Output:**
```
Starting migrations...
======================
> Network name:    'development'
> Network id:      5777
> Block gas limit: 6721975 (0x6691b7)

1_initial_migration.js
======================
   Deploying 'Migrations'
   ----------------------
   > transaction hash:    0x...
   > Blocks: 0            Seconds: 0
   > contract address:    0x...
   > block number:        1
   > block timestamp:     1234567890
   > account:             0x...
   > balance:             99.99...
   > gas used:            ...
   > gas price:           20 gwei
   > value sent:          0 ETH
   > total cost:          ... ETH

2_deploy_contracts.js
======================
   Deploying 'SecureShare'
   -----------------------
   > transaction hash:    0x...
   > Blocks: 0            Seconds: 0
   > contract address:    0x...  <-- SAVE THIS ADDRESS
   > block number:        2
   > block timestamp:     1234567890
   > account:             0x...
   > balance:             99.95...
   > gas used:            ...
   > gas price:           20 gwei
   > value sent:          0 ETH
   > total cost:          ... ETH

Summary
=======
> Total deployments:   2
> Final cost:          ... ETH
```

**IMPORTANT**: Save the SecureShare contract address!

### Step 3: Verify Deployment

The contract ABI and address should be automatically saved to:
```
client/src/contracts/SecureShare.json
```

Check this file exists:
```bash
ls -la client/src/contracts/
```

---

## MetaMask Setup

### Step 1: Add Ganache Network to MetaMask

1. **Open MetaMask**
2. **Click Network Dropdown** (top center)
3. **Click "Add Network"**
4. **Add Network Manually**
5. **Enter Network Details:**
   - **Network Name**: `Ganache Local`
   - **New RPC URL**: `http://127.0.0.1:7545`
   - **Chain ID**: `1337`
   - **Currency Symbol**: `ETH`
   - **Block Explorer URL**: (leave empty)
6. **Click "Save"**
7. **Switch to Ganache Local Network**

### Step 2: Import Ganache Accounts

1. **In Ganache**, copy the private key of the first account:
   - Click the key icon next to Account 0
   - Copy the private key (64 characters)

2. **In MetaMask**:
   - Click the account icon (top right)
   - Select "Import Account"
   - Paste the private key
   - Click "Import"

3. **Verify Balance**:
   - You should see ~100 ETH in the account

4. **Repeat for Additional Accounts** (optional):
   - Import Account 1 (will be registered as Uploader)
   - Import Account 2 (can be registered as Viewer)

### Step 3: Label Accounts (Optional but Recommended)

1. Click the three dots next to each account
2. Select "Account Details"
3. Click the edit icon next to the account name
4. Rename:
   - Account 0 → "Admin (SecureShare)"
   - Account 1 → "Uploader 1 (SecureShare)"
   - Account 2 → "Viewer 1 (SecureShare)"

---

## Frontend Configuration

### Step 1: Verify Contract Files

Check that the contract JSON exists:
```bash
cat client/src/contracts/SecureShare.json | grep -A 5 "networks"
```

You should see the contract address for network 5777.

### Step 2: (Optional) Create Environment File

```bash
cd client
cp ../.env.example .env
```

Edit `.env` and set:
```
REACT_APP_NETWORK_ID=5777
REACT_APP_CONTRACT_ADDRESS=<your-contract-address>
```

### Step 3: Verify Dependencies

```bash
cd client
npm list react web3 ipfs-http-client
```

All should be installed without errors.

---

## Running the Application

### Step 1: Start the Frontend

From the root directory:
```bash
npm run client
```

Or from the client directory:
```bash
cd client
npm start
```

**Expected Output:**
```
Compiled successfully!

You can now view secureshare-client in the browser.

  Local:            http://localhost:3000
  On Your Network:  http://192.168.x.x:3000

Note that the development build is not optimized.
To create a production build, use npm run build.
```

### Step 2: Open in Browser

1. Browser should automatically open to `http://localhost:3000`
2. You'll see the loading screen, then the SecureShare interface

### Step 3: Connect MetaMask

1. Click **"Connect with MetaMask"** button
2. MetaMask popup will appear
3. **Select Account**: Choose "Admin (SecureShare)" or Account 0
4. Click **"Next"**
5. Click **"Connect"**
6. Application should now show:
   - Your account address (top right)
   - Role: "Administrator"
   - Connected status (green dot)

### Step 4: Verify Connection

You should see:
- Dashboard with statistics (0 files, 1 user)
- Navigation menu with: Dashboard, Upload File, My Files, Shared Files, Search, Admin Panel
- Your wallet address in the header

---

## Testing

### Test 1: Register a New User (Admin Only)

1. **Go to Admin Panel**
2. **Register New User Section**:
   - Enter Address: (copy address from Ganache Account 1)
   - Select Role: "Uploader"
   - Click "Register User"
3. **Confirm Transaction** in MetaMask
4. **Wait for Confirmation**
5. **Verify**: User should appear in "Registered Users" table

### Test 2: Upload a File (Uploader)

1. **Switch MetaMask Account** to Account 1 (Uploader)
2. **Refresh Page** (to update role)
3. **Go to "Upload File"**
4. **Select a Test File**:
   - Create a text file: `test-document.txt`
   - Content: "This is a test file for SecureShare"
5. **Enter Keywords**: `test document demo`
6. **Click "Encrypt & Upload"**
7. **Confirm Transaction** in MetaMask
8. **Wait for Upload**

**Important**: Save the displayed encryption key and IV!

### Test 3: Grant Access

1. **Go to "My Files"**
2. **Find Uploaded File**
3. **Click "Grant Access"**
4. **Enter Address**: (Account 2 address from Ganache)
5. **Click "Grant Access"**
6. **Confirm Transaction**

### Test 4: Search for Files

1. **Go to "Search"**
2. **Enter Keyword**: `test`
3. **Click "Search"**
4. **Confirm Transaction**
5. **Verify**: Your file should appear in results

### Test 5: View Shared Files (Viewer)

1. **Switch to Account 2** in MetaMask
2. **Refresh Page**
3. **Go to "Shared Files"**
4. **Verify**: You should see the file shared with you

---

## Smart Contract Testing

### Run Automated Tests

```bash
# From root directory
truffle test
```

**Expected Output:**
```
Contract: SecureShare
  Contract Deployment
    ✓ should deploy successfully (123ms)
    ✓ should set deployer as admin (45ms)
    ✓ should initialize counters correctly (38ms)
  User Registration
    ✓ should allow admin to register new users (234ms)
    ✓ should not allow non-admin to register users (156ms)
    ...
  
  39 passing (4s)
```

### View Gas Consumption

The tests will display gas usage:
```
Gas used for user registration: 145678
Gas used for file upload: 287543
Gas used for access grant: 123456
```

---

## Troubleshooting

### Issue: MetaMask Not Connecting

**Solutions:**
1. Verify Ganache is running on port 7545
2. Check MetaMask is on "Ganache Local" network
3. Try disconnecting and reconnecting:
   - MetaMask → Settings → Connected Sites → Remove SecureShare
   - Refresh page and reconnect

### Issue: Contract Not Found Error

**Error**: `Contract not deployed on network 5777`

**Solutions:**
1. Verify Ganache is running
2. Re-deploy contracts: `truffle migrate --reset`
3. Check `client/src/contracts/SecureShare.json` exists
4. Clear browser cache and reload

### Issue: Transaction Failures

**Error**: `Transaction reverted` or `Gas estimation failed`

**Solutions:**
1. Check you have sufficient ETH in account
2. Verify you have the correct role for the action
3. Ensure you're registered in the system
4. Try increasing gas limit in MetaMask

### Issue: "User Not Registered" Error

**Solutions:**
1. Switch to Admin account in MetaMask
2. Go to Admin Panel
3. Register your current address with appropriate role
4. Switch back to that account and refresh

### Issue: IPFS Upload Fails

**Note**: The demo uses **mock IPFS** for simplicity.

For production IPFS:
1. Start IPFS daemon: `ipfs daemon`
2. Verify it's running: `ipfs id`
3. Configure CORS:
```bash
ipfs config --json API.HTTPHeaders.Access-Control-Allow-Origin '["http://localhost:3000"]'
ipfs config --json API.HTTPHeaders.Access-Control-Allow-Methods '["GET", "POST"]'
```

### Issue: React App Won't Start

**Error**: `Module not found` or dependency errors

**Solutions:**
```bash
cd client
rm -rf node_modules package-lock.json
npm install
npm start
```

### Issue: Port Already in Use

**Error**: `Port 3000 is already in use`

**Solutions:**
1. Kill the process using the port:
   - Windows: `netstat -ano | findstr :3000` then `taskkill /PID <pid> /F`
   - Mac/Linux: `lsof -ti:3000 | xargs kill -9`
2. Or use a different port: `PORT=3001 npm start`

---

## Production Deployment

### Deploy to Ethereum Testnet (Sepolia)

1. **Get Test ETH**:
   - Visit https://sepoliafaucet.com/
   - Enter your wallet address
   - Request test ETH

2. **Configure Truffle**:
   - Create `.env` file in root
   - Add your mnemonic: `MNEMONIC="your twelve word phrase"`
   - Add Infura project ID: `INFURA_PROJECT_ID="your_project_id"`

3. **Update truffle-config.js**:
```javascript
sepolia: {
  provider: () => new HDWalletProvider(
    process.env.MNEMONIC,
    `https://sepolia.infura.io/v3/${process.env.INFURA_PROJECT_ID}`
  ),
  network_id: 11155111,
  gas: 5500000,
  confirmations: 2,
  timeoutBlocks: 200,
  skipDryRun: true
}
```

4. **Deploy**:
```bash
truffle migrate --network sepolia
```

### Deploy Frontend to Vercel/Netlify

1. **Build Production Version**:
```bash
cd client
npm run build
```

2. **Deploy to Vercel**:
```bash
npm install -g vercel
vercel --prod
```

3. **Deploy to Netlify**:
```bash
npm install -g netlify-cli
netlify deploy --prod --dir=client/build
```

### Use Production IPFS (Pinata)

1. **Sign up at https://pinata.cloud/**
2. **Get API Keys**
3. **Update frontend to use Pinata**:
```javascript
const pinata = require('@pinata/sdk')('API_KEY', 'SECRET_KEY');
```

---

## Best Practices

### Security

1. **Never commit private keys or mnemonics to Git**
2. **Use separate wallets for development and production**
3. **Store encryption keys securely**
4. **Implement rate limiting for production**
5. **Enable two-factor authentication on MetaMask**

### Development

1. **Always test on local network first**
2. **Use meaningful commit messages**
3. **Document any changes to contracts**
4. **Keep dependencies updated**
5. **Run tests before deploying**

### User Experience

1. **Provide clear error messages**
2. **Show transaction confirmations**
3. **Display gas estimates**
4. **Save encryption keys for users**
5. **Implement loading states**

---

## Next Steps

1. **Explore the Application**: Test all features thoroughly
2. **Read the Code**: Understand the smart contracts and frontend
3. **Experiment**: Try uploading different file types
4. **Customize**: Modify the UI to your preferences
5. **Deploy**: Move to testnet when ready
6. **Enhance**: Add new features like file versioning

---

## Additional Resources

- **Truffle Documentation**: https://trufflesuite.com/docs/
- **Web3.js Documentation**: https://web3js.readthedocs.io/
- **IPFS Documentation**: https://docs.ipfs.io/
- **Solidity Documentation**: https://docs.soliditylang.org/
- **MetaMask Documentation**: https://docs.metamask.io/

---

## Support

For issues and questions:
1. Check the [README.md](./README.md)
2. Review this setup guide
3. Check browser console for errors
4. Verify Ganache logs for transaction details
5. Review Truffle compile/migrate output

---

**Congratulations!** 🎉 You've successfully set up SecureShare!

Start by registering users, uploading files, and exploring the blockchain-based file sharing system.