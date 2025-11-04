# 🧪 RSA Implementation Testing Guide

**Version**: 2.0 - RSA Public/Private Key Encryption
**Date**: 2024
**Status**: Implementation Complete - Ready for Testing

---

## 🎯 Quick Test Summary

**What's New:**
- ✅ RSA-2048 key pairs for each user
- ✅ AES file keys encrypted with RSA per user
- ✅ Secure key exchange when sharing files
- ✅ True cryptographic access control

**What Changed:**
- Keys NO LONGER stored in plain localStorage
- Each user must have their private key to decrypt
- Sharing files re-encrypts keys for recipient
- No auto-decrypt without private key

---

## 📋 Pre-Test Checklist

### 1. Environment Setup

```bash
# Verify Ganache is running
# Should see: Listening on 127.0.0.1:7545

# Verify contract is deployed
# Address: 0xEE439ee9F80A7D5841150520E847f501eF0464eb

# Clear old data (IMPORTANT!)
# Run in browser console:
localStorage.clear()

# Restart React app
cd D:\design\SecureShare\client
npm start

# Browser should open: http://localhost:3000
```

### 2. MetaMask Setup

- ✅ Connected to Ganache Local (localhost:7545)
- ✅ Chain ID: 1337 or 5777
- ✅ Admin account imported (first Ganache account)
- ✅ Has test ETH

---

## 🧪 Test 1: Key Generation (CRITICAL)

**Purpose**: Verify RSA keys are generated for new users

**Steps:**

1. Open browser to `http://localhost:3000`
2. Click "Connect with MetaMask"
3. Approve connection

**Expected Result:**

- ✅ Modal overlay appears: "🔐 Generating Encryption Keys..."
- ✅ Progress shows: "Creating your 2048-bit RSA key pair..."
- ✅ After ~3-5 seconds: Backup prompt appears
- ✅ Shows public key (can copy)
- ✅ Shows private key (KEEP SECRET!)
- ✅ "Download Backup File" button available

**Actions:**

- Click "💾 Download Backup File"
- Verify JSON file downloads with:
  ```json
  {
    "address": "0x...",
    "publicKey": "...",
    "privateKey": "...",
    "timestamp": "...",
    "warning": "KEEP THIS PRIVATE!"
  }
  ```
- Click "Skip" or close modal

**Verify in Console:**

```javascript
// Should see:
"✅ Keys initialized"
"Uploading public key to blockchain..."
"✅ Public key registered on blockchain"
```

**✅ PASS CRITERIA:**
- Modal appeared
- Keys generated
- Backup file downloaded successfully
- No errors in console

---

## 🧪 Test 2: Key Persistence

**Purpose**: Verify keys persist across sessions

**Steps:**

1. Close modal (if still open)
2. Refresh the page (F5)
3. Connect MetaMask again

**Expected Result:**

- ✅ NO modal appears (keys already exist)
- ✅ App loads normally
- ✅ Console shows: "User keys already exist"

**✅ PASS CRITERIA:**
- No key generation modal on refresh
- Keys retrieved from localStorage

---

## 🧪 Test 3: File Upload with RSA Encryption

**Purpose**: Verify file keys are encrypted with RSA before blockchain storage

**Steps:**

1. Navigate to "Upload File"
2. Select a small text file (e.g., test.txt with "Hello World")
3. Enter keyword: `rsatest`
4. Click "🔒 Encrypt & Upload"

**Expected Console Logs:**

```
File hash generated: 0x...
File encrypted in XXXms
Encryption key: abc123...
IV: def456...
Keyword hash: 0x...
File uploaded to IPFS: Qm...
Encrypting file keys for storage...
Storing metadata on blockchain...
✅ Upload completed successfully
```

**Expected UI:**

- ✅ Progress bar shows steps:
  - "Generating file hash..."
  - "Encrypting file with AES-256-CBC..."
  - "Generating keyword hash..."
  - "Uploading encrypted file to IPFS..."
  - "Encrypting file keys with RSA..." ⭐ NEW
  - "Storing metadata on blockchain..."
  - "Upload complete!"

