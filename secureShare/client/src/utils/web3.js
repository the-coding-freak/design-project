/**
 * Web3 utility for SecureShare frontend
 * Handles blockchain interactions, MetaMask connection, and smart contract calls
 */

import Web3 from "web3";

let web3Instance = null;
let contractInstance = null;
let currentAccount = null;

/**
 * Initialize Web3 with MetaMask
 * @returns {Promise<Object>} Web3 instance and account
 */
export async function initWeb3() {
  try {
    // Check if MetaMask is installed
    if (typeof window.ethereum !== "undefined") {
      // Request account access
      const accounts = await window.ethereum.request({
        method: "eth_requestAccounts",
      });

      // Create Web3 instance
      web3Instance = new Web3(window.ethereum);
      currentAccount = accounts[0];

      // Listen for account changes
      window.ethereum.on("accountsChanged", handleAccountsChanged);

      // Listen for chain changes
      window.ethereum.on("chainChanged", handleChainChanged);

      console.log("Web3 initialized with account:", currentAccount);

      return {
        web3: web3Instance,
        account: currentAccount,
        isConnected: true,
      };
    } else {
      throw new Error(
        "MetaMask not detected. Please install MetaMask extension.",
      );
    }
  } catch (error) {
    console.error("Web3 initialization failed:", error);
    throw new Error(`Failed to initialize Web3: ${error.message}`);
  }
}

/**
 * Connect to MetaMask wallet
 * @returns {Promise<string>} Connected account address
 */
export async function connectWallet() {
  try {
    if (!window.ethereum) {
      throw new Error("MetaMask not installed");
    }

    const accounts = await window.ethereum.request({
      method: "eth_requestAccounts",
    });

    if (!web3Instance) {
      web3Instance = new Web3(window.ethereum);
    }

    currentAccount = accounts[0];
    console.log("Wallet connected:", currentAccount);

    return currentAccount;
  } catch (error) {
    console.error("Wallet connection failed:", error);
    throw new Error(`Failed to connect wallet: ${error.message}`);
  }
}

/**
 * Disconnect wallet
 */
export function disconnectWallet() {
  currentAccount = null;
  console.log("Wallet disconnected");
}

/**
 * Get current account
 * @returns {string|null} Current account address
 */
export function getCurrentAccount() {
  return currentAccount;
}

/**
 * Get Web3 instance
 * @returns {Web3|null} Web3 instance
 */
export function getWeb3() {
  return web3Instance;
}

/**
 * Load smart contract
 * @param {Object} contractABI - Contract ABI
 * @param {string} contractAddress - Contract address
 * @returns {Object} Contract instance
 */
export function loadContract(contractABI, contractAddress) {
  try {
    if (!web3Instance) {
      throw new Error("Web3 not initialized");
    }

    contractInstance = new web3Instance.eth.Contract(
      contractABI,
      contractAddress,
    );
    console.log("Contract loaded at:", contractAddress);

    return contractInstance;
  } catch (error) {
    console.error("Failed to load contract:", error);
    throw new Error(`Failed to load contract: ${error.message}`);
  }
}

/**
 * Get contract instance
 * @returns {Object|null} Contract instance
 */
export function getContract() {
  return contractInstance;
}

/**
 * Handle account changes
 * @param {Array} accounts - New accounts
 */
function handleAccountsChanged(accounts) {
  if (accounts.length === 0) {
    console.log("Please connect to MetaMask");
    currentAccount = null;
  } else if (accounts[0] !== currentAccount) {
    currentAccount = accounts[0];
    console.log("Account changed to:", currentAccount);
    // Reload the page to update the UI
    window.location.reload();
  }
}

/**
 * Handle chain changes
 * @param {string} chainId - New chain ID
 */
function handleChainChanged(chainId) {
  console.log("Network changed to:", chainId);
  // Reload the page to update the UI
  window.location.reload();
}

/**
 * Get current network ID
 * @returns {Promise<number>} Network ID
 */
export async function getNetworkId() {
  if (!web3Instance) {
    throw new Error("Web3 not initialized");
  }
  return await web3Instance.eth.net.getId();
}

/**
 * Get account balance
 * @param {string} address - Account address
 * @returns {Promise<string>} Balance in ETH
 */
