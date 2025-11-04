const crypto = require('crypto');

/**
 * Encryption utility module for SecureShare
 * Implements AES-256-CBC encryption and SHA-256 hashing
 */

// AES-256-CBC Configuration
const ALGORITHM = 'aes-256-cbc';
const KEY_LENGTH = 32; // 256 bits
const IV_LENGTH = 16;  // 128 bits

/**
 * Generate a random encryption key
 * @returns {string} Hex-encoded 256-bit key
 */
function generateKey() {
    return crypto.randomBytes(KEY_LENGTH).toString('hex');
}

/**
 * Generate a random initialization vector
 * @returns {Buffer} 128-bit IV
 */
function generateIV() {
    return crypto.randomBytes(IV_LENGTH);
}

/**
 * Encrypt data using AES-256-CBC
 * @param {Buffer|string} data - Data to encrypt
 * @param {string} key - Hex-encoded encryption key (64 chars)
 * @returns {Object} Object containing encrypted data, IV, and key
 */
function encryptData(data, key = null) {
    try {
        // Generate key if not provided
        const encryptionKey = key ? Buffer.from(key, 'hex') : crypto.randomBytes(KEY_LENGTH);

        // Generate IV
        const iv = generateIV();

        // Create cipher
        const cipher = crypto.createCipheriv(ALGORITHM, encryptionKey, iv);

        // Encrypt data
        let encrypted = cipher.update(data, 'utf8', 'hex');
        encrypted += cipher.final('hex');

        return {
            encryptedData: encrypted,
            iv: iv.toString('hex'),
            key: encryptionKey.toString('hex')
        };
    } catch (error) {
        throw new Error(`Encryption failed: ${error.message}`);
    }
}

/**
 * Decrypt data using AES-256-CBC
 * @param {string} encryptedData - Hex-encoded encrypted data
 * @param {string} key - Hex-encoded encryption key
 * @param {string} iv - Hex-encoded initialization vector
 * @returns {string} Decrypted data
 */
function decryptData(encryptedData, key, iv) {
    try {
        const keyBuffer = Buffer.from(key, 'hex');
        const ivBuffer = Buffer.from(iv, 'hex');

        // Create decipher
        const decipher = crypto.createDecipheriv(ALGORITHM, keyBuffer, ivBuffer);

        // Decrypt data
        let decrypted = decipher.update(encryptedData, 'hex', 'utf8');
        decrypted += decipher.final('utf8');

        return decrypted;
    } catch (error) {
        throw new Error(`Decryption failed: ${error.message}`);
    }
}

/**
 * Encrypt a file buffer
 * @param {Buffer} fileBuffer - File buffer to encrypt
 * @param {string} key - Optional hex-encoded encryption key
 * @returns {Object} Object containing encrypted buffer, IV, and key
 */
function encryptFile(fileBuffer, key = null) {
    try {
        const encryptionKey = key ? Buffer.from(key, 'hex') : crypto.randomBytes(KEY_LENGTH);
        const iv = generateIV();

        const cipher = crypto.createCipheriv(ALGORITHM, encryptionKey, iv);

        const encryptedBuffer = Buffer.concat([
            cipher.update(fileBuffer),
            cipher.final()
        ]);

        return {
            encryptedBuffer: encryptedBuffer,
            iv: iv.toString('hex'),
            key: encryptionKey.toString('hex')
        };
    } catch (error) {
        throw new Error(`File encryption failed: ${error.message}`);
    }
}

/**
 * Decrypt a file buffer
 * @param {Buffer} encryptedBuffer - Encrypted file buffer
 * @param {string} key - Hex-encoded encryption key
 * @param {string} iv - Hex-encoded initialization vector
 * @returns {Buffer} Decrypted file buffer
 */
function decryptFile(encryptedBuffer, key, iv) {
    try {
        const keyBuffer = Buffer.from(key, 'hex');
        const ivBuffer = Buffer.from(iv, 'hex');

        const decipher = crypto.createDecipheriv(ALGORITHM, keyBuffer, ivBuffer);

        const decryptedBuffer = Buffer.concat([
            decipher.update(encryptedBuffer),
            decipher.final()
        ]);

        return decryptedBuffer;
    } catch (error) {
        throw new Error(`File decryption failed: ${error.message}`);
    }
}