- ✅ Success panel shows:
  - File name, size, hash
  - Encryption details (key, IV)
  - IPFS CID
  - Transaction hash
  - Gas used

**Verify on Blockchain:**

```javascript
// In browser console:
const { getEncryptedKeys } = require('./utils/web3');
const keys = await getEncryptedKeys('Qm...');
console.log('Encrypted Key:', keys.encryptedKey);
console.log('Encrypted IV:', keys.encryptedIV);
// Should return Base64-encoded encrypted keys
```

**✅ PASS CRITERIA:**
- File uploaded successfully
- Console shows "Encrypting file keys for storage"
- Transaction confirmed
- Encrypted keys stored on blockchain

---

## 🧪 Test 4: File Download with RSA Decryption (Owner)

**Purpose**: Verify owner can decrypt and download their own file

**Steps:**

1. Go to "My Files"
2. Find the uploaded file
3. Click "📥 Download"

**Expected Console Logs:**

```
Starting secure download process...
Retrieving encrypted keys from blockchain...
Decrypting file keys with RSA private key...
File keys decrypted successfully
Decrypting file with AES-256...
✅ File "test.txt" decrypted and downloaded successfully
```

**Expected Behavior:**

- ✅ File downloads automatically
- ✅ Alert: "✅ Success! File has been decrypted and downloaded. 🔐 Security: Your private RSA key was used..."
- ✅ Downloaded file contains: "Hello World" (original content)
- ✅ File matches original exactly

**✅ PASS CRITERIA:**
- File decrypts successfully
- Downloaded content matches original
- No errors in console
- Alert confirms RSA decryption used

---

## 🧪 Test 5: Multi-User Key Generation

**Purpose**: Test second user generates their own keys

**Steps:**

1. In MetaMask: Click account icon → Import Account
2. Paste private key of 2nd Ganache account
3. Switch to imported account
4. Refresh the page
5. Connect with MetaMask (new account)

**Expected Result:**

- ✅ Key generation modal appears again (new user!)
- ✅ New RSA key pair generated (different from first user)
- ✅ Backup prompt shows different keys
- ✅ New public key registered on blockchain

**Verify Different Keys:**

```javascript
// In console:
const { retrieveUserKeys } = require('./utils/keyManagement');
const user1Keys = retrieveUserKeys('0x2866...');
const user2Keys = retrieveUserKeys('0x3E82...');
console.log('User 1 public key:', user1Keys.publicKey.substring(0, 50));
console.log('User 2 public key:', user2Keys.publicKey.substring(0, 50));
// Should be DIFFERENT
```

**✅ PASS CRITERIA:**
- Second user gets new keys
- Keys are different from first user
- Both stored separately in localStorage

---

## 🧪 Test 6: Register New User

**Purpose**: Admin registers second user

**Steps:**

1. Switch back to Admin account (first account)
2. Go to "Admin Panel"
3. Enter second user's address: `0x3E82...` (from Ganache)
4. Select role: "Uploader"
5. Click "✓ Register User"

**Expected Result:**

- ✅ Transaction sent to blockchain
- ✅ MetaMask popup: Confirm transaction
- ✅ Success message: "User registered successfully!"
- ✅ User appears in registered users table

**✅ PASS CRITERIA:**
- User registered successfully
- Visible in admin panel
- Transaction confirmed

---

## 🧪 Test 7: Secure File Sharing (The Big Test!)

**Purpose**: Verify RSA key exchange works when sharing files

### Part A: Grant Access

**Steps (as Admin/Owner):**

1. Stay on Admin account
2. Go to "My Files"
3. Find your uploaded file
4. Click "🔑 Grant Access"
5. Enter second user's address: `0x3E82...`
6. Click "✓ Grant Access"

**Expected Console Logs:**

