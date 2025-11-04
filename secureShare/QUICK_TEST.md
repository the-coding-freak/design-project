# ⚡ SecureShare - Quick Testing Guide (15 Minutes)

**Status**: Code is Running ✅  
**Goal**: Test core features quickly

---

## 🎯 Essential Tests Only

### ✅ Test 1: Connect & Initialize (2 min)
1. Open http://localhost:3000
2. Click "Connect with MetaMask"
3. Select Account 0 (should have ~100 ETH)
4. If "Key Initialization" appears → Click "Generate New Keys"
5. **DOWNLOAD THE BACKUP** and save it!

**Expected**: See "Administrator" badge

---

### ✅ Test 2: Register a User (2 min)
1. Open Ganache → Copy Account 1 address (second account)
2. In SecureShare → Click "Admin Panel"
3. Paste address → Select "Uploader" → Click "Register User"
4. Confirm in MetaMask
5. Wait for success message

**Expected**: "User registered successfully"

---

### ✅ Test 3: Upload a File (3 min)
1. Create a text file: `test.txt` with content "Hello World"
2. Click "Upload File"
3. Select your test.txt
4. Keywords: `test demo hello`
5. Click "Encrypt & Upload"
6. Confirm in MetaMask
7. **⚠️ COPY AND SAVE THE FILE KEY!** (Long hex string)

**Expected**: Success message with FILE KEY displayed

**SAVE THIS KEY**: _________________________________

---

### ✅ Test 4: Search for File (1 min)
1. Click "Search"
2. Enter keyword: `test`
3. Click "Search"

**Expected**: Your uploaded file appears in results

---

### ✅ Test 5: Grant Access (3 min)
1. From search results, find your file
2. Click "Grant Access" or "Share"
3. Enter Account 1 address (from Ganache)
4. Click "Grant Access"
5. Confirm in MetaMask

**Expected**: "Access granted successfully"

---

### ✅ Test 6: Download as Different User (4 min)
1. In MetaMask → Switch to Account 1
2. Refresh page → Connect again
3. Generate keys if prompted (save backup!)
4. Click "Search" → Search for: `test`
5. Find the shared file → Click "Download"
6. Enter the FILE KEY you saved in Test 3
7. Click "Download"

**Expected**: File downloads successfully and content matches!

---

## 📋 Quick Checklist

Mark each as you complete:

- [ ] ✅ Connected to Ganache Local network
- [ ] ✅ Generated and backed up RSA keys
- [ ] ✅ Registered a user (Account 1)
- [ ] ✅ Uploaded a file and SAVED the key
- [ ] ✅ Searched and found the file
- [ ] ✅ Granted access to Account 1
- [ ] ✅ Downloaded as Account 1 successfully

---

## 🎉 Success Criteria

**ALL WORKING if:**
- ✅ File uploaded and encrypted
- ✅ Search found the file
- ✅ Access control worked
- ✅ Download decrypted correctly
- ✅ File content matches original

---

## 🐛 Common Quick Fixes

**Problem**: MetaMask won't connect  
**Fix**: Make sure you're on "Ganache Local" network

**Problem**: Transaction fails  
**Fix**: Check you have ETH in current account

**Problem**: Can't decrypt file  
**Fix**: Make sure you're using the correct FILE KEY from upload

**Problem**: Search returns nothing  
**Fix**: Make sure you uploaded with exact keywords

---

## 📊 Test Results

**Date**: ________________  
**Time Taken**: _______ minutes  
**Status**: ✅ PASS / ❌ FAIL

**Issues Found**:
_________________________________
_________________________________
_________________________________

---

## 🚀 If All Tests Pass

**You have successfully verified:**
- ✅ Blockchain connectivity
- ✅ Smart contract deployment
- ✅ File encryption (AES-256)
- ✅ Key management (RSA-2048)
- ✅ Access control
- ✅ Search functionality
- ✅ Multi-user operations

**Next Steps:**
1. Run full test suite (TESTING_CHECKLIST.md)
2. Test with larger files
3. Test edge cases
4. Take screenshots for portfolio
5. Document any issues

---

## 💾 Important Data to Save

**Admin Account (Account 0)**:
Address: _________________________________

**Uploader Account (Account 1)**:
Address: _________________________________

**Contract Address** (from truffle migrate):
Address: _________________________________

**File Keys** (one per uploaded file):
File 1: _________________________________
File 2: _________________________________

**RSA Key Backups**:
Saved to: _________________________________

---

## 📸 Screenshot Checklist

Quick proof for your portfolio:
- [ ] Dashboard showing Administrator badge
- [ ] File upload success with key
- [ ] Search results showing file
- [ ] Grant access transaction
- [ ] Downloaded file opened showing content
- [ ] Ganache showing transactions

---

## 🎓 What You Just Tested

**Blockchain**: Ethereum transactions on local Ganache  
**Encryption**: Hybrid RSA + AES encryption  
**Storage**: IPFS file storage (simulated)  
**Access Control**: Smart contract permissions  
**Web3**: MetaMask wallet integration  
**Security**: Role-based access control

---

**Great job! 🎉 Your SecureShare is working!**

For detailed testing, see: `TESTING_CHECKLIST.md`
