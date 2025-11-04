# 🚀 How to Start SecureShare - Simple Guide

## ✅ What You Already Have
- ✅ Node.js installed (v22.18.0)
- ✅ npm installed (v10.9.3)
- ✅ Truffle installed (v5.11.5)
- ✅ Ganache installed (v7.9.1)
- ✅ All project dependencies installed
- ✅ Smart contracts compiled

## 📋 What You Need to Install (Only 2 Things!)

### 1. MetaMask Browser Extension
- Go to: https://metamask.io/download/
- Click "Install MetaMask for Chrome" (or your browser)
- Follow the setup wizard
- **SAVE YOUR SEED PHRASE!**

### 2. Ganache GUI (Easier than CLI)
- Go to: https://trufflesuite.com/ganache/
- Download Ganache for Windows
- Install it
- Launch Ganache

---

## 🎯 Quick Start (5 Steps)

### Step 1: Start Ganache GUI
1. Open **Ganache** application
2. Click "**Quickstart**" button
3. You'll see 10 accounts with 100 ETH each
4. **IMPORTANT**: Keep Ganache running!

Note: It should be running on `http://127.0.0.1:7545`

### Step 2: Deploy Smart Contracts
Open a new terminal in the project folder:
```bash
cd D:\design\SecureShare
truffle migrate --network development
```

**Expected output:**
```
Deploying 'SecureShare'
-----------------------
> contract address:    0x1234... (SAVE THIS!)
> block number:        2
```

**IMPORTANT**: Copy the contract address!

### Step 3: Configure MetaMask
1. **Add Ganache Network:**
   - Open MetaMask
   - Click network dropdown (top)
   - Click "Add Network" → "Add network manually"
   - Fill in:
     - Network Name: `Ganache Local`
     - RPC URL: `http://127.0.0.1:7545`
     - Chain ID: `1337`
     - Currency: `ETH`
   - Click "Save"
   - Switch to "Ganache Local" network

2. **Import Account:**
   - In Ganache GUI, click the **key icon** next to first account
   - Copy the private key
   - In MetaMask: Click account icon → "Import Account"
   - Paste private key → Import
   - You should see ~100 ETH!

### Step 4: Start the React App
Open terminal:
```bash
cd D:\design\SecureShare\client
npm start
```

**Wait for:**
```
Compiled successfully!
Local: http://localhost:3000
```

Your browser should open automatically!

### Step 5: Connect and Use!
1. On the webpage, click "**Connect with MetaMask**"
2. MetaMask popup will appear
3. Click "**Connect**"
4. You're in! 🎉

---

## 🎮 What You Can Do Now

### As Administrator (First Account):
1. **Go to Admin Panel**
2. **Register a new user:**
   - Copy address from Ganache Account 1
   - Paste in "User Address"
   - Select "Uploader" role
   - Click "Register User"
   - Confirm in MetaMask

### Switch to Uploader Account:
1. In MetaMask: Switch to Account 1 (if you imported it)
   - Or import Account 1 from Ganache
2. Refresh the page
3. **Go to "Upload File"**
4. Select a test file (any small file)
5. Enter keywords: `test demo file`
6. Click "Encrypt & Upload"
7. **SAVE THE ENCRYPTION KEY!** (shown on screen)

### Search for Files:
1. Go to "**Search**"
2. Enter keyword: `test`
3. Click "Search"
4. Your file appears!

---

## 🐛 Troubleshooting

### "Contract not deployed" error
```bash
cd D:\design\SecureShare
truffle migrate --reset --network development
```
Then refresh the browser.

### MetaMask won't connect
1. Check you're on "Ganache Local" network in MetaMask
2. Refresh the page
3. Try disconnecting and reconnecting

### "Insufficient funds" error
- Make sure you imported an account from Ganache
- Those accounts have 100 ETH each

### Port already in use
If port 3000 is busy:
```bash
set PORT=3001 && npm start
```

### Ganache not responding
1. Close Ganache
2. Reopen it
3. Click "Quickstart" again
4. Re-deploy contracts: `truffle migrate --reset`

---

## 📝 Common Commands

### If you close everything and want to restart:

**Terminal 1 - Start Ganache:**
```bash
# Just open Ganache GUI and click Quickstart
```

**Terminal 2 - If contracts need redeployment:**
```bash
cd D:\design\SecureShare
truffle migrate --reset --network development
```

**Terminal 3 - Start Frontend:**
```bash
cd D:\design\SecureShare\client
npm start
```

---

## 🎯 Quick Test Checklist

- [ ] Ganache is running (GUI shows 10 accounts)
- [ ] Contracts deployed (see contract address in terminal)
- [ ] MetaMask installed and connected
- [ ] MetaMask on "Ganache Local" network
- [ ] Account imported with 100 ETH
- [ ] Frontend running at http://localhost:3000
- [ ] Can connect MetaMask to app
- [ ] Can see "Administrator" badge

---

## 🎓 What's Happening Behind the Scenes?

1. **Ganache** = Your local blockchain (like a mini Ethereum)
2. **Smart Contracts** = Rules stored on blockchain
3. **MetaMask** = Your wallet to sign transactions
4. **React App** = The user interface
5. **Web3** = Connects React to blockchain

When you upload a file:
- File encrypted in your browser (AES-256)
- Uploaded to IPFS (mock for demo)
- Metadata saved on blockchain
- Access controlled by smart contract

---

## 🆘 Need More Help?

1. **Check logs:**
   - Ganache GUI shows all transactions
   - Browser console (F12) shows errors
   - Terminal shows compilation errors

2. **Read detailed guides:**
   - `README.md` - Complete documentation
   - `SETUP_GUIDE.md` - Detailed setup
   - `QUICKSTART.md` - 5-minute guide

3. **Common issues solved:**
   - Most problems = Ganache not running
   - Second most = Wrong MetaMask network
   - Third = Contracts not deployed

---

## 🎉 Success! You're Running a Blockchain App!

You now have:
- ✅ Local blockchain running
- ✅ Smart contracts deployed
- ✅ Wallet connected
- ✅ Decentralized app running
- ✅ Encrypted file sharing working!

**Next Steps:**
1. Upload a few test files
2. Try searching with different keywords
3. Register multiple users (use different Ganache accounts)
4. Test access control (grant/revoke access)
5. Check the Dashboard for statistics

---

## 💡 Pro Tips

1. **Keep Ganache open** - If you close it, you lose the blockchain
2. **Save private keys** - But only for testing! Never share real ones!
3. **Watch gas costs** - Every transaction costs gas (fake ETH)
4. **Check Ganache logs** - See all transactions in real-time
5. **Use different accounts** - Test Admin, Uploader, Viewer roles

---

## 🔥 Most Common Mistake

**Forgetting to start Ganache!**

Everything else depends on it. If Ganache isn't running:
- Contracts can't deploy ❌
- Transactions fail ❌
- MetaMask can't connect ❌

**Solution:** Just open Ganache GUI and click "Quickstart" 😊

---

**Ready to go! Start with Step 1 above.** 🚀