export async function getBalance(address) {
  if (!web3Instance) {
    throw new Error("Web3 not initialized");
  }
  const balance = await web3Instance.eth.getBalance(address);
  return web3Instance.utils.fromWei(balance, "ether");
}

/**
 * Register user on blockchain
 * @param {string} userAddress - User address to register
 * @param {number} role - User role (1=Admin, 2=Uploader, 3=Viewer)
 * @returns {Promise<Object>} Transaction receipt
 */
export async function registerUser(userAddress, role) {
  try {
    if (!contractInstance || !currentAccount) {
      throw new Error("Contract not loaded or wallet not connected");
    }

    const gasEstimate = await contractInstance.methods
      .registerUser(userAddress, role)
      .estimateGas({ from: currentAccount });

    // Convert gas estimate to regular number to avoid BigInt arithmetic issues
    const gasLimit = parseInt(gasEstimate.toString()) * 1.2;

    const receipt = await contractInstance.methods
      .registerUser(userAddress, role)
      .send({
        from: currentAccount,
        gas: Math.floor(gasLimit),
      });

    console.log("User registered:", receipt);
    return receipt;
  } catch (error) {
    console.error("User registration failed:", error);
    throw new Error(`Failed to register user: ${error.message}`);
  }
}

/**
 * Upload file metadata to blockchain
 * @param {string} fileHash - SHA-256 hash of file
 * @param {string} fileName - File name
 * @param {string} keywordHash - Keyword hash
 * @param {string} ipfsCID - IPFS CID
 * @returns {Promise<Object>} Transaction receipt with gas used
 */
export async function uploadFile(fileHash, fileName, keywordHash, ipfsCID) {
  try {
    if (!contractInstance || !currentAccount) {
      throw new Error("Contract not loaded or wallet not connected");
    }

    // Convert all parameters to strings to avoid BigInt issues
    const fileHashStr = String(fileHash);
    const fileNameStr = String(fileName);
    const keywordHashStr = String(keywordHash);
    const ipfsCIDStr = String(ipfsCID);

    const gasEstimate = await contractInstance.methods
      .uploadFile(fileHashStr, fileNameStr, keywordHashStr, ipfsCIDStr)
      .estimateGas({ from: currentAccount });

    const gasPrice = await web3Instance.eth.getGasPrice();

    // Convert gas estimate to regular number
    const gasLimit = parseInt(gasEstimate.toString()) * 1.2;

    const receipt = await contractInstance.methods
      .uploadFile(fileHashStr, fileNameStr, keywordHashStr, ipfsCIDStr)
      .send({
        from: currentAccount,
        gas: Math.floor(gasLimit),
        gasPrice: gasPrice.toString(),
      });

    // Calculate gas cost safely to avoid BigInt issues
    let gasCost = "0";
    try {
      const gasUsedStr = receipt.gasUsed.toString();
      const gasPriceStr = gasPrice.toString();
      const gasUsedBN = web3Instance.utils.toBN(gasUsedStr);
      const gasPriceBN = web3Instance.utils.toBN(gasPriceStr);
      const totalCostBN = gasUsedBN.mul(gasPriceBN);
      gasCost = web3Instance.utils.fromWei(totalCostBN.toString(), "ether");
    } catch (err) {
      console.warn("Gas cost calculation error:", err);
      gasCost = "0";
    }

    console.log("File uploaded to blockchain:", receipt);
    console.log(
      "Gas used:",
      receipt.gasUsed.toString(),
      "Gas cost:",
      gasCost,
      "ETH",
    );

    return {
      transactionHash: receipt.transactionHash,
      blockNumber: receipt.blockNumber,
      gasUsed: receipt.gasUsed.toString(),
      gasCost: gasCost,
      from: receipt.from,
      to: receipt.to,
    };
  } catch (error) {
    console.error("File upload failed:", error);
    throw new Error(`Failed to upload file: ${error.message}`);
  }
}

/**
 * Grant access to a file
 * @param {string} userAddress - User address to grant access
 * @param {string} ipfsCID - IPFS CID
 * @returns {Promise<Object>} Transaction receipt
 */
