# 🧪 SecureShare - Complete Testing Checklist

**Status**: ✅ Code is Running!  
**Time Required**: 30-45 minutes  
**Goal**: Verify all features work correctly

---

## 📋 Pre-Testing Checklist

Before you start testing, verify these are **all running**:

- [ ] ✅ **Ganache** is open and showing accounts with ETH
- [ ] ✅ **Contracts deployed** (truffle migrate completed successfully)
- [ ] ✅ **React app running** on http://localhost:3000
- [ ] ✅ **MetaMask connected** to "Ganache Local" network
- [ ] ✅ **Account 0 imported** to MetaMask (Admin account)

**Current Status:**
```
🔶 Ganache:     [RUNNING] http://127.0.0.1:7545
💻 React App:   [RUNNING] http://localhost:3000
🦊 MetaMask:    [CONNECTED] Ganache Local
👤 Account:     [ADMIN] Account 0
```

---

## 🎯 Testing Phase 1: Initial Setup & Keys

### Test 1.1: RSA Key Generation ⚡ CRITICAL
**Purpose**: Generate encryption keys for secure file sharing

**Steps:**
1. Open http://localhost:3000
2. Click **"Connect with MetaMask"**
3. Approve the connection
4. Look for **"Key Initialization"** prompt (might appear automatically)
5. Click **"Generate New Keys"**
6. **DOWNLOAD the backup JSON file** 
7. Save it somewhere safe (e.g., Desktop, Documents)

**Expected Result:**
- ✅ Green success message: "Keys generated successfully"
- ✅ Backup JSON file downloaded
- ✅ You see "Administrator" badge on dashboard

**If No Key Prompt:**
- Check browser console (F12) for errors
- Check localStorage: `localStorage.getItem('rsaPublicKey')`
- If keys exist, you're good to go

**⚠️ CRITICAL**: Without these keys, you **cannot decrypt files**!

---

### Test 1.2: Dashboard Access ✅
**Purpose**: Verify admin privileges and UI loads correctly

**Steps:**
1. Click **"Dashboard"** in navigation menu
2. Observe the page

**Expected Result:**
- ✅ See "Administrator" badge
- ✅ Statistics panel shows:
  - Total Files: 0
  - Total Users: 1 (you)
  - Your Role: Administrator
- ✅ Recent Activity panel (empty for now)
- ✅ No errors in browser console (F12)

**Record:**
- Total Files: ____
- Total Users: ____
- Your Address: ____________________

---

## 🎯 Testing Phase 2: User Management (Admin Only)

### Test 2.1: Register an Uploader 👥
**Purpose**: Create a second user who can upload files

**Steps:**
1. Go to Ganache window
2. **Copy Account 1 address** (second account in list)
   - Format: `0x1234...abcd`
3. In SecureShare, click **"Admin Panel"**
4. In "Register User" section:
   - Paste Account 1 address
   - Select role: **"Uploader"**
   - Click **"Register User"**
5. Confirm transaction in MetaMask popup
6. Wait for success message

**Expected Result:**
- ✅ Transaction confirmed
- ✅ Success message: "User registered successfully"
- ✅ User appears in registered users list
- ✅ Ganache shows new transaction

**Record:**
- Account 1 Address: ____________________
- Transaction Hash: ____________________
- Gas Used: ____

---

### Test 2.2: Register a Viewer 👁️
**Purpose**: Create a user who can only view/download shared files

**Steps:**
1. In Ganache, **copy Account 2 address** (third account)
2. In SecureShare Admin Panel:
   - Paste Account 2 address
   - Select role: **"Viewer"**
   - Click **"Register User"**
3. Confirm in MetaMask

**Expected Result:**
- ✅ Success message
- ✅ Total users in dashboard: 3

**Record:**
- Account 2 Address: ____________________
- Total Registered Users: ____

---

### Test 2.3: Check User Info 🔍
**Purpose**: Verify user registration data

**Steps:**
1. In Admin Panel, scroll to "Check User Info"
2. Enter Account 1 address
3. Click **"Get User Info"**

**Expected Result:**
- ✅ Shows:
  - Address: [Account 1]
  - Role: Uploader
  - Is Registered: Yes
  - Registration Date: [timestamp]

---

## 🎯 Testing Phase 3: File Upload & Encryption

### Test 3.1: Upload First File (As Admin) 📤
**Purpose**: Test file encryption and IPFS upload