```
Starting secure key sharing process...
Retrieving owner encrypted keys from blockchain...
Decrypting file keys...
Fetching recipient's public key...
Re-encrypting file keys for recipient...
Granting access on blockchain...
✅ Access granted successfully!
```

**Expected Behavior:**

- ✅ Modal shows file CID
- ✅ Address input accepts recipient address
- ✅ MetaMask: Confirm transaction
- ✅ Alert: "✅ Access granted successfully! User 0x3E82... can now decrypt..."

**What Happened Behind the Scenes:**

1. Admin's encrypted key retrieved from blockchain
2. Admin decrypted key with their private key
3. Retrieved recipient's public key from blockchain
4. Re-encrypted file key with recipient's public key
5. Stored recipient's encrypted key on blockchain

**✅ PASS CRITERIA:**
- Transaction successful
- Console shows re-encryption process
- No errors

### Part B: Download Shared File (Recipient)

**Steps:**

1. Switch to second user account in MetaMask
2. Refresh the page
3. Go to "Shared Files"
4. File should appear in list
5. Click "📥 Download"

**Expected Console Logs:**

```
Starting secure download process...
Retrieving encrypted keys from blockchain...
Decrypting file keys with RSA private key...
File keys decrypted successfully
Decrypting file with AES-256...
✅ File "test.txt" decrypted and downloaded successfully
```

**Expected Behavior:**

- ✅ File appears in "Shared Files"
- ✅ Download button works
- ✅ File decrypts successfully
- ✅ Downloaded file matches original

**🎉 THIS IS THE PROOF IT WORKS!**

- Owner encrypted keys with their public key
- Recipient got keys encrypted with their public key
- Recipient decrypted with their private key
- File successfully shared securely!

**✅ PASS CRITERIA:**
- Shared file visible to recipient
- Recipient can decrypt with their private key
- Downloaded file matches original
- True secure sharing achieved!

---

## 🧪 Test 8: Security Test (Unauthorized Access)

**Purpose**: Verify unauthorized users CANNOT decrypt files

**Steps:**

1. Import a THIRD Ganache account (not registered)
2. Switch to third account
3. Try to access files

**Expected Results:**

- ✅ "Account Not Registered" message appears
- ✅ Cannot access any files
- ✅ Even if they could get the encrypted file, they have no keys

**Alternative Test:**

1. As second user, try to download a file you DON'T have access to
2. Click download

**Expected Error:**

```
❌ Error: No encrypted keys found on blockchain.
This file may have been uploaded with an older version of the system.
```

**✅ PASS CRITERIA:**
- Unauthorized users cannot access files
- No keys available for unauthorized users
- System correctly enforces access control

---

## 🧪 Test 9: Search with Encrypted Keywords

**Purpose**: Verify search still works with new system

**Steps:**

1. Go to "Search"
2. Enter keyword: `rsatest`
3. Click "🔍 Search"

**Expected Result:**

- ✅ Transaction sent (search costs gas)
- ✅ Results show: "Found 1 file(s) matching keyword 'rsatest'"
- ✅ File card displays with metadata
- ✅ "📥 Download" button available

**Test Download from Search:**

1. Click "📥 Download" on search result
2. Should decrypt and download (same as before)

**✅ PASS CRITERIA:**
- Search finds files by keyword
- Can download from search results
- Decryption works from search

---

## 🧪 Test 10: Key Backup & Recovery

**Purpose**: Test that backup file works

**Steps:**

1. Open downloaded backup JSON file
2. Copy the private key
3. Clear localStorage: `localStorage.clear()`
4. Refresh page
5. Keys will regenerate (NEW keys!)
6. Try to download your old file

**Expected Result:**

- ❌ Download fails! (Wrong keys)
- Error: "RSA decryption failed"

**Recovery:**

1. Clear localStorage again
2. In browser console:
   ```javascript
   const { importPrivateKey_Backup } = require('./utils/keyManagement');
   importPrivateKey_Backup(
     'YOUR_ADDRESS',
     'PRIVATE_KEY_FROM_BACKUP',
     'PUBLIC_KEY_FROM_BACKUP'
   );
   ```
