# SecureShare - Decentralized Secure File Sharing Platform

A blockchain-based file-sharing system that ensures data security, privacy, and transparent access control using Ethereum, IPFS, and AES-256 encryption.

## 🎯 Main Objective

Build a decentralized file-sharing platform with:
- **Blockchain**: Ethereum smart contracts for access control and metadata storage
- **IPFS**: Decentralized file storage with content addressing
- **Encryption**: AES-256-CBC encryption for secure file storage
- **Searchable Encryption**: SHA-256 keyword hashing for privacy-preserving search
- **RBAC**: Role-Based Access Control via smart contracts

## 🏗️ System Architecture

### Technology Stack

- **Smart Contracts**: Solidity 0.8.19 on Ethereum
- **Development**: Truffle Suite + Ganache for local blockchain
- **Frontend**: React.js 18 with Web3.js
- **Storage**: IPFS (InterPlanetary File System)
- **Encryption**: 
  - AES-256-CBC for file encryption
  - SHA-256 for keyword hashing and file integrity
- **Authentication**: MetaMask wallet connection

### User Roles

1. **Administrator** (Role 1)
   - Register new users
   - Manage permissions
   - Change user roles
   - View all files
   - Grant/revoke access to any file

2. **Uploader** (Role 2)
   - Upload encrypted files
   - Grant/revoke access to own files
   - Search and view accessible files

3. **Viewer** (Role 3)
   - Search for files
   - Download and decrypt authorized files
   - View shared files

## 📋 Prerequisites

- **Node.js** >= 14.0.0
- **npm** >= 6.0.0
- **Truffle** 5.x
- **Ganache** (GUI or CLI)
- **MetaMask** browser extension
- **IPFS** daemon (optional for production)

## 🚀 Installation & Setup

### 1. Clone the Repository

```bash
git clone <repository-url>
cd SecureShare
```

### 2. Install Dependencies

Install all dependencies for the project:

```bash
npm run install-all
```

Or install manually:

```bash
# Root project dependencies
npm install

# Frontend dependencies
cd client
npm install

# Backend dependencies
cd ../backend
npm install
cd ..
```

### 3. Start Ganache

**Option A: Ganache GUI**
- Download and install Ganache from https://trufflesuite.com/ganache/
- Create a new workspace
- Set RPC Server to `http://127.0.0.1:7545`
- Set Network ID to `5777`

**Option B: Ganache CLI**
```bash
npm run ganache
```

### 4. Compile Smart Contracts

```bash
npm run compile
```

This will compile the Solidity contracts and generate ABI files in `client/src/contracts/`.

### 5. Deploy Contracts to Ganache

```bash
npm run migrate
```

**Important**: Note the deployed contract address from the console output.

### 6. Configure MetaMask

1. Install MetaMask browser extension
2. Click "Add Network" and configure:
   - **Network Name**: Ganache Local
   - **RPC URL**: http://127.0.0.1:7545
   - **Chain ID**: 1337
   - **Currency Symbol**: ETH
3. Import an account from Ganache:
   - Copy a private key from Ganache
   - In MetaMask: Account Menu → Import Account
   - Paste the private key

### 7. Start the React Frontend

```bash
npm run client
```

The application will open at `http://localhost:3000`

### 8. (Optional) Start IPFS Daemon

For production IPFS integration:

```bash
# Install IPFS
# See: https://docs.ipfs.io/install/

# Initialize IPFS
ipfs init

# Start the daemon
ipfs daemon
```

**Note**: The demo uses mock IPFS for simplicity. For production, integrate with a real IPFS node.

## 🔐 Workflow Example

### Initial Setup

1. **Deploy Contract**: The deployer becomes the first Administrator
2. **Connect MetaMask**: Connect your wallet to the application
3. **Register Users**: Admin registers other users with appropriate roles

### File Upload Process

1. User selects a file to upload
2. System generates SHA-256 hash of file content
3. File is encrypted locally using AES-256-CBC
4. Encryption key and IV are generated
5. Keywords are hashed using SHA-256
6. Encrypted file is uploaded to IPFS
7. IPFS returns a Content Identifier (CID)
8. Metadata is stored on blockchain:
   - File hash
   - Keyword hash
   - IPFS CID
   - Uploader address
   - Timestamp

### File Search Process

1. User enters search keyword
2. Keyword is hashed using SHA-256 (trapdoor)
3. Smart contract matches hash against stored keyword hashes
4. Returns list of matching file CIDs
5. User can download files they have access to

### File Access Control

1. File owner or admin grants access to a user
2. Transaction is recorded on blockchain
3. Authorized user can retrieve IPFS CID
4. User downloads encrypted file from IPFS
5. User decrypts file using stored encryption key and IV

