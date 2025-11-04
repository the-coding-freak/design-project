# 🔐 RSA Implementation Checkpoint - Resume Guide

**Date**: 2024
**Status**: 60% Complete - Ready to Resume
**Contract Address**: `0xEE439ee9F80A7D5841150520E847f501eF0464eb`
**Network**: Ganache Local (Port 7545, Chain ID 1337)

---

## 📋 Quick Status Overview

### ✅ COMPLETED:
1. ✅ RSA key management utility (`keyManagement.js`) - DONE
2. ✅ Smart contract updated with encrypted key storage - DONE
3. ✅ Smart contract compiled and deployed - DONE
4. ✅ KeyInitializer component created - DONE
5. ✅ KeyInitializer CSS created - DONE
6. ✅ File storage utility (`fileStorage.js`) - DONE
7. ✅ Encryption utilities (`encryption.js`) - DONE

### ⏳ TO DO (6 Steps Remaining):
1. ⏳ Update `web3.js` wrapper functions
2. ⏳ Update `FileUpload.js` 
3. ⏳ Update `FileList.js`
4. ⏳ Update `FileSearch.js`
5. ⏳ Update `AdminPanel.js`
6. ⏳ Update `App.js` to integrate KeyInitializer

---

## 🚀 How to Resume

### Step 1: Verify Your Environment

**Check Ganache is running:**
```bash
# Should show blocks and transactions
# Contract: 0xEE439ee9F80A7D5841150520E847f501eF0464eb
```

**Check React app is stopped:**
```bash
# If running, stop it with Ctrl+C
cd D:\design\SecureShare\client
```

**Check current files exist:**
```bash
# Should exist:
D:\design\SecureShare\client\src\utils\keyManagement.js
D:\design\SecureShare\client\src\components\KeyInitializer.js
D:\design\SecureShare\client\src\components\KeyInitializer.css
D:\design\SecureShare\contracts\SecureShare.sol (updated version)
```

---

## 📝 Implementation Steps (In Order)

### STEP 1: Update `web3.js` Wrapper Functions

**File**: `client/src/utils/web3.js`

**What to add**: New functions to interact with updated smart contract

**Add these functions at the end of the file** (before `export default`):

