

**Copy-paste this to your testers:**

---

# SecureShare - Setup Instructions

## What You Need:
- Node.js installed (download from nodejs.org if not installed)
- Ganache desktop app (download from trufflesuite.com/ganache)
- MetaMask browser extension
- The SecureShare.zip file I shared

---

## Setup Steps:

### 1. Extract the ZIP file
Extract `SecureShare.zip` to any folder (e.g., Desktop or Documents)

### 2. Install Dependencies
Open Command Prompt and run:
```bash
cd path\to\SecureShare
npm install
cd client
npm install
cd ..
```
(This will take 5-10 minutes - installs all required packages)

### 3. Start Ganache
- Open Ganache desktop app
- Click "Quickstart"
- Keep it running (don't close this window)

### 4. Deploy Smart Contracts
In Command Prompt:
```bash
truffle migrate --network development
```
Wait for "Compiled successfully" message

### 5. Start the App
```bash
cd client
npm start
```
Browser will open automatically at `http://localhost:3000`

### 6. Setup MetaMask
- Install MetaMask extension if not installed
- Add network:
  - Network name: Ganache Local
  - RPC URL: http://127.0.0.1:7545
  - Chain ID: 1337
  - Currency: ETH
- Import account:
  - In Ganache, click 🔑 icon next to Account 0
  - Copy private key
  - In MetaMask: Import Account → paste key

### 7. Connect & Test
- Click "Connect with MetaMask" on website
- Generate keys when prompted (download backup!)
- Start testing the features

---

## Common Issues:

**"truffle: command not found"**
```bash
npm install -g truffle
```

**"Cannot connect to Ganache"**
- Make sure Ganache app is running
- Check it shows `http://127.0.0.1:7545`

**"Port 3000 already in use"**
```bash
set PORT=3001
npm start
```

---

**You're ready to test! Follow the testing guide for what to test.**

---

That's it! Send them this.
