const { create } = require('ipfs-http-client');
const fs = require('fs');
const path = require('path');

/**
 * IPFS utility module for SecureShare
 * Handles file upload and retrieval from IPFS
 */

class IPFSClient {
    constructor(config = {}) {
        // Default configuration
        const defaultConfig = {
            host: config.host || 'localhost',
            port: config.port || 5001,
            protocol: config.protocol || 'http'
        };

        try {
            // Create IPFS client
            this.client = create(defaultConfig);
            this.isConnected = true;
            console.log(`IPFS client initialized: ${defaultConfig.protocol}://${defaultConfig.host}:${defaultConfig.port}`);
        } catch (error) {
            console.error('Failed to initialize IPFS client:', error.message);
            this.isConnected = false;
            throw new Error(`IPFS initialization failed: ${error.message}`);
        }
    }

    /**
     * Upload buffer to IPFS
     * @param {Buffer} buffer - File buffer to upload
     * @param {Object} options - Upload options
     * @returns {Promise<Object>} Object containing CID and other metadata
     */
    async uploadBuffer(buffer, options = {}) {
        try {
            const startTime = Date.now();

            // Add buffer to IPFS
            const result = await this.client.add(buffer, {
                pin: options.pin !== false, // Pin by default
                progress: options.progress || null,
                wrapWithDirectory: options.wrapWithDirectory || false,
                cidVersion: options.cidVersion || 1
            });

            const uploadTime = Date.now() - startTime;

            return {
                cid: result.cid.toString(),
                path: result.path,
                size: result.size,
                uploadTime: uploadTime,
                timestamp: new Date().toISOString()
            };
        } catch (error) {
            throw new Error(`IPFS upload failed: ${error.message}`);
        }
    }

    /**
     * Upload file to IPFS
     * @param {string} filePath - Path to file
     * @param {Object} options - Upload options
     * @returns {Promise<Object>} Object containing CID and metadata
     */
    async uploadFile(filePath, options = {}) {
        try {
            // Read file
            const fileBuffer = fs.readFileSync(filePath);
            const fileName = path.basename(filePath);

            // Upload to IPFS
            const result = await this.uploadBuffer(fileBuffer, options);

            return {
                ...result,
                fileName: fileName,
                originalPath: filePath
            };
        } catch (error) {
            throw new Error(`File upload failed: ${error.message}`);
        }
    }

    /**
     * Upload encrypted file to IPFS
     * @param {Buffer} encryptedBuffer - Encrypted file buffer
     * @param {string} fileName - Original file name
     * @param {Object} options - Upload options
     * @returns {Promise<Object>} Upload result with CID
     */
    async uploadEncryptedFile(encryptedBuffer, fileName, options = {}) {
        try {
            const startTime = Date.now();

            const result = await this.client.add(encryptedBuffer, {
                pin: options.pin !== false,
                progress: options.progress || null,
                wrapWithDirectory: false,
                cidVersion: 1
            });

            const uploadTime = Date.now() - startTime;

            console.log(`Encrypted file uploaded to IPFS: ${result.cid.toString()} (${uploadTime}ms)`);

            return {
                cid: result.cid.toString(),
                path: result.path,
                size: result.size,
                fileName: fileName,
                uploadTime: uploadTime,
                timestamp: new Date().toISOString()
            };
        } catch (error) {
            throw new Error(`Encrypted file upload failed: ${error.message}`);
        }
    }

    /**
     * Retrieve file from IPFS
     * @param {string} cid - IPFS Content Identifier
     * @returns {Promise<Buffer>} File buffer
     */
    async retrieveFile(cid) {
        try {
            const startTime = Date.now();

            // Get file from IPFS
            const chunks = [];
            for await (const chunk of this.client.cat(cid)) {
                chunks.push(chunk);
            }

            const buffer = Buffer.concat(chunks);
            const retrievalTime = Date.now() - startTime;

            console.log(`File retrieved from IPFS: ${cid} (${retrievalTime}ms, ${buffer.length} bytes)`);

            return buffer;
        } catch (error) {
            throw new Error(`IPFS retrieval failed: ${error.message}`);
        }
    }

    /**
     * Download and save file from IPFS
     * @param {string} cid - IPFS Content Identifier
     * @param {string} outputPath - Path to save file
     * @returns {Promise<Object>} Download result
     */
    async downloadFile(cid, outputPath) {
        try {
            const buffer = await this.retrieveFile(cid);

            // Save to file
            fs.writeFileSync(outputPath, buffer);

            return {
                cid: cid,
                outputPath: outputPath,
                size: buffer.length,
                timestamp: new Date().toISOString()
            };
        } catch (error) {
            throw new Error(`File download failed: ${error.message}`);
        }
    }