```javascript
/**
 * Register user with public key
 * @param {string} userAddress - User's Ethereum address
 * @param {number} role - Role (1=Admin, 2=Uploader, 3=Viewer)
 * @param {string} publicKey - User's RSA public key (Base64)
 * @returns {Promise<Object>} Transaction receipt
 */
export async function registerUserWithKey(userAddress, role, publicKey) {
  try {
    if (!contractInstance || !currentAccount) {
      throw new Error("Contract not loaded or wallet not connected");
    }

    const gasEstimate = await contractInstance.methods
      .registerUser(userAddress, role, publicKey)
      .estimateGas({ from: currentAccount });

    const gasLimit = parseInt(gasEstimate.toString()) * 1.2;

    const receipt = await contractInstance.methods
      .registerUser(userAddress, role, publicKey)
      .send({
        from: currentAccount,
        gas: Math.floor(gasLimit),
      });

    console.log("User registered with public key:", receipt);
    return receipt;
  } catch (error) {
    console.error("User registration failed:", error);
    throw new Error(`Failed to register user: ${error.message}`);
  }
}

/**
 * Upload file with encrypted keys
 * @param {string} fileHash - SHA-256 hash
 * @param {string} fileName - File name
 * @param {string} keywordHash - Keyword hash
 * @param {string} ipfsCID - IPFS CID
 * @param {string} encryptedKey - RSA-encrypted AES key
 * @param {string} encryptedIV - RSA-encrypted IV
 * @returns {Promise<Object>} Transaction receipt
 */
export async function uploadFileWithKeys(
  fileHash,
  fileName,
  keywordHash,
  ipfsCID,
  encryptedKey,
  encryptedIV
) {
  try {
    if (!contractInstance || !currentAccount) {
      throw new Error("Contract not loaded or wallet not connected");
    }

    const gasEstimate = await contractInstance.methods
      .uploadFile(fileHash, fileName, keywordHash, ipfsCID, encryptedKey, encryptedIV)
      .estimateGas({ from: currentAccount });

    const gasPrice = await web3Instance.eth.getGasPrice();
    const gasLimit = parseInt(gasEstimate.toString()) * 1.2;

    const receipt = await contractInstance.methods
      .uploadFile(fileHash, fileName, keywordHash, ipfsCID, encryptedKey, encryptedIV)
      .send({
        from: currentAccount,
        gas: Math.floor(gasLimit),
        gasPrice: gasPrice.toString(),
      });

    // Calculate gas cost
    let gasCost = "0";
    try {
      const gasUsedBN = web3Instance.utils.toBN(receipt.gasUsed.toString());
      const gasPriceBN = web3Instance.utils.toBN(gasPrice.toString());
      const totalCostBN = gasUsedBN.mul(gasPriceBN);
      gasCost = web3Instance.utils.fromWei(totalCostBN.toString(), "ether");
    } catch (err) {
      console.warn("Gas cost calculation error:", err);
    }

    return {
      transactionHash: receipt.transactionHash,
      blockNumber: receipt.blockNumber,
      gasUsed: receipt.gasUsed.toString(),
      gasCost: gasCost,
      from: receipt.from,
      to: receipt.to,
    };
  } catch (error) {
    console.error("File upload with keys failed:", error);
    throw new Error(`Failed to upload file: ${error.message}`);
  }
}

/**
 * Grant access with encrypted keys for recipient
 * @param {string} userAddress - Recipient address
 * @param {string} ipfsCID - IPFS CID
 * @param {string} encryptedKey - RSA-encrypted AES key for recipient
 * @param {string} encryptedIV - RSA-encrypted IV for recipient
 * @returns {Promise<Object>} Transaction receipt
 */
export async function grantAccessWithKeys(
  userAddress,
  ipfsCID,
  encryptedKey,
  encryptedIV
) {
  try {
    if (!contractInstance || !currentAccount) {
      throw new Error("Contract not loaded or wallet not connected");
    }

    const gasEstimate = await contractInstance.methods
      .grantAccess(userAddress, ipfsCID, encryptedKey, encryptedIV)
      .estimateGas({ from: currentAccount });

    const gasLimit = parseInt(gasEstimate.toString()) * 1.2;

    const receipt = await contractInstance.methods
      .grantAccess(userAddress, ipfsCID, encryptedKey, encryptedIV)
      .send({
        from: currentAccount,
        gas: Math.floor(gasLimit),
      });

    console.log("Access granted with encrypted keys:", receipt);
    return receipt;
  } catch (error) {
    console.error("Grant access with keys failed:", error);
    throw new Error(`Failed to grant access: ${error.message}`);
  }
}

/**
 * Get encrypted keys for a file (for current user)
 * @param {string} ipfsCID - IPFS CID
 * @returns {Promise<Object>} Encrypted key and IV
 */
export async function getEncryptedKeys(ipfsCID) {
  try {
    if (!contractInstance || !currentAccount) {
      throw new Error("Contract not loaded or wallet not connected");
    }

    const result = await contractInstance.methods
      .getEncryptedKeys(ipfsCID)
      .call({ from: currentAccount });

    return {
      encryptedKey: result.encryptedKey || result[0],
      encryptedIV: result.encryptedIV || result[1],
    };
  } catch (error) {
    console.error("Failed to get encrypted keys:", error);
    throw new Error(`Failed to get encrypted keys: ${error.message}`);
  }
}

/**
 * Get user's public key from blockchain
 * @param {string} userAddress - User's Ethereum address
 * @returns {Promise<string>} Public key (Base64)
 */
export async function getUserPublicKey(userAddress) {
  try {
    if (!contractInstance) {
      throw new Error("Contract not loaded");
    }

    const publicKey = await contractInstance.methods
      .getUserPublicKey(userAddress)
      .call();

    return publicKey;
  } catch (error) {
    console.error("Failed to get user public key:", error);
    throw new Error(`Failed to get public key: ${error.message}`);
  }
}

/**
 * Update current user's public key on blockchain
 * @param {string} publicKey - RSA public key (Base64)
 * @returns {Promise<Object>} Transaction receipt
 */
export async function updatePublicKey(publicKey) {
  try {
    if (!contractInstance || !currentAccount) {
      throw new Error("Contract not loaded or wallet not connected");
    }

    const gasEstimate = await contractInstance.methods
      .updatePublicKey(publicKey)
      .estimateGas({ from: currentAccount });

    const gasLimit = parseInt(gasEstimate.toString()) * 1.2;

    const receipt = await contractInstance.methods
      .updatePublicKey(publicKey)
      .send({
        from: currentAccount,
        gas: Math.floor(gasLimit),
      });

    console.log("Public key updated:", receipt);
    return receipt;
  } catch (error) {
    console.error("Failed to update public key:", error);
    throw new Error(`Failed to update public key: ${error.message}`);
  }
}
```

