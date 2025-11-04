# RSA Public/Private Key Encryption Implementation Guide

## Overview

This guide documents the implementation of **proper secure file sharing** using **RSA public/private key cryptography** combined with **AES-256 encryption** (hybrid encryption).

---

## 🔐 Security Architecture

### Problem with Previous Implementation
- ❌ Encryption keys stored in same browser as encrypted files
- ❌ Auto-decryption defeated the purpose of encryption
- ❌ Not true "secure sharing" - just local encrypted storage

### New Security Model (Hybrid Encryption)
- ✅ **RSA-2048** for secure key exchange
- ✅ **AES-256-CBC** for fast file encryption
- ✅ Each user has their own RSA key pair
- ✅ File keys encrypted per user with RSA
- ✅ Only authorized users with private keys can decrypt

---

## 🏗️ Architecture Components

### 1. **User Key Management**
Each user has:
- **Public Key** (RSA-2048, can be shared)
- **Private Key** (RSA-2048, must be kept secret)

### 2. **File Encryption Flow**
```
1. User selects file to upload
2. Generate random AES-256 key + IV
3. Encrypt file with AES-256-CBC
4. Encrypt AES key with uploader's RSA public key
5. Upload encrypted file to IPFS
6. Store encrypted AES key on blockchain
7. Store file metadata on blockchain
```

### 3. **Access Grant Flow**
```
1. Owner grants access to Bob
2. Owner decrypts file's AES key with their RSA private key
3. Owner re-encrypts AES key with Bob's RSA public key
4. Store Bob's encrypted key on blockchain
5. Bob now has access (but still needs his private key to decrypt)
```

### 4. **File Download Flow**
```
1. User retrieves encrypted file from IPFS
2. User retrieves their encrypted AES key from blockchain
3. User decrypts AES key using their RSA private key
4. User decrypts file using the decrypted AES key
5. File is revealed
```

---

## 📁 Files Created/Modified

### New Files:
1. **`client/src/utils/keyManagement.js`**
   - RSA key pair generation (2048-bit)
   - Public/private key import/export
   - RSA encryption/decryption (RSA-OAEP)
   - Key storage in localStorage
   - Public key registry
   - File key encryption/decryption helpers

2. **`client/src/components/KeyInitializer.js`**
   - Checks if user has RSA keys
   - Generates keys on first login
   - Shows key backup prompt
   - Handles key download/backup

3. **`client/src/components/KeyInitializer.css`**
   - Styling for key initialization modal
   - Backup prompt UI

### Modified Files:
1. **`contracts/SecureShare.sol`**
   - Added `EncryptedFileKey` struct
   - Added `encryptedKeys` mapping (ipfsCID => user => encrypted keys)
   - Added `userPublicKeys` mapping (user => RSA public key)
   - Updated `registerUser()` to accept public key
   - Updated `uploadFile()` to store encrypted keys
   - Updated `grantAccess()` to store re-encrypted keys
   - Added `getEncryptedKeys()` function
   - Added `getUserPublicKey()` function
   - Added `updatePublicKey()` function

2. **`client/src/utils/web3.js`** (needs update)
   - Update `registerUser()` to send public key
   - Update `uploadFile()` to send encrypted keys
   - Update `grantAccess()` to send re-encrypted keys
   - Add `getEncryptedKeys()` wrapper
   - Add `getUserPublicKey()` wrapper

3. **`client/src/components/FileUpload.js`** (needs update)
   - Import `keyManagement` utilities
   - Get user's public key
   - Encrypt AES key with user's public key
   - Send encrypted keys to contract

4. **`client/src/components/FileList.js`** (needs update)
   - Retrieve encrypted keys from blockchain
   - Decrypt keys with user's private key
   - Use decrypted keys to decrypt file

5. **`client/src/components/AdminPanel.js`** (needs update)
   - Get user's public key before registration
   - Send public key with registerUser call

6. **`client/src/App.js`** (needs update)
   - Add `<KeyInitializer>` component
   - Initialize keys when user connects wallet

---

## 🔧 Implementation Status

### ✅ Completed:
1. RSA key management utility (`keyManagement.js`)
2. Smart contract updates with encrypted key storage
3. Smart contract compilation and deployment
4. KeyInitializer component and CSS

### ⏳ Remaining Work:

