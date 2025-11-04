/**
 * RSA Key Management Utility for SecureShare
 * Implements public/private key cryptography for secure file key exchange
 * Uses Web Crypto API for RSA-OAEP encryption
 */

const KEY_STORAGE_PREFIX = "secureshare_userkeys_";
const PUBLIC_KEYS_STORAGE = "secureshare_public_keys";

// RSA key parameters
const RSA_CONFIG = {
  name: "RSA-OAEP",
  modulusLength: 2048,
  publicExponent: new Uint8Array([1, 0, 1]),
  hash: "SHA-256",
};

/**
 * Convert ArrayBuffer to Base64
 * @param {ArrayBuffer} buffer
 * @returns {string}
 */
function arrayBufferToBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

/**
 * Convert Base64 to ArrayBuffer
 * @param {string} base64
 * @returns {ArrayBuffer}
 */
function base64ToArrayBuffer(base64) {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

/**
 * Convert hex string to ArrayBuffer
 * @param {string} hex
 * @returns {ArrayBuffer}
 */
function hexToArrayBuffer(hex) {
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < hex.length; i += 2) {
    bytes[i / 2] = parseInt(hex.substr(i, 2), 16);
  }
  return bytes.buffer;
}

/**
 * Convert ArrayBuffer to hex string
 * @param {ArrayBuffer} buffer
 * @returns {string}
 */