**Also update the export statement at the bottom:**

```javascript
export default {
  // ... existing exports ...
  registerUserWithKey,
  uploadFileWithKeys,
  grantAccessWithKeys,
  getEncryptedKeys,
  getUserPublicKey,
  updatePublicKey,
};
```

---

### STEP 2: Update `FileUpload.js`

**File**: `client/src/components/FileUpload.js`

**What to change**: Encrypt file keys with RSA before uploading

**Add imports at the top:**

```javascript
import {
  retrieveUserKeys,
  encryptFileKeyForUser,
} from "../utils/keyManagement";
import { uploadFileWithKeys } from "../utils/web3";
```

**Replace the existing `uploadFile` call** (around line 95-105) with:

```javascript
// Step 5: Encrypt file keys with RSA
setUploadProgress("Encrypting file keys with RSA...");
setEncryptionProgress(85);

// Get user's RSA keys
const userKeys = retrieveUserKeys(account);
if (!userKeys) {
  throw new Error(
    "No RSA keys found. Please refresh the page to generate keys."
  );
}

// Encrypt the AES key and IV with user's RSA public key
console.log("Encrypting file keys for storage...");
const encryptedFileKeys = await encryptFileKeyForUser(
  encrypted.key,
  encrypted.iv,
  userKeys.publicKey
);

// Step 6: Store metadata on blockchain with encrypted keys
setUploadProgress("Storing metadata on blockchain...");
setEncryptionProgress(92);

const receipt = await uploadFileWithKeys(
  fileHash,
  fileName,
  keywordHash,
  cid,
  encryptedFileKeys.encryptedKey,
  encryptedFileKeys.encryptedIV
);
```

**Remove old localStorage storage** (lines that call `storeEncryptionKey`):

```javascript
// REMOVE THESE LINES:
// storeEncryptionKey(cid, encrypted.key, encrypted.iv);
// console.log("File and encryption key stored locally");
```

---

### STEP 3: Update `FileList.js` Download Function

**File**: `client/src/components/FileList.js`

**Add imports at the top:**

```javascript
import {
  retrieveUserKeys,
  decryptFileKeyForUser,
  encryptFileKeyForUser,
} from "../utils/keyManagement";
import {
  getEncryptedKeys,
  getUserPublicKey,
  grantAccessWithKeys,
} from "../utils/web3";
```

**Replace the `handleDownload` function** (around line 105-155):

