/**
 * File Storage Utility
 * Manages encrypted files and encryption keys in browser localStorage
 * For demo purposes only - in production, use secure key management
 */

const STORAGE_PREFIX = 'secureshare_';
const FILES_KEY = `${STORAGE_PREFIX}files`;
const KEYS_KEY = `${STORAGE_PREFIX}keys`;

/**
 * Store encrypted file in localStorage
 * @param {string} cid - IPFS CID
 * @param {ArrayBuffer} encryptedData - Encrypted file data
 * @param {Object} metadata - File metadata
 */
export function storeEncryptedFile(cid, encryptedData, metadata = {}) {
  try {
    // Convert ArrayBuffer to Base64 for storage
    const base64Data = arrayBufferToBase64(encryptedData);

    // Get existing files
    const files = getAllStoredFiles();

    // Store file data
    files[cid] = {
      data: base64Data,
      metadata: {
        fileName: metadata.fileName || 'unknown',
        fileSize: metadata.fileSize || 0,
        timestamp: Date.now(),
        ...metadata
      }
    };

    // Save to localStorage
    localStorage.setItem(FILES_KEY, JSON.stringify(files));

    console.log(`File stored: ${cid}`);
    return true;
  } catch (error) {
    console.error('Failed to store file:', error);
    return false;
  }
}

/**
 * Retrieve encrypted file from localStorage
 * @param {string} cid - IPFS CID
 * @returns {Object|null} File data and metadata
 */
export function retrieveEncryptedFile(cid) {
  try {
    const files = getAllStoredFiles();
    const fileData = files[cid];

    if (!fileData) {
      console.warn(`File not found: ${cid}`);
      return null;
    }

    // Convert Base64 back to ArrayBuffer
    const encryptedBuffer = base64ToArrayBuffer(fileData.data);

    return {
      encryptedBuffer,
      metadata: fileData.metadata
    };
  } catch (error) {
    console.error('Failed to retrieve file:', error);
    return null;
  }
}

/**
 * Store encryption key and IV for a file
 * @param {string} cid - IPFS CID
 * @param {string} key - Encryption key (hex)
 * @param {string} iv - Initialization vector (hex)
 */
export function storeEncryptionKey(cid, key, iv) {
  try {
    const keys = getAllStoredKeys();

    keys[cid] = {
      key,
      iv,
      timestamp: Date.now()
    };

    localStorage.setItem(KEYS_KEY, JSON.stringify(keys));
    console.log(`Encryption key stored for: ${cid}`);
    return true;
  } catch (error) {
    console.error('Failed to store encryption key:', error);
    return false;
  }
}

/**
 * Retrieve encryption key and IV for a file
 * @param {string} cid - IPFS CID
 * @returns {Object|null} Key and IV
 */
export function retrieveEncryptionKey(cid) {
  try {
    const keys = getAllStoredKeys();
    const keyData = keys[cid];

    if (!keyData) {
      console.warn(`Encryption key not found for: ${cid}`);
      return null;
    }

    return {
      key: keyData.key,
      iv: keyData.iv
    };
  } catch (error) {
    console.error('Failed to retrieve encryption key:', error);
    return null;
  }
}

/**
 * Delete file and its encryption key
 * @param {string} cid - IPFS CID
 */
export function deleteFile(cid) {
  try {
    // Delete file
    const files = getAllStoredFiles();
    delete files[cid];
    localStorage.setItem(FILES_KEY, JSON.stringify(files));

    // Delete key
    const keys = getAllStoredKeys();
    delete keys[cid];
    localStorage.setItem(KEYS_KEY, JSON.stringify(keys));

    console.log(`File deleted: ${cid}`);
    return true;
  } catch (error) {
    console.error('Failed to delete file:', error);
    return false;
  }
}

/**
 * Get all stored files
 * @returns {Object} All stored files
 */
export function getAllStoredFiles() {
  try {
    const data = localStorage.getItem(FILES_KEY);
    return data ? JSON.parse(data) : {};
  } catch (error) {
    console.error('Failed to get stored files:', error);
    return {};
  }
}

/**
 * Get all stored keys
 * @returns {Object} All stored keys
 */
export function getAllStoredKeys() {
  try {
    const data = localStorage.getItem(KEYS_KEY);
    return data ? JSON.parse(data) : {};
  } catch (error) {
    console.error('Failed to get stored keys:', error);
    return {};
  }
}

/**
 * Clear all stored files and keys
 */
export function clearAllStorage() {
  try {
    localStorage.removeItem(FILES_KEY);
    localStorage.removeItem(KEYS_KEY);
    console.log('All storage cleared');
    return true;
  } catch (error) {
    console.error('Failed to clear storage:', error);
    return false;
  }
}

/**
 * Get storage statistics
 * @returns {Object} Storage stats
 */
export function getStorageStats() {
  try {
    const files = getAllStoredFiles();
    const keys = getAllStoredKeys();

    const fileCount = Object.keys(files).length;
    const keyCount = Object.keys(keys).length;

    let totalSize = 0;
    Object.values(files).forEach(file => {
      totalSize += file.metadata.fileSize || 0;
    });

    return {
      fileCount,
      keyCount,
      totalSize,
      formattedSize: formatFileSize(totalSize)
    };
  } catch (error) {
    console.error('Failed to get storage stats:', error);
    return {
      fileCount: 0,
      keyCount: 0,
      totalSize: 0,
      formattedSize: '0 Bytes'
    };
  }
}

/**
 * Check if file exists in storage
 * @param {string} cid - IPFS CID
 * @returns {boolean}
 */
export function fileExists(cid) {
  const files = getAllStoredFiles();
  return cid in files;
}

/**
 * Check if encryption key exists
 * @param {string} cid - IPFS CID
 * @returns {boolean}
 */
export function keyExists(cid) {
  const keys = getAllStoredKeys();
  return cid in keys;
}

// Helper functions

/**
 * Convert ArrayBuffer to Base64
 * @param {ArrayBuffer} buffer
 * @returns {string}
 */
function arrayBufferToBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  let binary = '';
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
 * Format file size
 * @param {number} bytes
 * @returns {string}
 */
function formatFileSize(bytes) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
}

// Export all functions
export default {
  storeEncryptedFile,
  retrieveEncryptedFile,
  storeEncryptionKey,
  retrieveEncryptionKey,
  deleteFile,
  getAllStoredFiles,
  getAllStoredKeys,
  clearAllStorage,
  getStorageStats,
  fileExists,
  keyExists
};