#### Step 1: Update web3.js wrapper functions
```javascript
// Add these functions to web3.js:

export async function registerUserWithKey(userAddress, role, publicKey) {
  const receipt = await contractInstance.methods
    .registerUser(userAddress, role, publicKey)
    .send({ from: currentAccount, gas: gasLimit });
  return receipt;
}

export async function uploadFileWithKeys(fileHash, fileName, keywordHash, ipfsCID, encryptedKey, encryptedIV) {
  const receipt = await contractInstance.methods
    .uploadFile(fileHash, fileName, keywordHash, ipfsCID, encryptedKey, encryptedIV)
    .send({ from: currentAccount, gas: gasLimit });
  return receipt;
}

export async function grantAccessWithKeys(userAddress, ipfsCID, encryptedKey, encryptedIV) {
  const receipt = await contractInstance.methods
    .grantAccess(userAddress, ipfsCID, encryptedKey, encryptedIV)
    .send({ from: currentAccount, gas: gasLimit });
  return receipt;
}

export async function getEncryptedKeys(ipfsCID) {
  const result = await contractInstance.methods
    .getEncryptedKeys(ipfsCID)
    .call({ from: currentAccount });
  return result;
}

export async function getUserPublicKey(userAddress) {
  const publicKey = await contractInstance.methods
    .getUserPublicKey(userAddress)
    .call();
  return publicKey;
}

export async function updatePublicKey(publicKey) {
  const receipt = await contractInstance.methods
    .updatePublicKey(publicKey)
    .send({ from: currentAccount, gas: gasLimit });
  return receipt;
}
```

#### Step 2: Update FileUpload.js
```javascript
import { 
  retrieveUserKeys, 
  encryptFileKeyForUser 
} from '../utils/keyManagement';

// In handleUpload():
// After encrypting file...

// Get user's keys
const userKeys = retrieveUserKeys(account);
if (!userKeys) {
  throw new Error('No RSA keys found. Please refresh the page.');
}

// Encrypt the AES key and IV with user's RSA public key
const encryptedFileKeys = await encryptFileKeyForUser(
  encrypted.key,
  encrypted.iv,
  userKeys.publicKey
);

// Upload to blockchain with encrypted keys
const receipt = await uploadFileWithKeys(
  fileHash,
  fileName,
  keywordHash,
  cid,
  encryptedFileKeys.encryptedKey,
  encryptedFileKeys.encryptedIV
);
```

#### Step 3: Update FileList.js download function
```javascript
import { 
  retrieveUserKeys, 
  decryptFileKeyForUser 
} from '../utils/keyManagement';
import { getEncryptedKeys } from '../utils/web3';

// In handleDownload():

// Get encrypted keys from blockchain
const encryptedKeys = await getEncryptedKeys(cid);

// Get user's private key
const userKeys = retrieveUserKeys(account);
if (!userKeys) {
  throw new Error('No RSA keys found. Cannot decrypt file.');
}

// Decrypt the file's AES key using RSA private key
const decryptedKeys = await decryptFileKeyForUser(
  encryptedKeys.encryptedKey,
  encryptedKeys.encryptedIV,
  userKeys.privateKey
);

// Now decrypt the file with the AES key
const decryptedBuffer = await decryptFile(
  fileData.encryptedBuffer,
  decryptedKeys.key,
  decryptedKeys.iv
);
```

#### Step 4: Update grantAccess in FileList.js
```javascript
import { 
  retrieveUserKeys, 
  decryptFileKeyForUser,
  encryptFileKeyForUser 
} from '../utils/keyManagement';
import { getUserPublicKey } from '../utils/web3';

// In handleGrantAccess():

// Get the file's encrypted keys for current user
const myEncryptedKeys = await getEncryptedKeys(selectedFile);

// Decrypt with my private key
const myKeys = retrieveUserKeys(account);
const decryptedFileKeys = await decryptFileKeyForUser(
  myEncryptedKeys.encryptedKey,
  myEncryptedKeys.encryptedIV,
  myKeys.privateKey
);

// Get recipient's public key
const recipientPublicKey = await getUserPublicKey(grantAddress);
if (!recipientPublicKey) {
  throw new Error('Recipient has no public key registered');
}

// Re-encrypt file keys with recipient's public key
const recipientEncryptedKeys = await encryptFileKeyForUser(
  decryptedFileKeys.key,
  decryptedFileKeys.iv,
  recipientPublicKey
);

// Grant access with re-encrypted keys
await grantAccessWithKeys(
  grantAddress,
  selectedFile,
  recipientEncryptedKeys.encryptedKey,
  recipientEncryptedKeys.encryptedIV
);
```