**Preparation:**
- Create a test file: `test-file.txt` with content: "Hello SecureShare!"
- Or use any small file (< 5MB)

**Steps:**
1. Make sure you're connected as **Account 0** (Admin)
2. Click **"Upload File"** in menu
3. Fill in the form:
   - **Select File**: Choose your test file
   - **Keywords**: `test admin first`
   - (Leave other fields default)
4. Click **"Encrypt & Upload"**
5. Confirm transaction in MetaMask
6. **⚠️ CRITICAL: COPY AND SAVE THE FILE KEY!**
   - It will appear in a popup or success message
   - Format: Long hex string
   - **You need this to decrypt the file!**

**Expected Result:**
- ✅ Encryption progress indicator
- ✅ Transaction confirmed
- ✅ Success message with **FILE KEY** displayed
- ✅ File appears in "My Files" section
- ✅ Dashboard shows Total Files: 1

**Record:**
- File Name: ____________________
- File Key (IMPORTANT!): ____________________
- IPFS Hash: ____________________
- Transaction Hash: ____________________

---

### Test 3.2: Upload Second File (As Uploader) 📤
**Purpose**: Test upload from different user role

**Steps:**
1. In MetaMask, switch to **Account 1** (Uploader)
   - Click account icon → Select imported Account 1
2. Refresh the page (F5)
3. Click **"Connect with MetaMask"** again
4. Generate RSA keys if prompted (save backup!)
5. Go to **"Upload File"**
6. Upload a different file with keywords: `test uploader document`
7. Confirm transaction
8. **SAVE THE FILE KEY!**

**Expected Result:**
- ✅ Upload successful
- ✅ See "Uploader" badge (not Administrator)
- ✅ Dashboard shows Total Files: 2
- ✅ File appears in your files list

**Record:**
- File Key: ____________________
- Can you see Admin Panel? (Should be NO): ____

---

### Test 3.3: Verify Upload Restrictions (As Viewer) 🚫
**Purpose**: Ensure viewers cannot upload

**Steps:**
1. In MetaMask, switch to **Account 2** (Viewer)
2. Refresh page and connect
3. Generate keys if needed
4. Try to access **"Upload File"**

**Expected Result:**
- ✅ "Upload File" option should be:
  - Hidden/disabled, OR
  - Shows error: "You don't have permission to upload"
- ✅ See "Viewer" badge

**Record:**
- Upload button visible? ____
- Error message shown? ____

---

## 🎯 Testing Phase 4: Search & Discovery

### Test 4.1: Search by Single Keyword 🔍
**Purpose**: Test keyword-based search functionality

**Steps:**
1. Switch back to **Account 0** (Admin) in MetaMask
2. Refresh and connect
3. Click **"Search"** in menu
4. Enter keyword: `test`
5. Click **"Search"**

**Expected Result:**
- ✅ Shows **2 files** (both uploaded files)
- ✅ Each file shows:
  - File name
  - Owner address
  - Upload date
  - Keywords
  - File hash
- ✅ No errors in console

**Record:**
- Number of results: ____
- Files shown: ____________________, ____________________

---

### Test 4.2: Search by Specific Keyword 🔍
**Purpose**: Test precise keyword matching

**Steps:**
1. Search for: `admin`
2. Click **"Search"**

