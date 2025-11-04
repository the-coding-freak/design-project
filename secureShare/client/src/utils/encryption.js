/**
 * Browser-compatible encryption utility for SecureShare frontend
 * Implements AES-256-CBC encryption and SHA-256 hashing using Web Crypto API
 */

// Constants
const ALGORITHM = 'AES-CBC';
const KEY_LENGTH = 256; // bits
const IV_LENGTH = 16; // bytes

/**
 * Convert ArrayBuffer to hex string
 * @param {ArrayBuffer} buffer
 * @returns {string}
 */
function bufferToHex(buffer) {
    return Array.from(new Uint8Array(buffer))
        .map(b => b.toString(16).padStart(2, '0'))
        .join('');
}

/**
 * Convert hex string to ArrayBuffer
 * @param {string} hex
 * @returns {ArrayBuffer}
 */
function hexToBuffer(hex) {
    const bytes = new Uint8Array(hex.length / 2);
    for (let i = 0; i < hex.length; i += 2) {
        bytes[i / 2] = parseInt(hex.substr(i, 2), 16);
    }
    return bytes.buffer;
}

/**
 * Convert string to ArrayBuffer
 * @param {string} str
 * @returns {ArrayBuffer}
 */
function stringToBuffer(str) {
    const encoder = new TextEncoder();
    return encoder.encode(str);
}

/**
 * Convert ArrayBuffer to string
 * @param {ArrayBuffer} buffer
 * @returns {string}
 */
function bufferToString(buffer) {
    const decoder = new TextDecoder();
    return decoder.decode(buffer);
}

/**
 * Generate random encryption key
 * @returns {Promise<string>} Hex-encoded key
 */
async function generateKey() {
    const key = await window.crypto.subtle.generateKey(
        {
            name: ALGORITHM,
            length: KEY_LENGTH
        },
        true,
        ['encrypt', 'decrypt']
    );

    const exportedKey = await window.crypto.subtle.exportKey('raw', key);
    return bufferToHex(exportedKey);
}

/**
 * Generate random IV
 * @returns {string} Hex-encoded IV
 */
function generateIV() {
    const iv = window.crypto.getRandomValues(new Uint8Array(IV_LENGTH));
    return bufferToHex(iv);
}

/**
 * Import key from hex string
 * @param {string} keyHex
 * @returns {Promise<CryptoKey>}
 */
async function importKey(keyHex) {
    const keyBuffer = hexToBuffer(keyHex);
    return await window.crypto.subtle.importKey(
        'raw',
        keyBuffer,
        { name: ALGORITHM },
        false,
        ['encrypt', 'decrypt']
    );
}

/**
 * Encrypt data using AES-256-CBC
 * @param {string|ArrayBuffer} data
 * @param {string} keyHex - Optional hex-encoded key
 * @returns {Promise<Object>} Object with encryptedData, iv, and key
 */
async function encryptData(data, keyHex = null) {
    try {
        // Generate or use provided key
        const key = keyHex || await generateKey();
        const cryptoKey = await importKey(key);

        // Generate IV
        const iv = generateIV();
        const ivBuffer = hexToBuffer(iv);

        // Convert data to buffer
        const dataBuffer = typeof data === 'string' ? stringToBuffer(data) : data;

        // Encrypt
        const encryptedBuffer = await window.crypto.subtle.encrypt(
            {
                name: ALGORITHM,
                iv: ivBuffer
            },
            cryptoKey,
            dataBuffer
        );

        return {
            encryptedData: bufferToHex(encryptedBuffer),
            iv: iv,
            key: key
        };
    } catch (error) {
        throw new Error(`Encryption failed: ${error.message}`);
    }
}

/**
 * Decrypt data using AES-256-CBC
 * @param {string} encryptedDataHex
 * @param {string} keyHex
 * @param {string} ivHex
 * @returns {Promise<string>} Decrypted data
 */
async function decryptData(encryptedDataHex, keyHex, ivHex) {
    try {
        const cryptoKey = await importKey(keyHex);
        const encryptedBuffer = hexToBuffer(encryptedDataHex);
        const ivBuffer = hexToBuffer(ivHex);

        const decryptedBuffer = await window.crypto.subtle.decrypt(
            {
                name: ALGORITHM,
                iv: ivBuffer
            },
            cryptoKey,
            encryptedBuffer
        );

        return bufferToString(decryptedBuffer);
    } catch (error) {
        throw new Error(`Decryption failed: ${error.message}`);
    }
}

/**
 * Encrypt file
 * @param {File} file
 * @param {string} keyHex - Optional key
 * @returns {Promise<Object>} Encrypted file data
 */
async function encryptFile(file, keyHex = null) {
    try {
        const arrayBuffer = await file.arrayBuffer();
        const key = keyHex || await generateKey();
        const cryptoKey = await importKey(key);

        const iv = generateIV();
        const ivBuffer = hexToBuffer(iv);

        const encryptedBuffer = await window.crypto.subtle.encrypt(
            {
                name: ALGORITHM,
                iv: ivBuffer
            },
            cryptoKey,
            arrayBuffer
        );

        return {
            encryptedBuffer: new Uint8Array(encryptedBuffer),
            iv: iv,
            key: key,
            fileName: file.name,
            fileType: file.type,
            fileSize: file.size
        };
    } catch (error) {
        throw new Error(`File encryption failed: ${error.message}`);
    }
}