```javascript
const handleDownload = async (cid) => {
  try {
    setProcessing(true);

    console.log("Starting secure download process...");

    // Step 1: Get user's RSA keys
    const userKeys = retrieveUserKeys(account);
    if (!userKeys) {
      alert(
        "❌ Error: No RSA keys found.\n\nPlease refresh the page to initialize your encryption keys."
      );
      return;
    }

    // Step 2: Get encrypted keys from blockchain
    console.log("Retrieving encrypted keys from blockchain...");
    const encryptedKeys = await getEncryptedKeys(cid);

    if (!encryptedKeys.encryptedKey || !encryptedKeys.encryptedIV) {
      alert(
        "❌ Error: No encrypted keys found on blockchain.\n\nThis file may have been uploaded with an older version of the system."
      );
      return;
    }

    // Step 3: Decrypt file keys using RSA private key
    console.log("Decrypting file keys with RSA private key...");
    const decryptedKeys = await decryptFileKeyForUser(
      encryptedKeys.encryptedKey,
      encryptedKeys.encryptedIV,
      userKeys.privateKey
    );

    console.log("File keys decrypted successfully");

    // Step 4: Retrieve encrypted file from storage
    const fileData = retrieveEncryptedFile(cid);
    if (!fileData) {
      alert(
        "❌ Error: Encrypted file not found in local storage.\n\nThe file may have been uploaded from a different browser or device."
      );
      return;
    }

    // Step 5: Decrypt file with AES key
    console.log("Decrypting file with AES-256...");
    const decryptedBuffer = await decryptFile(
      fileData.encryptedBuffer,
      decryptedKeys.key,
      decryptedKeys.iv
    );

    // Step 6: Download decrypted file
    const fileName = fileData.metadata.fileName || "downloaded_file";
    const mimeType =
      fileData.metadata.fileType || "application/octet-stream";

    downloadFile(decryptedBuffer, fileName, mimeType);

    console.log(`✅ File "${fileName}" decrypted and downloaded successfully`);
    alert(
      `✅ Success!\n\nFile "${fileName}" has been decrypted and downloaded.\n\n🔐 Security: Your private RSA key was used to decrypt the file's encryption keys.`
    );
  } catch (err) {
    console.error("Download failed:", err);
    alert(
      `❌ Download failed: ${err.message}\n\nPossible reasons:\n- You don't have access to this file\n- Your private key is missing or incorrect\n- The file was encrypted with a different key`
    );
  } finally {
    setProcessing(false);
  }
};
```

**Replace the `handleGrantAccess` function** (around line 64-83):

```javascript
const handleGrantAccess = async () => {
  if (!grantAddress.trim()) {
    alert("Please enter a valid address");
    return;
  }

  try {
    setProcessing(true);

    console.log("Starting secure key sharing process...");

    // Step 1: Get the file's encrypted keys for current user
    const myEncryptedKeys = await getEncryptedKeys(selectedFile);

    // Step 2: Decrypt with my private key
    const myKeys = retrieveUserKeys(account);
    if (!myKeys) {
      throw new Error("No RSA keys found. Cannot share file.");
    }

    console.log("Decrypting file keys...");
    const decryptedFileKeys = await decryptFileKeyForUser(
      myEncryptedKeys.encryptedKey,
      myEncryptedKeys.encryptedIV,
      myKeys.privateKey
    );

    // Step 3: Get recipient's public key from blockchain
    console.log("Fetching recipient's public key...");
    const recipientPublicKey = await getUserPublicKey(grantAddress);

    if (!recipientPublicKey || recipientPublicKey === "") {
      throw new Error(
        "Recipient has no public key registered. They must connect to SecureShare at least once to generate keys."
      );
    }

    // Step 4: Re-encrypt file keys with recipient's public key
    console.log("Re-encrypting file keys for recipient...");
    const recipientEncryptedKeys = await encryptFileKeyForUser(
      decryptedFileKeys.key,
      decryptedFileKeys.iv,
      recipientPublicKey
    );

    // Step 5: Grant access with re-encrypted keys
    console.log("Granting access on blockchain...");
    await grantAccessWithKeys(
      grantAddress,
      selectedFile,
      recipientEncryptedKeys.encryptedKey,
      recipientEncryptedKeys.encryptedIV
    );

    alert(
      `✅ Access granted successfully!\n\nUser ${grantAddress} can now decrypt and download this file using their private key.`
    );
    setShowAccessModal(false);
    setGrantAddress("");
    setSelectedFile(null);
  } catch (err) {
    console.error("Failed to grant access:", err);
    alert(`❌ Failed to grant access: ${err.message}`);
  } finally {
    setProcessing(false);
  }
};
```

---

### STEP 4: Update `FileSearch.js`

**File**: `client/src/components/FileSearch.js`

**Copy the same download logic from FileList.js**

Replace the `handleDownload` function in FileSearch.js with the exact same implementation from Step 3.

---

### STEP 5: Update `AdminPanel.js`

**File**: `client/src/components/AdminPanel.js`

**Add import:**

```javascript
import { registerUserWithKey } from "../utils/web3";
```

**Find the `handleRegister` function** and update the `registerUser` call:

```javascript
// Around line 40-50, replace:
// await registerUser(userAddress, selectedRole);