export async function grantAccess(userAddress, ipfsCID) {
  try {
    if (!contractInstance || !currentAccount) {
      throw new Error("Contract not loaded or wallet not connected");
    }

    // Convert parameters to strings to avoid BigInt issues
    const userAddressStr = String(userAddress);
    const ipfsCIDStr = String(ipfsCID);

    const gasEstimate = await contractInstance.methods
      .grantAccess(userAddressStr, ipfsCIDStr)
      .estimateGas({ from: currentAccount });

    // Convert gas estimate to regular number to avoid BigInt arithmetic issues
    const gasLimit = parseInt(gasEstimate.toString()) * 1.2;

    const receipt = await contractInstance.methods
      .grantAccess(userAddressStr, ipfsCIDStr)
      .send({
        from: currentAccount,
        gas: Math.floor(gasLimit),
      });

    console.log("Access granted:", receipt);
    return receipt;
  } catch (error) {
    console.error("Grant access failed:", error);
    throw new Error(`Failed to grant access: ${error.message}`);
  }
}

/**
 * Revoke access from a file
 * @param {string} userAddress - User address to revoke access
 * @param {string} ipfsCID - IPFS CID
 * @returns {Promise<Object>} Transaction receipt
 */
export async function revokeAccess(userAddress, ipfsCID) {
  try {
    if (!contractInstance || !currentAccount) {
      throw new Error("Contract not loaded or wallet not connected");
    }

    // Convert parameters to strings to avoid BigInt issues
    const userAddressStr = String(userAddress);
    const ipfsCIDStr = String(ipfsCID);

    const gasEstimate = await contractInstance.methods
      .revokeAccess(userAddressStr, ipfsCIDStr)
      .estimateGas({ from: currentAccount });

    // Convert gas estimate to regular number to avoid BigInt arithmetic issues
    const gasLimit = parseInt(gasEstimate.toString()) * 1.2;

    const receipt = await contractInstance.methods
      .revokeAccess(userAddressStr, ipfsCIDStr)
      .send({
        from: currentAccount,
        gas: Math.floor(gasLimit),
      });

    console.log("Access revoked:", receipt);
    return receipt;
  } catch (error) {
    console.error("Revoke access failed:", error);
    throw new Error(`Failed to revoke access: ${error.message}`);
  }
}

/**
 * Search for files using keyword hash
 * @param {string} keywordHash - SHA-256 hash of keyword
 * @returns {Promise<Array>} Array of IPFS CIDs
 */
export async function searchFile(keywordHash) {
  try {
    if (!contractInstance || !currentAccount) {
      throw new Error("Contract not loaded or wallet not connected");
    }

    // Convert keywordHash to string to avoid BigInt issues
    const keywordHashStr = String(keywordHash);

    const gasEstimate = await contractInstance.methods
      .searchFile(keywordHashStr)
      .estimateGas({ from: currentAccount });

    // Convert gas estimate to regular number to avoid BigInt arithmetic issues
    const gasLimit = parseInt(gasEstimate.toString()) * 1.2;

    const result = await contractInstance.methods
      .searchFile(keywordHashStr)
      .send({
        from: currentAccount,
        gas: Math.floor(gasLimit),
      });

    console.log("Search completed:", result);
    return result;
  } catch (error) {
    console.error("Search failed:", error);
    throw new Error(`Failed to search files: ${error.message}`);
  }
}

/**
 * Get user's uploaded files
 * @returns {Promise<Array>} Array of IPFS CIDs
 */
export async function getMyFiles() {
  try {
    if (!contractInstance || !currentAccount) {
      throw new Error("Contract not loaded or wallet not connected");
    }

    const files = await contractInstance.methods
      .getMyFiles()
      .call({ from: currentAccount });

    console.log("My files:", files);
    return files;
  } catch (error) {
    console.error("Failed to get files:", error);
    throw new Error(`Failed to get files: ${error.message}`);
  }
}

/**
 * Get files shared with user
 * @returns {Promise<Array>} Array of IPFS CIDs
 */
export async function getSharedFiles() {
  try {
    if (!contractInstance || !currentAccount) {
      throw new Error("Contract not loaded or wallet not connected");
    }

    const files = await contractInstance.methods
      .getSharedFiles()
      .call({ from: currentAccount });

    console.log("Shared files:", files);
    return files;
  } catch (error) {
    console.error("Failed to get shared files:", error);
    throw new Error(`Failed to get shared files: ${error.message}`);
  }
}