/**
 * Decrypt file
 * @param {ArrayBuffer} encryptedBuffer
 * @param {string} keyHex
 * @param {string} ivHex
 * @returns {Promise<ArrayBuffer>} Decrypted file buffer
 */
async function decryptFile(encryptedBuffer, keyHex, ivHex) {
    try {
        const cryptoKey = await importKey(keyHex);
        const ivBuffer = hexToBuffer(ivHex);

        const decryptedBuffer = await window.crypto.subtle.decrypt(
            {
                name: ALGORITHM,
                iv: ivBuffer
            },
            cryptoKey,
            encryptedBuffer
        );

        return decryptedBuffer;
    } catch (error) {
        throw new Error(`File decryption failed: ${error.message}`);
    }
}

/**
 * Generate SHA-256 hash
 * @param {string|ArrayBuffer} data
 * @returns {Promise<string>} Hex-encoded hash
 */
async function generateHash(data) {
    const buffer = typeof data === 'string' ? stringToBuffer(data) : data;
    const hashBuffer = await window.crypto.subtle.digest('SHA-256', buffer);
    return bufferToHex(hashBuffer);
}

/**
 * Generate keyword hash for searchable encryption
 * @param {string} keyword
 * @returns {Promise<string>} SHA-256 hash of keyword
 */
async function generateKeywordHash(keyword) {
    const normalizedKeyword = keyword.toLowerCase().trim();
    return await generateHash(normalizedKeyword);
}

/**
 * Generate multiple keyword hashes
 * @param {string} keywords - Space-separated keywords
 * @returns {Promise<string[]>} Array of keyword hashes
 */
async function generateKeywordHashes(keywords) {
    const keywordArray = keywords.toLowerCase().trim().split(/\s+/);
    const hashes = await Promise.all(
        keywordArray.map(keyword => generateKeywordHash(keyword))
    );
    return hashes;
}

/**
 * Generate file hash from File object
 * @param {File} file
 * @returns {Promise<string>} SHA-256 hash of file
 */
async function generateFileHash(file) {
    const arrayBuffer = await file.arrayBuffer();
    return await generateHash(arrayBuffer);
}

/**
 * Verify file integrity
 * @param {File} file
 * @param {string} expectedHash
 * @returns {Promise<boolean>} True if hash matches
 */
async function verifyFileIntegrity(file, expectedHash) {
    const actualHash = await generateFileHash(file);
    return actualHash === expectedHash;
}

/**
 * Download decrypted file
 * @param {ArrayBuffer} buffer
 * @param {string} fileName
 * @param {string} mimeType
 */
function downloadFile(buffer, fileName, mimeType = 'application/octet-stream') {
    const blob = new Blob([buffer], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

/**
 * Convert File to ArrayBuffer
 * @param {File} file
 * @returns {Promise<ArrayBuffer>}
 */
async function fileToArrayBuffer(file) {
    return await file.arrayBuffer();
}

/**
 * Create encrypted file blob
 * @param {Uint8Array} encryptedData
 * @returns {Blob}
 */
function createEncryptedBlob(encryptedData) {
    return new Blob([encryptedData], { type: 'application/octet-stream' });
}

/**
 * Combine encrypted data with IV for storage
 * @param {string} encryptedData
 * @param {string} iv
 * @returns {string}
 */
function combineEncryptedData(encryptedData, iv) {
    return `${iv}:${encryptedData}`;
}

/**
 * Split combined encrypted data
 * @param {string} combined
 * @returns {Object} Object with iv and encryptedData
 */
function splitEncryptedData(combined) {
    const [iv, encryptedData] = combined.split(':');
    return { iv, encryptedData };
}

/**
 * Generate random salt
 * @returns {string} Hex-encoded salt
 */
function generateSalt() {
    const salt = window.crypto.getRandomValues(new Uint8Array(16));
    return bufferToHex(salt);
}

/**
 * Derive key from password using PBKDF2
 * @param {string} password
 * @param {string} saltHex
 * @returns {Promise<string>} Derived key
 */
async function deriveKeyFromPassword(password, saltHex) {
    const encoder = new TextEncoder();
    const passwordBuffer = encoder.encode(password);
    const saltBuffer = hexToBuffer(saltHex);

    const keyMaterial = await window.crypto.subtle.importKey(
        'raw',
        passwordBuffer,
        { name: 'PBKDF2' },
        false,
        ['deriveBits', 'deriveKey']
    );

    const derivedKey = await window.crypto.subtle.deriveKey(
        {
            name: 'PBKDF2',
            salt: saltBuffer,
            iterations: 100000,
            hash: 'SHA-256'
        },
        keyMaterial,
        { name: ALGORITHM, length: KEY_LENGTH },
        true,
        ['encrypt', 'decrypt']
    );

    const exportedKey = await window.crypto.subtle.exportKey('raw', derivedKey);
    return bufferToHex(exportedKey);
}

export {
    // Key generation
    generateKey,
    generateIV,
    generateSalt,
    deriveKeyFromPassword,

    // Encryption/Decryption
    encryptData,
    decryptData,
    encryptFile,
    decryptFile,

    // Hashing
    generateHash,
    generateKeywordHash,
    generateKeywordHashes,
    generateFileHash,
    verifyFileIntegrity,

    // Utilities
    bufferToHex,
    hexToBuffer,
    stringToBuffer,
    bufferToString,
    combineEncryptedData,
    splitEncryptedData,
    downloadFile,
    fileToArrayBuffer,
    createEncryptedBlob,

    // Constants
    ALGORITHM,
    KEY_LENGTH,
    IV_LENGTH
};