**Expected Result:**
- ✅ Shows **1 file** (only the admin's file)
- ✅ File with keywords `test admin first`

**Record:**
- Number of results: ____

---

### Test 4.3: Search Non-Existent Keyword 🔍
**Purpose**: Verify proper handling of no results

**Steps:**
1. Search for: `nonexistent`
2. Click **"Search"**

**Expected Result:**
- ✅ No results found
- ✅ Message: "No files found matching your search"
- ✅ No errors

---

### Test 4.4: Search as Different User 🔍
**Purpose**: Verify search works for all users

**Steps:**
1. Switch to **Account 2** (Viewer)
2. Refresh and connect
3. Search for: `test`

**Expected Result:**
- ✅ Shows both files (search is public)
- ✅ BUT cannot download without access (we'll test this next)

---

## 🎯 Testing Phase 5: Access Control & Sharing

### Test 5.1: Grant Access to File 🔓
**Purpose**: Test secure file sharing with RSA encryption

**Steps:**
1. Switch to **Account 0** (Admin) - the file owner
2. Go to **"My Files"** or **"Search"**
3. Find your first uploaded file
4. Click **"Grant Access"** or **"Share"** button
5. Enter **Account 2 address** (Viewer)
6. Click **"Grant Access"**
7. Confirm transaction in MetaMask

**Expected Result:**
- ✅ Transaction confirmed
- ✅ Success message: "Access granted to [address]"
- ✅ File now shows in Account 2's "Shared with Me"

**Record:**
- Transaction Hash: ____________________
- Gas Used: ____

---

### Test 5.2: Download Shared File 📥
**Purpose**: Test decryption and download flow

**Steps:**
1. Switch to **Account 2** (Viewer) in MetaMask
2. Refresh and connect
3. Go to **"My Files"** or **"Shared with Me"**
4. Find the shared file
5. Click **"Download"** or **"Decrypt & Download"**
6. Enter the **file key** (from Test 3.1)
7. Click **"Download"**

**Expected Result:**
- ✅ File decrypts successfully
- ✅ File downloads to your computer
- ✅ File content is correct (verify by opening it)
- ✅ Success message shown

**Verify:**
- Open the downloaded file
- Does it match the original? ____

---

### Test 5.3: Download Without Access 🚫
**Purpose**: Verify access control enforcement

**Steps:**
1. Still as **Account 2** (Viewer)
2. Try to download the **second file** (uploaded by Account 1)
3. You were NOT granted access to this file

**Expected Result:**
- ✅ Download button disabled, OR
- ✅ Error message: "You don't have access to this file"
- ✅ Transaction reverts if attempted

---

### Test 5.4: Revoke Access 🔒
**Purpose**: Test access revocation

**Steps:**
1. Switch to **Account 0** (Admin/Owner)
2. Go to your file that you shared
3. Click **"Revoke Access"**
4. Enter **Account 2 address**
5. Confirm transaction

**Expected Result:**
- ✅ Success message
- ✅ Account 2 can no longer download the file

**Verify:**
1. Switch to Account 2
2. Try to download the file again
3. Should fail

---

## 🎯 Testing Phase 6: Advanced Features

### Test 6.1: View File Details 📊
**Purpose**: Test metadata display

**Steps:**
1. Go to **"My Files"** or **"Search"**
2. Click on a file to view details

**Expected Result:**
- ✅ Shows:
  - File name
  - Owner address
  - Upload date
  - Keywords
  - File hash (IPFS CID)
  - File size (if available)
  - Access list (who has access)

---

### Test 6.2: Multiple File Uploads ⚡
**Purpose**: Test batch functionality and performance

**Steps:**
1. Upload 3 more files with different keywords
2. Verify all appear in dashboard
3. Check total file count

**Expected Result:**
- ✅ All files upload successfully
- ✅ Dashboard shows correct count
- ✅ Search finds all relevant files

**Record:**
- Total Files Now: ____

---

### Test 6.3: Key Export/Import 🔑
**Purpose**: Test key backup and recovery

**Steps:**
1. Go to **"Settings"** or **"Key Management"**
2. Click **"Export Keys"**
3. Save the JSON file
4. Clear browser data:
   - F12 → Application → Local Storage → Clear
5. Refresh page
6. Click **"Import Keys"**
7. Upload the JSON file you saved

**Expected Result:**
- ✅ Keys exported successfully
- ✅ After clearing data, no keys exist
- ✅ Import restores keys
- ✅ Can still decrypt files after import

---

### Test 6.4: Activity Log 📝
**Purpose**: Verify transaction history

**Steps:**
1. Go to **"Dashboard"**
2. Check "Recent Activity" section

**Expected Result:**
- ✅ Shows recent transactions:
  - File uploads
  - Access grants
  - User registrations
- ✅ Timestamps are correct
- ✅ Transaction hashes are links to Ganache

---

## 🎯 Testing Phase 7: Security & Edge Cases

### Test 7.1: Wrong Encryption Key 🚫
**Purpose**: Test error handling for incorrect keys

**Steps:**
1. Try to download a file
2. Enter **wrong encryption key** (random hex string)
3. Click "Download"

**Expected Result:**
- ✅ Error message: "Decryption failed" or "Invalid key"
- ✅ File does NOT download
- ✅ No corrupted file created

---

### Test 7.2: Large File Upload 📦
**Purpose**: Test performance with larger files

**Steps:**
1. Create or find a file ~10-20 MB
2. Try to upload it
3. Monitor progress

**Expected Result:**
- ✅ Progress indicator shows
- ✅ Upload completes (may take longer)
- ✅ OR shows size limit error if >25MB

**Note**: If it fails, this is expected - adjust limits in code if needed

---

### Test 7.3: Unauthorized Admin Actions 🚫
**Purpose**: Verify only admin can register users

**Steps:**
1. Switch to **Account 1** (Uploader)
2. Try to access **"Admin Panel"**

**Expected Result:**
- ✅ Admin Panel hidden or disabled
- ✅ Error if trying to access directly
- ✅ Transaction reverts if attempted via console

---

### Test 7.4: Duplicate File Upload ♻️
**Purpose**: Test handling of duplicate filenames

**Steps:**
1. Upload the same file twice (same filename)
2. Use different keywords

**Expected Result:**
- ✅ Both uploads succeed
- ✅ Each gets unique file ID/hash
- ✅ Both appear in search results
- ✅ Can distinguish by upload date/keywords

---

### Test 7.5: MetaMask Rejection 🚫
**Purpose**: Test transaction cancellation handling

**Steps:**
1. Try to upload a file
2. When MetaMask popup appears, click **"Reject"**

**Expected Result:**
- ✅ Error message: "Transaction rejected"
- ✅ File NOT uploaded
- ✅ UI returns to normal state
- ✅ No partial data on blockchain

---

### Test 7.6: Network Switch During Upload ⚠️
**Purpose**: Test error recovery

**Steps:**
1. Start uploading a file
2. While transaction is pending, switch MetaMask to different network
3. Switch back to Ganache Local

**Expected Result:**
- ✅ Error message shown
- ✅ Transaction fails gracefully
- ✅ User prompted to reconnect
- ✅ Can retry upload

---

## 🎯 Testing Phase 8: User Experience

### Test 8.1: Responsive Design 📱
**Purpose**: Test mobile/responsive layout

**Steps:**
1. Press **F12** (open DevTools)
2. Click **Toggle Device Toolbar** (phone icon)
3. Test on different sizes:
   - iPhone 12 Pro
   - iPad
   - Desktop

**Expected Result:**
- ✅ Layout adapts to screen size
- ✅ All buttons accessible
- ✅ Forms are usable
- ✅ No horizontal scrolling

---

### Test 8.2: Loading States 🔄
**Purpose**: Verify user feedback during operations

**Steps:**
1. Upload a file and observe loading indicators
2. Search and watch for loading state
3. Grant access and check for pending status

**Expected Result:**
- ✅ Spinner or progress bar shows
- ✅ Buttons disabled during transaction
- ✅ Clear status messages
- ✅ "Loading..." or "Processing..." text

---

### Test 8.3: Error Messages 💬
**Purpose**: Verify helpful error messages

**Steps:**
1. Try various error scenarios:
   - Upload without selecting file
   - Search with empty keyword
   - Grant access with invalid address

**Expected Result:**
- ✅ Clear, specific error messages
- ✅ Red/warning styling
- ✅ Tells user how to fix the issue

---

## 🎯 Testing Phase 9: Performance & Gas

### Test 9.1: Gas Cost Analysis ⛽
**Purpose**: Track transaction costs

**Record all gas costs:**

| Action | Gas Used | ETH Cost |
|--------|----------|----------|
| Register User | ____ | ____ |
| Upload File | ____ | ____ |
| Grant Access | ____ | ____ |
| Revoke Access | ____ | ____ |
| Search (free?) | 0 | 0 |
| Download (free?) | 0 | 0 |

**Check in Ganache:**
- Click on a transaction
- View gas used

---

### Test 9.2: Concurrent Users 👥
**Purpose**: Test multiple simultaneous actions

**Steps:**
1. Open app in **2 browser windows**
2. Connect Account 0 in window 1
3. Connect Account 1 in window 2
4. Both upload files at same time
5. Search from both windows

**Expected Result:**
- ✅ Both operations succeed
- ✅ Both windows update correctly
- ✅ No race conditions
- ✅ Ganache shows both transactions

---

## 🎯 Testing Phase 10: Final Verification

### Test 10.1: Complete User Journey 🎬
**Purpose**: End-to-end test of full workflow

**Scenario**: User A shares a file with User B

**Steps:**
1. **As Admin (Account 0)**:
   - Register Account 1 as Uploader
   - Upload file with keywords
   - Grant access to Account 2

2. **As Viewer (Account 2)**:
   - Connect to app
   - Search for file
   - Download and decrypt file
   - Verify file content matches

**Expected Result:**
- ✅ Entire flow works seamlessly
- ✅ File successfully shared and retrieved
- ✅ No errors at any step

---

### Test 10.2: Smart Contract Verification 📜
**Purpose**: Verify blockchain state is correct

**Steps:**
1. Open Ganache
2. Click **"Contracts"** tab
3. Find your SecureShare contract
4. Check:
   - Contract balance
   - Number of transactions
   - State variables

**Record:**
- Contract Address: ____________________
- Total Transactions: ____
- Contract Balance: ____

---

### Test 10.3: Browser Console Check 🔍
**Purpose**: Ensure no hidden errors

**Steps:**
1. Press **F12**
2. Go to **"Console"** tab
3. Look for any red errors

**Expected Result:**
- ✅ No errors (red messages)
- ✅ Warnings are OK (yellow)
- ✅ Info/log messages expected

**Record any errors:**
____________________

---

## ✅ Final Checklist Summary

**Core Features:**
- [ ] RSA key generation and backup
- [ ] User registration (Admin, Uploader, Viewer)
- [ ] File upload with AES encryption
- [ ] Keyword search
- [ ] Grant/revoke access
- [ ] File download and decryption
- [ ] Role-based permissions
- [ ] Access control enforcement

**Security:**
- [ ] Encryption/decryption works
- [ ] Unauthorized access blocked
- [ ] Admin-only functions protected
- [ ] Wrong keys rejected
- [ ] Transaction rejections handled

**User Experience:**
- [ ] Responsive design
- [ ] Loading indicators
- [ ] Clear error messages
- [ ] Smooth navigation

**Performance:**
- [ ] Reasonable gas costs
- [ ] Fast file operations
- [ ] No crashes or freezes

---

## 🎉 Success Criteria

**You PASS if:**
- ✅ All 10 testing phases completed
- ✅ No critical errors
- ✅ File encryption/decryption works
- ✅ Access control enforced
- ✅ Multiple users can interact
- ✅ Search returns correct results

**Minor issues OK:**
- ⚠️ Styling glitches
- ⚠️ Slow large file uploads
- ⚠️ Minor console warnings

---

## 📊 Test Results Summary

**Date Tested**: ____________________  
**Tester**: ____________________  
**Version**: 1.0

**Results:**
- Tests Passed: ____ / 35
- Tests Failed: ____
- Tests Skipped: ____

**Critical Issues Found:**
1. ____________________
2. ____________________
3. ____________________

**Minor Issues Found:**
1. ____________________
2. ____________________

**Overall Status**: ✅ PASS / ❌ FAIL / ⚠️ PARTIAL

---

## 🚀 Next Steps After Testing

**If all tests pass:**
1. ✅ Document any issues in README
2. ✅ Take screenshots for portfolio
3. ✅ Export test data for demo
4. ✅ Consider deploying to testnet

**If issues found:**
1. 🐛 Document each issue
2. 🐛 Prioritize (Critical → Minor)
3. 🐛 Fix and retest
4. 🐛 Ask for help if stuck

---

## 📸 Screenshots to Take

For your portfolio/documentation:
- [ ] Dashboard (showing stats)
- [ ] File upload page
- [ ] Search results
- [ ] File download/decrypt
- [ ] Admin panel
- [ ] MetaMask transaction
- [ ] Ganache showing transactions
- [ ] Key initialization screen

---

## 💾 Save This Data

**Important Info to Keep:**
- Admin address (Account 0): ____________________
- Contract address: ____________________
- Test file keys: ____________________
- RSA key backups: Saved to ____________________

---

## 🎓 Learning Outcomes

After completing these tests, you'll understand:
- ✅ Blockchain transactions and gas
- ✅ Hybrid encryption (RSA + AES)
- ✅ Access control on blockchain
- ✅ IPFS file storage
- ✅ Web3 integration
- ✅ Smart contract interactions
- ✅ Role-based permissions

---

**🎯 Ready to Start Testing?**

Begin with **Phase 1** and work through each section.  
Check off items as you complete them.  
Take notes on any issues you find.

**Good luck! You've got this! 💪**

---

*For questions or issues during testing, check:*
- *Browser console (F12)*
- *Ganache transaction logs*
- *README.md troubleshooting section*
- *SETUP_GUIDE.md for configuration help*