// With:
await registerUserWithKey(userAddress, selectedRole, "");

// Note: Empty string for public key - user will update when they connect
```

**Add a note in the UI** explaining that new users need to connect first.

---

### STEP 6: Update `App.js` to Integrate KeyInitializer

**File**: `client/src/App.js`

**Add imports at the top:**

```javascript
import KeyInitializer from "./components/KeyInitializer";
import { getUserPublicKey, updatePublicKey } from "./utils/web3";
```

**Add state for keys:**

```javascript
const [keysReady, setKeysReady] = useState(false);
```

**Add key initialization handler:**

```javascript
const handleKeysReady = async (keys) => {
  console.log("✅ Keys initialized");
  setKeysReady(true);

  // Update public key on blockchain if not already set
  try {
    const currentKey = await getUserPublicKey(account);
    if (!currentKey || currentKey === "") {
      console.log("Uploading public key to blockchain...");
      await updatePublicKey(keys.publicKey);
      console.log("✅ Public key registered on blockchain");
    }
  } catch (err) {
    console.error("Failed to update public key:", err);
    // Non-critical error, can continue
  }
};
```

**Add KeyInitializer component in the JSX** (before your main content):

```javascript
return (
  <div className="App">
    {account && !keysReady && (
      <KeyInitializer account={account} onKeysReady={handleKeysReady} />
    )}

    {/* Rest of your app */}
    <Router>
      {/* ... */}
    </Router>
  </div>
);
```

---

## 🧪 Testing After Implementation

### Test 1: Key Generation
```
1. Start app: npm start
2. Connect MetaMask
3. KeyInitializer modal should appear
4. Keys generated (~3-5 seconds)
5. Download backup
6. Modal closes
7. Check console: "Keys initialized"
```

### Test 2: File Upload
```
1. Go to "Upload File"
2. Select a small text file
3. Enter keyword: "rsatest"
4. Click "Encrypt & Upload"
5. Should see: "Encrypting file keys with RSA..."
6. Transaction completes
7. No errors in console
```

### Test 3: File Download (Owner)
```
1. Go to "My Files"
2. Click "Download" on uploaded file
3. Should see console logs:
   - "Retrieving encrypted keys from blockchain..."
   - "Decrypting file keys with RSA private key..."
   - "File keys decrypted successfully"
   - "Decrypting file with AES-256..."
4. File downloads successfully
5. Verify file content matches original
```

### Test 4: Multi-User Sharing
```
1. As Admin: Register new user with Uploader role
2. Import new user's private key to MetaMask
3. Switch to new user account
4. Refresh page
5. KeyInitializer generates keys for new user
6. Switch back to Admin
7. Go to "My Files"
8. Click "Grant Access"
9. Enter new user's address
10. Confirm transaction
11. Switch to new user
12. Go to "Shared Files"
13. File should appear
14. Click "Download"
15. File decrypts and downloads successfully!
```

---

## 🔍 Troubleshooting

### Error: "No RSA keys found"
**Solution**: Refresh the page. KeyInitializer should appear.

### Error: "Contract not loaded"
**Solution**: 
1. Check Ganache is running
2. Check contract address in `SecureShare.json`
3. Restart React app

### Error: "RSA decryption failed"
**Solution**: 
1. Clear localStorage: `localStorage.clear()`
2. Refresh page
3. Re-generate keys
4. Re-upload files

### Error: "No encrypted keys found on blockchain"
**Solution**: File was uploaded with old system. Must re-upload.

### Error: "Recipient has no public key registered"
**Solution**: Recipient must connect to app at least once to generate keys.

---

## 📊 Implementation Checklist

Copy this to track your progress:

```
[ ] STEP 1: Update web3.js wrapper functions
    [ ] Add registerUserWithKey()
    [ ] Add uploadFileWithKeys()
    [ ] Add grantAccessWithKeys()
    [ ] Add getEncryptedKeys()
    [ ] Add getUserPublicKey()
    [ ] Add updatePublicKey()
    [ ] Update export statement