#### Step 5: Update AdminPanel.js
```javascript
import { retrieveUserKeys } from '../utils/keyManagement';
import { registerUserWithKey } from '../utils/web3';

// In handleRegister():

// Get admin's keys to register user
const adminKeys = retrieveUserKeys(account);

// For now, new user needs to connect first to generate keys
// Or we prompt admin to enter user's public key
const receipt = await registerUserWithKey(
  userAddress,
  selectedRole,
  '' // Empty for now, user will update when they connect
);
```

#### Step 6: Update App.js
```javascript
import KeyInitializer from './components/KeyInitializer';

function App() {
  const [keysReady, setKeysReady] = useState(false);

  const handleKeysReady = (keys) => {
    console.log('Keys initialized:', keys.publicKey.substring(0, 50));
    setKeysReady(true);
    
    // Update public key on blockchain if not already set
    updatePublicKeyOnBlockchain(keys.publicKey);
  };

  const updatePublicKeyOnBlockchain = async (publicKey) => {
    try {
      const currentKey = await getUserPublicKey(account);
      if (!currentKey || currentKey === '') {
        await updatePublicKey(publicKey);
        console.log('Public key updated on blockchain');
      }
    } catch (err) {
      console.error('Failed to update public key:', err);
    }
  };

  return (
    <div className="App">
      {account && !keysReady && (
        <KeyInitializer 
          account={account} 
          onKeysReady={handleKeysReady}
        />
      )}
      
      {/* Rest of app */}
    </div>
  );
}
```

---

## 🔒 Security Benefits

### Why This Is Secure:

1. **Private Keys Never Leave User's Device**
   - Stored only in browser localStorage
   - Never transmitted to server or blockchain

2. **File Keys Encrypted Per User**
   - Each authorized user gets their own encrypted copy
   - Encrypted with their unique public key
   - Only decryptable with their private key

3. **True Access Control**
   - Having blockchain access permission ≠ having the file
   - Must also have the private key to decrypt

4. **No Central Key Storage**
   - No single point of failure
   - Users responsible for their own keys

5. **Forward Secrecy**
   - Owner can revoke access by removing encrypted keys
   - Recipient cannot decrypt without their encrypted key copy

---

## 🎯 User Experience Flow

### First Time User:
1. Connects MetaMask wallet
2. **KeyInitializer appears** (modal overlay)
3. System generates RSA-2048 key pair (~3-5 seconds)
4. User sees backup prompt with keys
5. User can download backup JSON file
6. Public key uploaded to blockchain
7. User can now upload/share files

### Uploading a File:
1. User selects file and keywords
2. File encrypted with AES-256
3. AES key encrypted with user's public key
4. Both stored (file on IPFS, key on blockchain)
5. Only user can decrypt (with their private key)

### Sharing a File:
1. Owner clicks "Grant Access"
2. Enters recipient's address
3. System retrieves owner's encrypted key
4. Owner decrypts key with private key
5. System retrieves recipient's public key from blockchain
6. Re-encrypts key with recipient's public key
7. Stores recipient's encrypted key on blockchain
8. Recipient can now download and decrypt

### Downloading a File:
1. User clicks "Download" on authorized file
2. System retrieves encrypted file from IPFS
3. System retrieves user's encrypted keys from blockchain
4. User's private key decrypts the file key
5. File key decrypts the file
6. Decrypted file downloads
7. **No keys stored with file - true security!**

---

## 🚨 Important Security Warnings

### For Users:
1. **Backup your private key!** Without it, your files are unrecoverable
2. **Never share your private key** with anyone
3. **Store backup securely** (password manager, encrypted drive)
4. **If you lose your private key**, your encrypted files are permanently lost
5. **Clearing browser data** will delete your private key (unless backed up)

### For Developers:
1. Private keys in localStorage is **demo-only** security
2. Production should use:
   - Hardware wallets (Ledger/Trezor)
   - Secure enclaves
   - Password-encrypted key storage
   - Multi-signature schemes
3. Consider key recovery mechanisms (social recovery, secret sharing)
4. Implement key rotation policies
5. Add key expiration and renewal

---

## 📊 Smart Contract Changes Summary

### New Structures:
```solidity
struct EncryptedFileKey {
    string encryptedKey;    // RSA-encrypted AES key
    string encryptedIV;     // RSA-encrypted IV
    bool exists;
}
```

### New Mappings:
```solidity
mapping(string => mapping(address => EncryptedFileKey)) public encryptedKeys;
mapping(address => string) public userPublicKeys;
```