## 📁 Project Structure

```
SecureShare/
├── contracts/              # Solidity smart contracts
│   ├── SecureShare.sol    # Main contract
│   └── Migrations.sol     # Truffle migrations
├── migrations/            # Deployment scripts
│   ├── 1_initial_migration.js
│   └── 2_deploy_contracts.js
├── test/                  # Smart contract tests
├── client/                # React frontend
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/    # React components
│   │   │   ├── Header.js
│   │   │   ├── Dashboard.js
│   │   │   ├── FileUpload.js
│   │   │   ├── FileList.js
│   │   │   ├── FileSearch.js
│   │   │   └── AdminPanel.js
│   │   ├── utils/         # Utility functions
│   │   │   ├── web3.js    # Web3 interactions
│   │   │   └── encryption.js  # Encryption functions
│   │   ├── App.js
│   │   └── index.js
│   └── package.json
├── backend/               # Backend utilities
│   ├── encryption.js     # AES-256 encryption (Node.js)
│   ├── ipfs.js          # IPFS client
│   └── package.json
├── truffle-config.js     # Truffle configuration
└── package.json          # Root dependencies
```

## 🔧 Smart Contract Functions

### User Management

```solidity
// Register a new user
registerUser(address userAddress, uint8 role)

// Change user role
changeUserRole(address userAddress, uint8 newRole)

// Get user info
getUserInfo(address userAddress)

// Get current user's role
getMyRole()
```

### File Operations

```solidity
// Upload file metadata
uploadFile(string fileHash, string fileName, string keywordHash, string ipfsCID)

// Grant file access
grantAccess(address userAddress, string ipfsCID)

// Revoke file access
revokeAccess(address userAddress, string ipfsCID)

// Search files by keyword hash
searchFile(string keywordHash)

// Get user's uploaded files
getMyFiles()

// Get files shared with user
getSharedFiles()

// Get file metadata
getFileMetadata(string ipfsCID)

// Check if user has access
hasAccess(address userAddress, string ipfsCID)
```

### System Statistics

```solidity
// Get system statistics
getStatistics() returns (uint256 fileCount, uint256 userCount)
```

## 🔒 Security Features

### Encryption
- **AES-256-CBC**: Industry-standard encryption for files
- **Random IV**: Unique initialization vector for each file
- **Secure Key Generation**: Cryptographically secure random key generation

### Hashing
- **SHA-256**: File integrity verification
- **Keyword Hashing**: Privacy-preserving searchable encryption
- **Trapdoor Function**: One-way hash for secure search

### Access Control
- **Smart Contract RBAC**: Role-based permissions enforced on-chain
- **MetaMask Authentication**: Wallet-based user authentication
- **Transaction Signing**: All actions require wallet signature

### Privacy
- **Client-side Encryption**: Files encrypted before leaving browser
- **Encrypted Storage**: Only encrypted data stored on IPFS
- **Metadata Protection**: Only hashes stored on blockchain

## 📊 Performance Metrics

The system displays:
- **Encryption Time**: Time to encrypt file with AES-256
- **Upload Time**: Time to upload to IPFS
- **Gas Consumption**: Gas used for blockchain transactions
- **Gas Cost**: Transaction cost in ETH
- **Total Time**: End-to-end operation time

## 🧪 Testing

### Run Smart Contract Tests

```bash
npm run test
```

### Test with Sample Files

1. Create test files (10-20 files of various sizes)
2. Upload through the interface
3. Test search functionality
4. Test access control
5. Measure performance metrics

## 🎨 User Interface Features

### Dashboard
- System statistics (total files, users)
- Recent activity feed
- User account information
- Feature overview

### File Upload
- Drag-and-drop file selection
- Keyword input for searchable encryption
- Real-time progress indicator
- Detailed upload results
- Encryption key display (save securely!)

### File Management
- View uploaded files
- View shared files
- Grant/revoke access
- Download and decrypt

### File Search
- Keyword-based search
- Searchable encryption (SHA-256 trapdoor)
- Search result display
- Access control verification

### Admin Panel (Admin Only)
- Register new users
- Change user roles
- View all registered users
- System statistics
- User management

## 🚨 Important Notes

### Security Warnings

1. **Save Encryption Keys**: The encryption key and IV are displayed only once. Save them securely!
2. **Private Keys**: Never share your MetaMask private keys
3. **Local Development**: This is configured for local development only
4. **Production Deployment**: Additional security measures needed for production

### Limitations

1. **Demo IPFS**: Uses mock IPFS for demonstration
2. **Key Management**: Users must manually manage encryption keys
3. **Gas Costs**: All transactions require ETH for gas fees
4. **Network**: Currently configured for local Ganache network