3. Refresh page
4. Try download again

**Expected Result:**

- ✅ Download works! (Keys restored)

**✅ PASS CRITERIA:**
- Backup file contains correct keys
- Lost keys = lost access (security!)
- Restored keys = restored access

---

## 📊 Test Results Checklist

Copy and mark your results:

```
[ ] Test 1: Key Generation - PASS / FAIL
[ ] Test 2: Key Persistence - PASS / FAIL
[ ] Test 3: File Upload with RSA - PASS / FAIL
[ ] Test 4: File Download (Owner) - PASS / FAIL
[ ] Test 5: Multi-User Keys - PASS / FAIL
[ ] Test 6: Register User - PASS / FAIL
[ ] Test 7A: Grant Access - PASS / FAIL
[ ] Test 7B: Download Shared File - PASS / FAIL
[ ] Test 8: Security Test - PASS / FAIL
[ ] Test 9: Search - PASS / FAIL
[ ] Test 10: Backup & Recovery - PASS / FAIL
```

---

## 🐛 Troubleshooting

### Error: "No RSA keys found"

**Solution**: Refresh page. KeyInitializer should appear.

### Error: "Contract not loaded"

**Solution**: 
```bash
cd D:\design\SecureShare
truffle migrate --reset
cd client
npm start
```

### Error: "RSA decryption failed"

**Cause**: Wrong private key or corrupted keys

**Solution**:
1. Clear localStorage
2. Regenerate keys
3. Re-upload files

### Error: "No encrypted keys found on blockchain"

**Cause**: File was uploaded with old system (before RSA)

**Solution**: Re-upload file with new system

### Error: "Recipient has no public key"

**Cause**: Recipient never connected to app

**Solution**: Recipient must connect at least once to generate keys

### Keys not generating on first login

**Solution**:
1. Check console for errors
2. Verify keyManagement.js loaded
3. Try: `localStorage.clear()` and refresh

---

## 🎓 What You've Learned

By completing these tests, you've verified:

✅ **Hybrid Encryption**: RSA + AES working together
✅ **Public Key Infrastructure**: Real PKI implementation
✅ **Secure Key Exchange**: Keys shared without compromising security
✅ **Access Control**: Cryptographic enforcement of permissions
✅ **Key Management**: Generation, storage, backup, recovery
✅ **Multi-User Support**: Each user has independent keys
✅ **Blockchain Integration**: Decentralized key storage
✅ **True Security**: No auto-decrypt without private key

---

## 🎯 Success Criteria (Summary)

Your system is working correctly if:

1. ✅ Each user generates unique RSA key pair
2. ✅ Keys persist across sessions
3. ✅ File keys encrypted with RSA before blockchain
4. ✅ Owner can decrypt their files
5. ✅ Shared files work between users
6. ✅ Unauthorized users cannot decrypt
7. ✅ Backup and recovery works
8. ✅ Search still functions correctly

---

## 🚀 Next Steps

After successful testing:

1. **Document**: Take screenshots of successful tests
2. **Demo**: Show multi-user file sharing working
3. **Deploy**: Consider deploying to testnet (Sepolia)
4. **Enhance**: Add features like:
   - Key rotation
   - Key recovery mechanisms
   - Hardware wallet support
   - Group sharing
   - File versioning

---

## 📞 Support

If tests fail:
- Check console for specific errors
- Review CHECKPOINT_RSA_IMPLEMENTATION.md
- See RSA_IMPLEMENTATION_GUIDE.md for technical details
- Verify Ganache is running
- Ensure contract is deployed
- Check MetaMask network settings

---

**Happy Testing! 🎉**

You now have a production-grade secure file sharing system with true cryptographic security!

---

**Version**: 2.0
**Last Updated**: RSA Implementation Complete
**Contract**: 0xEE439ee9F80A7D5841150520E847f501eF0464eb
**Status**: Ready for Testing ✨