/**
 * Get file metadata
 * @param {string} ipfsCID - IPFS CID
 * @returns {Promise<Object>} File metadata
 */
export async function getFileMetadata(ipfsCID) {
  try {
    if (!contractInstance || !currentAccount) {
      throw new Error("Contract not loaded or wallet not connected");
    }

    const metadata = await contractInstance.methods
      .getFileMetadata(ipfsCID)
      .call({ from: currentAccount });

    console.log("File metadata:", metadata);
    return metadata;
  } catch (error) {
    console.error("Failed to get file metadata:", error);
    throw new Error(`Failed to get file metadata: ${error.message}`);
  }
}

/**
 * Check if user has access to file
 * @param {string} userAddress - User address
 * @param {string} ipfsCID - IPFS CID
 * @returns {Promise<boolean>} Access status
 */
export async function hasAccess(userAddress, ipfsCID) {
  try {
    if (!contractInstance) {
      throw new Error("Contract not loaded");
    }

    const access = await contractInstance.methods
      .hasAccess(userAddress, ipfsCID)
      .call();

    return access;
  } catch (error) {
    console.error("Failed to check access:", error);
    throw new Error(`Failed to check access: ${error.message}`);
  }
}

/**
 * Get user role
 * @returns {Promise<number>} User role (0=None, 1=Admin, 2=Uploader, 3=Viewer)
 */
export async function getMyRole() {
  try {
    if (!contractInstance || !currentAccount) {
      throw new Error("Contract not loaded or wallet not connected");
    }

    const role = await contractInstance.methods
      .getMyRole()
      .call({ from: currentAccount });

    console.log("My role:", role);
    return parseInt(role);
  } catch (error) {
    console.error("Failed to get role:", error);
    return 0; // Return None if not registered
  }
}

/**
 * Get user info
 * @param {string} userAddress - User address
 * @returns {Promise<Object>} User information
 */
export async function getUserInfo(userAddress) {
  try {
    if (!contractInstance) {
      throw new Error("Contract not loaded");
    }

    const userInfo = await contractInstance.methods
      .getUserInfo(userAddress)
      .call();

    return userInfo;
  } catch (error) {
    console.error("Failed to get user info:", error);
    throw new Error(`Failed to get user info: ${error.message}`);
  }
}

/**
 * Get system statistics
 * @returns {Promise<Object>} System statistics (fileCount, userCount)
 */
export async function getStatistics() {
  try {
    if (!contractInstance) {
      throw new Error("Contract not loaded");
    }

    const stats = await contractInstance.methods.getStatistics().call();

    return {
      fileCount: parseInt(stats[0]),
      userCount: parseInt(stats[1]),
    };
  } catch (error) {
    console.error("Failed to get statistics:", error);
    throw new Error(`Failed to get statistics: ${error.message}`);
  }
}

/**
 * Change user role (Admin only)
 * @param {string} userAddress - User address
 * @param {number} newRole - New role
 * @returns {Promise<Object>} Transaction receipt
 */
export async function changeUserRole(userAddress, newRole) {
  try {
    if (!contractInstance || !currentAccount) {
      throw new Error("Contract not loaded or wallet not connected");
    }

    const gasEstimate = await contractInstance.methods
      .changeUserRole(userAddress, newRole)
      .estimateGas({ from: currentAccount });

    const receipt = await contractInstance.methods
      .changeUserRole(userAddress, newRole)
      .send({
        from: currentAccount,
        gas: Math.floor(gasEstimate * 1.2),
      });

    console.log("User role changed:", receipt);
    return receipt;
  } catch (error) {
    console.error("Change role failed:", error);
    throw new Error(`Failed to change user role: ${error.message}`);
  }
}

/**
 * Listen to contract events
 * @param {string} eventName - Event name
 * @param {Function} callback - Callback function
 * @returns {Object} Event subscription
 */
export function subscribeToEvent(eventName, callback) {
  try {
    if (!contractInstance) {
      throw new Error("Contract not loaded");
    }

    const subscription = contractInstance.events[eventName]()
      .on("data", (event) => {
        console.log(`Event ${eventName}:`, event);
        callback(event);
      })
      .on("error", (error) => {
        console.error(`Event ${eventName} error:`, error);
      });

    return subscription;
  } catch (error) {
    console.error("Failed to subscribe to event:", error);
    throw new Error(`Failed to subscribe to event: ${error.message}`);
  }
}