[ ] STEP 2: Update FileUpload.js
    [ ] Add imports (keyManagement, uploadFileWithKeys)
    [ ] Encrypt file keys with RSA
    [ ] Replace uploadFile call with uploadFileWithKeys
    [ ] Remove old localStorage storage

[ ] STEP 3: Update FileList.js
    [ ] Add imports (keyManagement, new web3 functions)
    [ ] Update handleDownload function
    [ ] Update handleGrantAccess function
    [ ] Test download works
    [ ] Test grant access works

[ ] STEP 4: Update FileSearch.js
    [ ] Copy download logic from FileList.js
    [ ] Test search and download

[ ] STEP 5: Update AdminPanel.js
    [ ] Add registerUserWithKey import
    [ ] Update handleRegister function
    [ ] Add UI note about key generation

[ ] STEP 6: Update App.js
    [ ] Add KeyInitializer import
    [ ] Add keysReady state
    [ ] Add handleKeysReady function
    [ ] Add KeyInitializer component to JSX

[ ] TESTING:
    [ ] Test key generation
    [ ] Test file upload with RSA
    [ ] Test file download (owner)
    [ ] Test multi-user sharing
    [ ] Test search and download
    [ ] Verify security (no auto-decrypt)
```

---

## 🎯 Expected Outcome

After completing all 6 steps:

1. **First-time users** see key generation modal
2. **File upload** encrypts keys with RSA
3. **File download** requires private key to decrypt
4. **Sharing files** re-encrypts keys for recipient
5. **True security**: Keys never stored with files
6. **Multi-user** support with secure key exchange

---

## 📚 Key Files Reference

**Utils:**
- `client/src/utils/keyManagement.js` - RSA operations
- `client/src/utils/encryption.js` - AES operations  
- `client/src/utils/fileStorage.js` - File storage
- `client/src/utils/web3.js` - Blockchain interactions

**Components:**
- `client/src/components/KeyInitializer.js` - Key generation UI
- `client/src/components/FileUpload.js` - Upload with RSA
- `client/src/components/FileList.js` - Download with RSA
- `client/src/components/FileSearch.js` - Search + download
- `client/src/components/AdminPanel.js` - User registration
- `client/src/App.js` - Main app with KeyInitializer

**Contract:**
- `contracts/SecureShare.sol` - Updated with encrypted key storage
- Deployed: `0xEE439ee9F80A7D5841150520E847f501eF0464eb`

---

## 💡 Pro Tips

1. **Work in order** - Don't skip steps
2. **Test after each step** - Easier to debug
3. **Check console logs** - They show what's happening
4. **Clear localStorage if stuck** - `localStorage.clear()`
5. **Back up your keys** - Actually download the backup file
6. **Use multiple MetaMask accounts** - Test sharing between users

---

## 🚨 Important Notes

1. **Old files won't work** - Must re-upload with new system
2. **Private keys in localStorage** - Demo only, not production-safe
3. **No key recovery** - Lost keys = lost files
4. **Single browser only** - Keys don't sync across browsers
5. **Gas costs higher** - Storing encrypted keys costs more gas

---

## ✅ When You're Done

After completing all steps and testing:

1. Take screenshots of:
   - Key generation modal
   - Successful file upload
   - Successful file download
   - Multi-user sharing working

2. Document any issues encountered

3. Consider next steps:
   - Deploy to testnet
   - Add key recovery mechanism
   - Implement key rotation
   - Add hardware wallet support

---

## 📞 Need Help?

Common issues and solutions documented in:
- `RSA_IMPLEMENTATION_GUIDE.md` (detailed technical guide)
- `TROUBLESHOOTING.md` (if it exists)
- Console logs (always check these first!)

---

**Ready to resume? Start with STEP 1! 🚀**

**Estimated time to complete: 2-3 hours**

**Remember**: Work carefully, test frequently, and you'll have a production-grade secure file sharing system!

---

_Last updated: When you took your break_
_Contract: 0xEE439ee9F80A7D5841150520E847f501eF0464eb_
_Status: Ready to continue! ✨_