    /**
     * Get file statistics from IPFS
     * @param {string} cid - IPFS Content Identifier
     * @returns {Promise<Object>} File statistics
     */
    async getFileStat(cid) {
        try {
            const stat = await this.client.files.stat(`/ipfs/${cid}`);
            return {
                cid: stat.cid.toString(),
                size: stat.size,
                cumulativeSize: stat.cumulativeSize,
                blocks: stat.blocks,
                type: stat.type
            };
        } catch (error) {
            throw new Error(`Failed to get file stats: ${error.message}`);
        }
    }

    /**
     * Pin file to ensure persistence
     * @param {string} cid - IPFS Content Identifier
     * @returns {Promise<Object>} Pin result
     */
    async pinFile(cid) {
        try {
            const result = await this.client.pin.add(cid);
            console.log(`File pinned: ${cid}`);
            return {
                cid: result.toString(),
                pinned: true,
                timestamp: new Date().toISOString()
            };
        } catch (error) {
            throw new Error(`Pin failed: ${error.message}`);
        }
    }

    /**
     * Unpin file from IPFS
     * @param {string} cid - IPFS Content Identifier
     * @returns {Promise<Object>} Unpin result
     */
    async unpinFile(cid) {
        try {
            const result = await this.client.pin.rm(cid);
            console.log(`File unpinned: ${cid}`);
            return {
                cid: result.toString(),
                unpinned: true,
                timestamp: new Date().toISOString()
            };
        } catch (error) {
            throw new Error(`Unpin failed: ${error.message}`);
        }
    }

    /**
     * List all pinned files
     * @returns {Promise<Array>} Array of pinned CIDs
     */
    async listPinnedFiles() {
        try {
            const pinnedFiles = [];
            for await (const { cid } of this.client.pin.ls()) {
                pinnedFiles.push(cid.toString());
            }
            return pinnedFiles;
        } catch (error) {
            throw new Error(`Failed to list pinned files: ${error.message}`);
        }
    }

    /**
     * Check if IPFS daemon is running
     * @returns {Promise<boolean>} True if connected
     */
    async checkConnection() {
        try {
            const id = await this.client.id();
            console.log(`Connected to IPFS node: ${id.id}`);
            this.isConnected = true;
            return true;
        } catch (error) {
            console.error('IPFS connection check failed:', error.message);
            this.isConnected = false;
            return false;
        }
    }

    /**
     * Get IPFS node information
     * @returns {Promise<Object>} Node information
     */
    async getNodeInfo() {
        try {
            const id = await this.client.id();
            const version = await this.client.version();

            return {
                id: id.id,
                publicKey: id.publicKey,
                addresses: id.addresses,
                agentVersion: id.agentVersion,
                protocolVersion: id.protocolVersion,
                version: version.version,
                commit: version.commit,
                repo: version.repo
            };
        } catch (error) {
            throw new Error(`Failed to get node info: ${error.message}`);
        }
    }

    /**
     * Calculate gateway URL for a CID
     * @param {string} cid - IPFS Content Identifier
     * @param {string} gateway - Gateway URL (default: ipfs.io)
     * @returns {string} Full gateway URL
     */
    getGatewayUrl(cid, gateway = 'https://ipfs.io') {
        return `${gateway}/ipfs/${cid}`;
    }

    /**
     * Upload multiple files to IPFS
     * @param {Array} files - Array of file buffers or paths
     * @param {Object} options - Upload options
     * @returns {Promise<Array>} Array of upload results
     */
    async uploadMultipleFiles(files, options = {}) {
        try {
            const results = [];
            for (const file of files) {
                let result;
                if (Buffer.isBuffer(file)) {
                    result = await this.uploadBuffer(file, options);
                } else if (typeof file === 'string') {
                    result = await this.uploadFile(file, options);
                } else if (file.buffer && file.name) {
                    result = await this.uploadEncryptedFile(file.buffer, file.name, options);
                }
                results.push(result);
            }
            return results;
        } catch (error) {
            throw new Error(`Multiple file upload failed: ${error.message}`);
        }
    }

    /**
     * Get repository statistics
     * @returns {Promise<Object>} Repository statistics
     */
    async getRepoStats() {
        try {
            const stats = await this.client.repo.stat();
            return {
                numObjects: stats.numObjects,
                repoSize: stats.repoSize,
                repoPath: stats.repoPath,
                version: stats.version,
                storageMax: stats.storageMax
            };
        } catch (error) {
            throw new Error(`Failed to get repo stats: ${error.message}`);
        }
    }
}

/**
 * Create IPFS client with custom configuration
 * @param {Object} config - IPFS configuration
 * @returns {IPFSClient} IPFS client instance
 */
function createIPFSClient(config = {}) {
    return new IPFSClient(config);
}

/**
 * Default IPFS client instance (localhost)
 */
let defaultClient = null;

/**
 * Get or create default IPFS client
 * @returns {IPFSClient} Default IPFS client
 */
function getDefaultClient() {
    if (!defaultClient) {
        defaultClient = new IPFSClient();
    }
    return defaultClient;
}

module.exports = {
    IPFSClient,
    createIPFSClient,
    getDefaultClient
};