/**
 * Get past events
 * @param {string} eventName - Event name
 * @param {Object} options - Filter options
 * @returns {Promise<Array>} Array of events
 */
export async function getPastEvents(eventName, options = {}) {
  try {
    if (!contractInstance) {
      throw new Error("Contract not loaded");
    }

    const events = await contractInstance.getPastEvents(eventName, {
      fromBlock: options.fromBlock || 0,
      toBlock: options.toBlock || "latest",
      filter: options.filter || {},
    });

    console.log(`Past events for ${eventName}:`, events);
    return events;
  } catch (error) {
    console.error("Failed to get past events:", error);
    throw new Error(`Failed to get past events: ${error.message}`);
  }
}

/**
 * Format address for display (0x1234...5678)
 * @param {string} address - Full address
 * @returns {string} Formatted address
 */
export function formatAddress(address) {
  if (!address) return "";
  return `${address.substring(0, 6)}...${address.substring(address.length - 4)}`;
}

/**
 * Check if address is valid
 * @param {string} address - Address to check
 * @returns {boolean} True if valid
 */
export function isValidAddress(address) {
  if (!web3Instance) return false;
  return web3Instance.utils.isAddress(address);
}

/**
 * Convert Wei to Ether
 * @param {string} wei - Wei amount
 * @returns {string} Ether amount
 */
export function weiToEther(wei) {
  if (!web3Instance) return "0";
  return web3Instance.utils.fromWei(wei, "ether");
}

/**
 * Convert Ether to Wei
 * @param {string} ether - Ether amount
 * @returns {string} Wei amount
 */
export function etherToWei(ether) {
  if (!web3Instance) return "0";
  return web3Instance.utils.toWei(ether, "ether");
}

/**
 * Register user with public key
 * @param {string} userAddress - User's Ethereum address
 * @param {number} role - Role (1=Admin, 2=Uploader, 3=Viewer)
 * @param {string} publicKey - RSA public key (Base64)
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
  encryptedIV,
) {
  try {
    if (!contractInstance || !currentAccount) {
      throw new Error("Contract not loaded or wallet not connected");
    }

    const gasEstimate = await contractInstance.methods
      .uploadFile(
        fileHash,
        fileName,
        keywordHash,
        ipfsCID,
        encryptedKey,
        encryptedIV,
      )
      .estimateGas({ from: currentAccount });

    const gasPrice = await web3Instance.eth.getGasPrice();
    const gasLimit = parseInt(gasEstimate.toString()) * 1.2;

    const receipt = await contractInstance.methods
      .uploadFile(
        fileHash,
        fileName,
        keywordHash,
        ipfsCID,
        encryptedKey,
        encryptedIV,
      )
      .send({
        from: currentAccount,
        gas: Math.floor(gasLimit),
        gasPrice: gasPrice.toString(),
      });

    // Calculate gas cost safely
    let gasCost = "0";
    try {
      const gasUsedStr = receipt.gasUsed.toString();
      const gasPriceStr = gasPrice.toString();
      const gasUsedBN = web3Instance.utils.toBN(gasUsedStr);
      const gasPriceBN = web3Instance.utils.toBN(gasPriceStr);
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
  encryptedIV,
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
    console.error("Grant access failed:", error);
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
    console.error("Update public key failed:", error);
    throw new Error(`Failed to update public key: ${error.message}`);
  }
}

export default {
  initWeb3,
  connectWallet,
  disconnectWallet,
  getCurrentAccount,
  getWeb3,
  loadContract,
  getContract,
  getNetworkId,
  getBalance,
  registerUser,
  registerUserWithKey,
  uploadFile,
  uploadFileWithKeys,
  grantAccess,
  grantAccessWithKeys,
  revokeAccess,
  searchFile,
  getMyFiles,
  getSharedFiles,
  getFileMetadata,
  hasAccess,
  getMyRole,
  getUserInfo,
  getStatistics,
  changeUserRole,
  getEncryptedKeys,
  getUserPublicKey,
  updatePublicKey,
  subscribeToEvent,
  getPastEvents,
  formatAddress,
  isValidAddress,
  weiToEther,
  etherToWei,
};