### Updated Functions:
- `registerUser(address, uint8, string)` - now accepts public key
- `uploadFile(...)` - now accepts encryptedKey and encryptedIV
- `grantAccess(...)` - now accepts encryptedKey and encryptedIV

### New Functions:
- `updatePublicKey(string)` - update user's public key
- `getEncryptedKeys(string)` - retrieve user's encrypted keys for a file
- `getUserPublicKey(address)` - get any user's public key

---

## 🧪 Testing Checklist

### Phase 1: Key Generation
- [ ] Keys generated on first login
- [ ] Keys stored in localStorage
- [ ] Public key uploaded to blockchain
- [ ] Backup download works
- [ ] Keys persisted across page refresh

### Phase 2: File Upload
- [ ] File encrypted with AES
- [ ] AES key encrypted with RSA
- [ ] Encrypted keys stored on blockchain
- [ ] Can retrieve encrypted keys

### Phase 3: File Download (Owner)
- [ ] Owner can retrieve their encrypted keys
- [ ] Owner can decrypt keys with private key
- [ ] Owner can decrypt and download file

### Phase 4: Access Granting
- [ ] Can fetch recipient's public key
- [ ] Can decrypt file's AES key
- [ ] Can re-encrypt key for recipient
- [ ] Recipient's encrypted key stored on blockchain

### Phase 5: File Download (Recipient)
- [ ] Recipient can retrieve their encrypted keys
- [ ] Recipient can decrypt keys with their private key
- [ ] Recipient can decrypt and download file

### Phase 6: Security Testing
- [ ] User without access cannot retrieve keys
- [ ] User without private key cannot decrypt
- [ ] Revoked users cannot access new encrypted keys
- [ ] Keys are unique per user

---

## 🔄 Migration from Old System

If you had files uploaded with the old system:

1. **Old files cannot be decrypted** with new system
2. Need to **re-upload all files** with new encryption
3. **Clear old localStorage data**:
   ```javascript
   // Run in browser console:
   localStorage.clear();
   ```
4. **Restart Ganache** to get clean blockchain state
5. **Redeploy contracts**
6. **Re-upload test files** with new system

---

## 📚 Technical Details

### RSA Configuration:
- **Algorithm**: RSA-OAEP
- **Modulus Length**: 2048 bits
- **Hash**: SHA-256
- **Public Exponent**: 65537 (0x010001)

### AES Configuration:
- **Algorithm**: AES-CBC
- **Key Length**: 256 bits
- **IV Length**: 128 bits (16 bytes)

### Key Storage Format:
```json
{
  "address": "0x...",
  "publicKey": "Base64-encoded public key",
  "privateKey": "Base64-encoded private key",
  "timestamp": 1234567890
}
```

### Encrypted Key Storage (On-Chain):
```solidity
encryptedKeys["QmIPFSCID"]["0xUserAddress"] = {
    encryptedKey: "Base64...",
    encryptedIV: "Base64...",
    exists: true
}
```

---

## 🎓 Educational Value

This implementation demonstrates:
1. **Hybrid encryption** (asymmetric + symmetric)
2. **Public key infrastructure** (PKI) basics
3. **Secure key exchange** without shared secrets
4. **Blockchain as trust anchor** (storing public keys)
5. **Access control** at cryptographic level
6. **Real-world secure file sharing** architecture

---

## 🚀 Next Steps

1. **Complete remaining implementation** (Steps 1-6 above)
2. **Test thoroughly** with multiple users
3. **Add key backup reminders** (periodic prompts)
4. **Implement key recovery** (optional)
5. **Add key expiration** (security best practice)
6. **Deploy to testnet** (Sepolia/Goerli)
7. **Integrate real IPFS** (Infura/Pinata)

---

## 📖 Resources

- [Web Crypto API - RSA-OAEP](https://developer.mozilla.org/en-US/docs/Web/API/SubtleCrypto/encrypt)
- [Hybrid Encryption Explained](https://en.wikipedia.org/wiki/Hybrid_cryptosystem)
- [Public Key Infrastructure (PKI)](https://en.wikipedia.org/wiki/Public_key_infrastructure)
- [Best Practices for Key Management](https://cheatsheetseries.owasp.org/cheatsheets/Key_Management_Cheat_Sheet.html)

---

**Author**: SecureShare Development Team  
**Date**: 2024  
**Version**: 2.0 - RSA Implementation

---