## 🔄 Workflow Diagram

```
┌─────────────┐
│   User      │
└──────┬──────┘
       │
       ↓
┌─────────────────────────────────────┐
│  1. Select File & Enter Keywords   │
└──────┬──────────────────────────────┘
       │
       ↓
┌─────────────────────────────────────┐
│  2. Generate File Hash (SHA-256)   │
└──────┬──────────────────────────────┘
       │
       ↓
┌─────────────────────────────────────┐
│  3. Encrypt File (AES-256-CBC)     │
│     - Generate Key & IV            │
└──────┬──────────────────────────────┘
       │
       ↓
┌─────────────────────────────────────┐
│  4. Hash Keywords (SHA-256)        │
└──────┬──────────────────────────────┘
       │
       ↓
┌─────────────────────────────────────┐
│  5. Upload Encrypted File to IPFS  │
│     - Receive CID                   │
└──────┬──────────────────────────────┘
       │
       ↓
┌─────────────────────────────────────┐
│  6. Store Metadata on Blockchain   │
│     - File Hash                     │
│     - Keyword Hash                  │
│     - IPFS CID                      │
│     - Uploader Address              │
│     - Timestamp                     │
└──────┬──────────────────────────────┘
       │
       ↓
┌─────────────────────────────────────┐
│  7. Grant Access (Optional)        │
│     - Specify User Address          │
└─────────────────────────────────────┘
```

## 📚 API Reference

### Frontend Encryption Utils

```javascript
// Generate encryption key
generateKey()

// Encrypt file
encryptFile(file, keyHex)

// Decrypt file
decryptFile(encryptedBuffer, keyHex, ivHex)

// Generate file hash
generateFileHash(file)

// Generate keyword hash
generateKeywordHash(keyword)
```

### Web3 Utils

```javascript
// Initialize Web3
initWeb3()

// Connect wallet
connectWallet()

// Upload file metadata
uploadFile(fileHash, fileName, keywordHash, ipfsCID)

// Search files
searchFile(keywordHash)

// Get user files
getMyFiles()
getSharedFiles()
```

## 🐛 Troubleshooting

### MetaMask Not Connecting
- Ensure MetaMask is installed
- Check that you're on the correct network (Ganache)
- Refresh the page and try again

### Contract Not Deployed
- Run `npm run migrate` to deploy contracts
- Check Ganache is running on port 7545
- Verify contract compilation succeeded

### Transaction Failures
- Ensure sufficient ETH in account
- Check gas limit settings
- Verify user has correct role permissions

### IPFS Upload Errors
- For demo: Should work with mock IPFS
- For production: Ensure IPFS daemon is running
- Check IPFS configuration in backend/ipfs.js

## 🤝 Contributing

This is an educational project demonstrating blockchain-based file sharing. Contributions are welcome!

## 📄 License

MIT License - See LICENSE file for details

## 🔗 References

- **Ethereum**: https://ethereum.org/
- **Truffle Suite**: https://trufflesuite.com/
- **IPFS**: https://ipfs.io/
- **Web3.js**: https://web3js.readthedocs.io/
- **MetaMask**: https://metamask.io/
- **AES Encryption**: https://en.wikipedia.org/wiki/Advanced_Encryption_Standard
- **Research Paper**: "Enhancing Blended Learning Evaluation Through a Blockchain and Searchable Encryption Approach" (2025)

## 📞 Support

For issues and questions:
1. Check the Troubleshooting section
2. Review the code comments
3. Check browser console for errors
4. Verify all dependencies are installed

## 🎓 Educational Purpose

This project is designed for educational purposes to demonstrate:
- Blockchain application development
- Smart contract programming
- Decentralized storage (IPFS)
- Cryptographic encryption
- Full-stack Web3 development
- Role-based access control
- Searchable encryption techniques

## ⚡ Quick Start Commands

```bash
# Install everything
npm run install-all

# Start Ganache
npm run ganache

# Compile contracts
npm run compile

# Deploy contracts
npm run migrate

# Start frontend
npm run client
```

## 🎯 Next Steps

1. **Production Deployment**:
   - Deploy to Ethereum testnet (Sepolia, Goerli)
   - Integrate with Infura or Alchemy
   - Use production IPFS (Pinata, Infura IPFS)

2. **Enhanced Features**:
   - File versioning
   - Batch uploads
   - Enhanced search with multiple keywords
   - File expiration
   - Access analytics

3. **Security Improvements**:
   - Key management system
   - Multi-signature access control
   - Audit logging
   - Rate limiting

4. **User Experience**:
   - File previews
   - Progress notifications
   - Mobile responsive design
   - Internationalization

---

**Built with ❤️ using Blockchain, IPFS, and Modern Web Technologies**