function arrayBufferToHex(buffer) {
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/**
 * Generate RSA key pair for a user
 * @returns {Promise<Object>} Object with publicKey and privateKey
 */
export async function generateKeyPair() {
  try {
    // Check if crypto API is available
    if (!window.crypto || !window.crypto.subtle) {
      throw new Error(
        "Web Crypto API is not available. Please use HTTPS or localhost.",
      );
    }

    // Check if generateKey exists
    if (typeof window.crypto.subtle.generateKey !== "function") {
      throw new Error(
        "crypto.subtle.generateKey is not available in this browser.",
      );
    }

    const keyPair = await window.crypto.subtle.generateKey(
      RSA_CONFIG,
      true, // extractable
      ["encrypt", "decrypt"],
    );

    // Export keys to store them
    const publicKeyBuffer = await window.crypto.subtle.exportKey(
      "spki",
      keyPair.publicKey,
    );
    const privateKeyBuffer = await window.crypto.subtle.exportKey(
      "pkcs8",
      keyPair.privateKey,
    );

    const publicKeyBase64 = arrayBufferToBase64(publicKeyBuffer);
    const privateKeyBase64 = arrayBufferToBase64(privateKeyBuffer);

    return {
      publicKey: publicKeyBase64,
      privateKey: privateKeyBase64,
      cryptoPublicKey: keyPair.publicKey,
      cryptoPrivateKey: keyPair.privateKey,
    };
  } catch (error) {
    console.error("Failed to generate key pair:", error);

    // Provide more specific error messages
    if (error.message.includes("crypto.subtle")) {
      throw new Error(
        "Web Crypto API is not available. This app must be accessed via HTTPS or localhost (127.0.0.1:3000 instead of 192.168.244.1:3000)",
      );
    }

    throw new Error(`Key generation failed: ${error.message}`);
  }
}

/**
 * Import public key from Base64
 * @param {string} publicKeyBase64
 * @returns {Promise<CryptoKey>}
 */
export async function importPublicKey(publicKeyBase64) {
  try {
    const keyBuffer = base64ToArrayBuffer(publicKeyBase64);
    const cryptoKey = await window.crypto.subtle.importKey(
      "spki",
      keyBuffer,
      RSA_CONFIG,
      true,
      ["encrypt"],
    );
    return cryptoKey;
  } catch (error) {
    console.error("Failed to import public key:", error);
    throw new Error(`Public key import failed: ${error.message}`);
  }
}

/**
 * Import private key from Base64
 * @param {string} privateKeyBase64
 * @returns {Promise<CryptoKey>}
 */
export async function importPrivateKey(privateKeyBase64) {
  try {
    const keyBuffer = base64ToArrayBuffer(privateKeyBase64);
    const cryptoKey = await window.crypto.subtle.importKey(
      "pkcs8",
      keyBuffer,
      RSA_CONFIG,
      true,
      ["decrypt"],
    );
    return cryptoKey;
  } catch (error) {
    console.error("Failed to import private key:", error);
    throw new Error(`Private key import failed: ${error.message}`);
  }
}

/**
 * Encrypt data with RSA public key
 * @param {string} data - Hex-encoded data (like AES key)
 * @param {string|CryptoKey} publicKey - Base64 public key or CryptoKey
 * @returns {Promise<string>} Base64-encoded encrypted data
 */
export async function encryptWithPublicKey(data, publicKey) {
  try {
    // Import key if it's a string
    const cryptoKey =
      typeof publicKey === "string"
        ? await importPublicKey(publicKey)
        : publicKey;

    // Convert hex data to ArrayBuffer
    const dataBuffer = hexToArrayBuffer(data);

    // Encrypt with RSA
    const encryptedBuffer = await window.crypto.subtle.encrypt(
      { name: "RSA-OAEP" },
      cryptoKey,
      dataBuffer,
    );

    // Return as Base64
    return arrayBufferToBase64(encryptedBuffer);
  } catch (error) {
    console.error("RSA encryption failed:", error);
    throw new Error(`RSA encryption failed: ${error.message}`);
  }
}

/**
 * Decrypt data with RSA private key
 * @param {string} encryptedDataBase64 - Base64-encoded encrypted data
 * @param {string|CryptoKey} privateKey - Base64 private key or CryptoKey
 * @returns {Promise<string>} Hex-encoded decrypted data
 */
export async function decryptWithPrivateKey(encryptedDataBase64, privateKey) {
  try {
    // Import key if it's a string
    const cryptoKey =
      typeof privateKey === "string"
        ? await importPrivateKey(privateKey)
        : privateKey;

    // Convert Base64 to ArrayBuffer
    const encryptedBuffer = base64ToArrayBuffer(encryptedDataBase64);

    // Decrypt with RSA
    const decryptedBuffer = await window.crypto.subtle.decrypt(
      { name: "RSA-OAEP" },
      cryptoKey,
      encryptedBuffer,
    );

    // Return as hex
    return arrayBufferToHex(decryptedBuffer);
  } catch (error) {
    console.error("RSA decryption failed:", error);
    throw new Error(`RSA decryption failed: ${error.message}`);
  }
}

/**
 * Store user's key pair in localStorage
 * @param {string} userAddress - Ethereum address
 * @param {string} publicKey - Base64 public key
 * @param {string} privateKey - Base64 private key
 */
export function storeUserKeys(userAddress, publicKey, privateKey) {
  try {
    const storageKey = KEY_STORAGE_PREFIX + userAddress.toLowerCase();
    const keyData = {
      publicKey,
      privateKey,
      address: userAddress,
      timestamp: Date.now(),
    };
    localStorage.setItem(storageKey, JSON.stringify(keyData));
    console.log(`Keys stored for user: ${userAddress}`);
    return true;
  } catch (error) {
    console.error("Failed to store keys:", error);
    return false;
  }
}

/**
 * Retrieve user's key pair from localStorage
 * @param {string} userAddress - Ethereum address
 * @returns {Object|null} Key data or null
 */
export function retrieveUserKeys(userAddress) {
  try {
    const storageKey = KEY_STORAGE_PREFIX + userAddress.toLowerCase();
    const data = localStorage.getItem(storageKey);
    if (!data) {
      return null;
    }
    return JSON.parse(data);
  } catch (error) {
    console.error("Failed to retrieve keys:", error);
    return null;
  }
}

/**
 * Check if user has generated keys
 * @param {string} userAddress - Ethereum address
 * @returns {boolean}
 */
export function hasUserKeys(userAddress) {
  const keys = retrieveUserKeys(userAddress);
  return keys !== null;
}

/**
 * Delete user's keys from localStorage
 * @param {string} userAddress - Ethereum address
 */
export function deleteUserKeys(userAddress) {
  try {
    const storageKey = KEY_STORAGE_PREFIX + userAddress.toLowerCase();
    localStorage.removeItem(storageKey);
    console.log(`Keys deleted for user: ${userAddress}`);
    return true;
  } catch (error) {
    console.error("Failed to delete keys:", error);
    return false;
  }
}

/**
 * Store public key for a user (shared registry)
 * This allows users to look up other users' public keys
 * @param {string} userAddress - Ethereum address
 * @param {string} publicKey - Base64 public key
 */
export function storePublicKey(userAddress, publicKey) {
  try {
    let publicKeys = {};
    const data = localStorage.getItem(PUBLIC_KEYS_STORAGE);
    if (data) {
      publicKeys = JSON.parse(data);
    }
    publicKeys[userAddress.toLowerCase()] = {
      publicKey,
      timestamp: Date.now(),
    };
    localStorage.setItem(PUBLIC_KEYS_STORAGE, JSON.stringify(publicKeys));
    console.log(`Public key stored for: ${userAddress}`);
    return true;
  } catch (error) {
    console.error("Failed to store public key:", error);
    return false;
  }
}

/**
 * Retrieve public key for a user
 * @param {string} userAddress - Ethereum address
 * @returns {string|null} Base64 public key or null
 */
export function retrievePublicKey(userAddress) {
  try {
    const data = localStorage.getItem(PUBLIC_KEYS_STORAGE);
    if (!data) {
      return null;
    }
    const publicKeys = JSON.parse(data);
    const keyData = publicKeys[userAddress.toLowerCase()];
    return keyData ? keyData.publicKey : null;
  } catch (error) {
    console.error("Failed to retrieve public key:", error);
    return null;
  }
}

/**
 * Get all stored public keys
 * @returns {Object} Map of address -> public key
 */
export function getAllPublicKeys() {
  try {
    const data = localStorage.getItem(PUBLIC_KEYS_STORAGE);
    if (!data) {
      return {};
    }
    return JSON.parse(data);
  } catch (error) {
    console.error("Failed to get public keys:", error);
    return {};
  }
}

/**
 * Initialize keys for current user
 * Generates keys if they don't exist
 * @param {string} userAddress - Ethereum address
 * @returns {Promise<Object>} Key pair
 */
export async function initializeUserKeys(userAddress) {
  try {
    // Check if keys already exist
    let keys = retrieveUserKeys(userAddress);

    if (keys) {
      console.log("Keys already exist for user:", userAddress);
      return keys;
    }

    // Generate new key pair
    console.log("Generating new key pair for user:", userAddress);
    const keyPair = await generateKeyPair();

    // Store keys
    storeUserKeys(userAddress, keyPair.publicKey, keyPair.privateKey);
    storePublicKey(userAddress, keyPair.publicKey);

    return {
      publicKey: keyPair.publicKey,
      privateKey: keyPair.privateKey,
      address: userAddress,
    };
  } catch (error) {
    console.error("Failed to initialize keys:", error);
    throw error;
  }
}

/**
 * Export private key for backup
 * @param {string} userAddress - Ethereum address
 * @returns {string|null} Private key in Base64
 */
export function exportPrivateKey(userAddress) {
  const keys = retrieveUserKeys(userAddress);
  return keys ? keys.privateKey : null;
}

/**
 * Import private key from backup
 * @param {string} userAddress - Ethereum address
 * @param {string} privateKeyBase64 - Base64 private key
 * @param {string} publicKeyBase64 - Base64 public key
 */
export function importPrivateKey_Backup(
  userAddress,
  privateKeyBase64,
  publicKeyBase64,
) {
  try {
    storeUserKeys(userAddress, publicKeyBase64, privateKeyBase64);
    storePublicKey(userAddress, publicKeyBase64);
    return true;
  } catch (error) {
    console.error("Failed to import private key:", error);
    return false;
  }
}

/**
 * Encrypt AES file key for storage
 * This encrypts the file's AES key with the user's RSA public key
 * @param {string} aesKeyHex - Hex-encoded AES key
 * @param {string} ivHex - Hex-encoded IV
 * @param {string} publicKeyBase64 - User's public key
 * @returns {Promise<Object>} Encrypted key data
 */
export async function encryptFileKeyForUser(aesKeyHex, ivHex, publicKeyBase64) {
  try {
    // Combine AES key and IV
    const combinedData = `${aesKeyHex}:${ivHex}`;

    // Encrypt with public key
    const encryptedKey = await encryptWithPublicKey(aesKeyHex, publicKeyBase64);
    const encryptedIV = await encryptWithPublicKey(ivHex, publicKeyBase64);

    return {
      encryptedKey,
      encryptedIV,
    };
  } catch (error) {
    console.error("Failed to encrypt file key:", error);
    throw error;
  }
}

/**
 * Decrypt AES file key for download
 * This decrypts the file's AES key using the user's RSA private key
 * @param {string} encryptedKeyBase64 - Encrypted AES key
 * @param {string} encryptedIVBase64 - Encrypted IV
 * @param {string} privateKeyBase64 - User's private key
 * @returns {Promise<Object>} Decrypted key and IV
 */
export async function decryptFileKeyForUser(
  encryptedKeyBase64,
  encryptedIVBase64,
  privateKeyBase64,
) {
  try {
    // Decrypt with private key
    const aesKeyHex = await decryptWithPrivateKey(
      encryptedKeyBase64,
      privateKeyBase64,
    );
    const ivHex = await decryptWithPrivateKey(
      encryptedIVBase64,
      privateKeyBase64,
    );

    return {
      key: aesKeyHex,
      iv: ivHex,
    };
  } catch (error) {
    console.error("Failed to decrypt file key:", error);
    throw error;
  }
}

/**
 * Clear all stored keys (for testing/reset)
 */
export function clearAllKeys() {
  try {
    // Clear all user keys
    const keys = Object.keys(localStorage);
    keys.forEach((key) => {
      if (key.startsWith(KEY_STORAGE_PREFIX)) {
        localStorage.removeItem(key);
      }
    });

    // Clear public keys registry
    localStorage.removeItem(PUBLIC_KEYS_STORAGE);

    console.log("All keys cleared");
    return true;
  } catch (error) {
    console.error("Failed to clear keys:", error);
    return false;
  }
}

/**
 * Get key management statistics
 * @returns {Object} Statistics
 */
export function getKeyStats() {
  try {
    const keys = Object.keys(localStorage);
    const userKeyCount = keys.filter((k) =>
      k.startsWith(KEY_STORAGE_PREFIX),
    ).length;
    const publicKeys = getAllPublicKeys();
    const publicKeyCount = Object.keys(publicKeys).length;

    return {
      userKeysStored: userKeyCount,
      publicKeysRegistered: publicKeyCount,
    };
  } catch (error) {
    console.error("Failed to get key stats:", error);
    return {
      userKeysStored: 0,
      publicKeysRegistered: 0,
    };
  }
}

export default {
  generateKeyPair,
  importPublicKey,
  importPrivateKey,
  encryptWithPublicKey,
  decryptWithPrivateKey,
  storeUserKeys,
  retrieveUserKeys,
  hasUserKeys,
  deleteUserKeys,
  storePublicKey,
  retrievePublicKey,
  getAllPublicKeys,
  initializeUserKeys,
  exportPrivateKey,
  importPrivateKey_Backup,
  encryptFileKeyForUser,
  decryptFileKeyForUser,
  clearAllKeys,
  getKeyStats,
};
