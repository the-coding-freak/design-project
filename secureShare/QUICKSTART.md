# SecureShare - Quick Start Guide

Get up and running with SecureShare in 5 minutes!

## ⚡ Prerequisites

- Node.js 14+ and npm
- MetaMask browser extension
- Truffle: `npm install -g truffle`
- Ganache (download from https://trufflesuite.com/ganache/)

## 🚀 Installation (5 Steps)

### 1. Install Dependencies
```bash
npm run install-all
```

### 2. Start Ganache
- Open Ganache GUI
- Click "Quickstart"
- Note: Should run on `http://127.0.0.1:7545`

### 3. Deploy Smart Contracts
```bash
npm run compile
npm run migrate
```

**IMPORTANT**: Note the contract address from the output!

### 4. Configure MetaMask

**Add Ganache Network:**
- Network Name: `Ganache Local`
- RPC URL: `http://127.0.0.1:7545`
- Chain ID: `1337`
- Currency: `ETH`

**Import Account:**
- Copy private key from Ganache Account 0
- MetaMask → Import Account → Paste key

### 5. Start the App
```bash
npm run client
```

Opens at `http://localhost:3000`

## 🎯 First Steps

### Connect Wallet
1. Click "Connect with MetaMask"
2. Select Account 0 (Admin)
3. Click "Connect"

### Register a User
1. Go to **Admin Panel**
2. Enter Account 1 address from Ganache
3. Select "Uploader" role
4. Click "Register User"
5. Confirm in MetaMask

### Upload a File
1. Switch to Account 1 in MetaMask
2. Refresh page
3. Go to **Upload File**
4. Select a test file
5. Enter keywords: `test demo file`
6. Click "Encrypt & Upload"
7. **SAVE THE ENCRYPTION KEY!**

### Search for Files
1. Go to **Search**
2. Enter keyword: `test`
3. Click "Search"
4. Your file appears!

## 📝 Common Commands

```bash
# Install everything
npm run install-all

# Start Ganache CLI (alternative)
npm run ganache

# Compile contracts
npm run compile

# Deploy contracts
npm run migrate

# Reset and redeploy
truffle migrate --reset

# Run tests
npm run test

# Start frontend
npm run client
```

## 🐛 Quick Fixes

**MetaMask won't connect?**
```
- Check you're on "Ganache Local" network
- Refresh page and try again
```

**Contract not found?**
```bash
truffle migrate --reset
# Then refresh browser
```

**Transaction fails?**
```
- Ensure you're using the correct account
- Check you have ETH in the account
- Verify your role permissions
```

**Port 3000 in use?**
```bash
# Kill the process
lsof -ti:3000 | xargs kill -9  # Mac/Linux
netstat -ano | findstr :3000   # Windows, then taskkill

# Or use different port
PORT=3001 npm start
```

## 🎓 What's Happening?

1. **File Upload**:
   - File encrypted with AES-256-CBC (browser)
   - Uploaded to IPFS (mock for demo)
   - Metadata stored on blockchain

2. **Search**:
   - Keywords hashed with SHA-256
   - Smart contract matches hashes
   - Privacy-preserving search!

3. **Access Control**:
   - Smart contract enforces permissions
   - Only authorized users can download
   - Blockchain transparency

## 📚 Project Structure

```
SecureShare/
├── contracts/          # Solidity smart contracts
├── migrations/         # Deployment scripts
├── test/              # Smart contract tests
├── client/            # React frontend
│   ├── src/
│   │   ├── components/  # UI components
│   │   └── utils/       # Web3 & encryption
├── backend/           # Node.js utilities
└── truffle-config.js  # Truffle configuration
```

## 🔑 Key Features

- ✅ AES-256-CBC encryption
- ✅ SHA-256 file hashing
- ✅ Searchable encryption (keyword hashing)
- ✅ IPFS decentralized storage
- ✅ Smart contract access control
- ✅ MetaMask authentication
- ✅ Role-based permissions (Admin, Uploader, Viewer)

## 🎯 User Roles

| Role | Upload | Search | Grant Access | Manage Users |
|------|--------|--------|--------------|--------------|
| Admin | ✅ | ✅ | ✅ All files | ✅ |
| Uploader | ✅ | ✅ | ✅ Own files | ❌ |
| Viewer | ❌ | ✅ | ❌ | ❌ |

## 💡 Tips

1. **Save Encryption Keys**: They're shown only once!
2. **Use Different Accounts**: Test with Admin, Uploader, and Viewer
3. **Check Ganache**: See transactions in real-time
4. **Browser Console**: Check for errors (F12)
5. **Gas Costs**: All transactions need ETH for gas

## 🔗 Next Steps

- Read [README.md](./README.md) for detailed documentation
- Check [SETUP_GUIDE.md](./SETUP_GUIDE.md) for troubleshooting
- Run tests: `npm run test`
- Deploy to testnet (see README)

## 📞 Need Help?

1. Check browser console (F12) for errors
2. Verify Ganache is running
3. Ensure MetaMask is connected
4. Review the SETUP_GUIDE.md
5. Check that contracts are deployed

## 🎉 Success Checklist

- ✅ Ganache running on port 7545
- ✅ Contracts compiled and deployed
- ✅ MetaMask connected to Ganache
- ✅ Account imported with ETH
- ✅ Frontend running on port 3000
- ✅ Can register users (Admin)
- ✅ Can upload files (Uploader)
- ✅ Can search files (All)

---

**You're all set!** Start uploading and sharing files securely with blockchain technology! 🔐