/**
 * Generate SHA-256 hash of data
 * @param {string|Buffer} data - Data to hash
 * @returns {string} Hex-encoded SHA-256 hash
 */
function generateHash(data) {
    return crypto.createHash('sha256').update(data).digest('hex');
}

/**
 * Generate SHA-256 hash for searchable encryption (trapdoor)
 * @param {string} keyword - Keyword to hash
 * @returns {string} Hex-encoded SHA-256 hash of keyword
 */
function generateKeywordHash(keyword) {
    // Normalize keyword (lowercase, trim)
    const normalizedKeyword = keyword.toLowerCase().trim();
    return generateHash(normalizedKeyword);
}

/**
 * Generate multiple keyword hashes from a string
 * @param {string} keywords - Space-separated keywords or sentence
 * @returns {string[]} Array of keyword hashes
 */
function generateKeywordHashes(keywords) {
    const keywordArray = keywords.toLowerCase().trim().split(/\s+/);
    return keywordArray.map(keyword => generateKeywordHash(keyword));
}

/**
 * Generate file hash from buffer
 * @param {Buffer} fileBuffer - File buffer to hash
 * @returns {string} Hex-encoded SHA-256 hash
 */
function generateFileHash(fileBuffer) {
    return crypto.createHash('sha256').update(fileBuffer).digest('hex');
}

/**
 * Encrypt file metadata for storage
 * @param {Object} metadata - Metadata object
 * @param {string} key - Encryption key
 * @returns {Object} Encrypted metadata with IV
 */
function encryptMetadata(metadata, key) {
    const metadataString = JSON.stringify(metadata);
    return encryptData(metadataString, key);
}

/**
 * Decrypt file metadata
 * @param {string} encryptedMetadata - Encrypted metadata
 * @param {string} key - Encryption key
 * @param {string} iv - Initialization vector
 * @returns {Object} Decrypted metadata object
 */
function decryptMetadata(encryptedMetadata, key, iv) {
    const metadataString = decryptData(encryptedMetadata, key, iv);
    return JSON.parse(metadataString);
}

/**
 * Combine encrypted data with IV for storage
 * @param {string} encryptedData - Encrypted data in hex
 * @param {string} iv - IV in hex
 * @returns {string} Combined string (IV:encryptedData)
 */
function combineEncryptedData(encryptedData, iv) {
    return `${iv}:${encryptedData}`;
}

/**
 * Split combined encrypted data
 * @param {string} combined - Combined string (IV:encryptedData)
 * @returns {Object} Object with iv and encryptedData
 */
function splitEncryptedData(combined) {
    const [iv, encryptedData] = combined.split(':');
    return { iv, encryptedData };
}

/**
 * Verify file integrity using hash
 * @param {Buffer} fileBuffer - File buffer to verify
 * @param {string} expectedHash - Expected SHA-256 hash
 * @returns {boolean} True if hash matches
 */
function verifyFileIntegrity(fileBuffer, expectedHash) {
    const actualHash = generateFileHash(fileBuffer);
    return actualHash === expectedHash;
}

/**
 * Generate random salt for additional security
 * @returns {string} Hex-encoded salt
 */
function generateSalt() {
    return crypto.randomBytes(16).toString('hex');
}

/**
 * Derive key from password using PBKDF2
 * @param {string} password - Password to derive key from
 * @param {string} salt - Salt in hex
 * @returns {string} Derived key in hex
 */
function deriveKeyFromPassword(password, salt) {
    const saltBuffer = Buffer.from(salt, 'hex');
    const key = crypto.pbkdf2Sync(password, saltBuffer, 100000, KEY_LENGTH, 'sha256');
    return key.toString('hex');
}

module.exports = {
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
    encryptMetadata,
    decryptMetadata,

    // Hashing
    generateHash,
    generateKeywordHash,
    generateKeywordHashes,
    generateFileHash,
    verifyFileIntegrity,

    // Utilities
    combineEncryptedData,
    splitEncryptedData,

    // Constants
    ALGORITHM,
    KEY_LENGTH,
    IV_LENGTH
};
