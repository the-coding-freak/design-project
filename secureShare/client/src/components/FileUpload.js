import React, { useState } from "react";
import "./FileUpload.css";
import { uploadFileWithKeys } from "../utils/web3";
import {
  encryptFile,
  generateFileHash,
  generateKeywordHash,
} from "../utils/encryption";
import { storeEncryptedFile } from "../utils/fileStorage";
import {
  retrieveUserKeys,
  encryptFileKeyForUser,
} from "../utils/keyManagement";

const FileUpload = ({ contract, account }) => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [fileName, setFileName] = useState("");
  const [keywords, setKeywords] = useState("");
  const [uploading, setUploading] = useState(false);
  const [encryptionProgress, setEncryptionProgress] = useState(0);
  const [uploadProgress, setUploadProgress] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [encryptionKey, setEncryptionKey] = useState("");
  const [iv, setIv] = useState("");
  const [ipfsCID, setIpfsCID] = useState("");

  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedFile(file);
      setFileName(file.name);
      setError(null);
      setResult(null);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      setError("Please select a file to upload");
      return;
    }

    if (!keywords.trim()) {
      setError("Please enter keywords for searchable encryption");
      return;
    }

    try {
      setUploading(true);
      setError(null);
      setResult(null);
      setUploadProgress("Preparing file...");

      const startTime = Date.now();

      // Step 1: Generate file hash
      setUploadProgress("Generating file hash...");
      setEncryptionProgress(20);
      const fileHash = await generateFileHash(selectedFile);
      console.log("File hash generated:", fileHash);

      // Step 2: Encrypt file
      setUploadProgress("Encrypting file with AES-256-CBC...");
      setEncryptionProgress(40);
      const encryptionStart = Date.now();
      const encrypted = await encryptFile(selectedFile);
      const encryptionTime = Date.now() - encryptionStart;
      console.log(`File encrypted in ${encryptionTime}ms`);
      console.log("Encryption key:", encrypted.key);
      console.log("IV:", encrypted.iv);

      setEncryptionKey(encrypted.key);
      setIv(encrypted.iv);

      // Step 3: Generate keyword hash
      setUploadProgress("Generating keyword hash...");
      setEncryptionProgress(60);
      const keywordHash = await generateKeywordHash(keywords.trim());
      console.log("Keyword hash:", keywordHash);

      // Step 4: Upload to IPFS
      setUploadProgress("Uploading encrypted file to IPFS...");
      setEncryptionProgress(70);

      // Create a blob from encrypted buffer
      const encryptedBlob = new Blob([encrypted.encryptedBuffer], {
        type: "application/octet-stream",
      });

      // For demo purposes, we'll use a mock IPFS upload
      // In production, integrate with actual IPFS client
      const ipfsUploadStart = Date.now();
      const cid = await uploadToIPFS(encryptedBlob);
      const ipfsUploadTime = Date.now() - ipfsUploadStart;
      console.log(`File uploaded to IPFS: ${cid} (${ipfsUploadTime}ms)`);

      setIpfsCID(cid);

      // Store encrypted file in localStorage
      storeEncryptedFile(cid, encrypted.encryptedBuffer, {
        fileName: fileName,
        fileSize: selectedFile.size,
        fileType: selectedFile.type,
      });

      // Step 5: Encrypt file keys with RSA
      setUploadProgress("Encrypting file keys with RSA...");
      setEncryptionProgress(85);

      // Get user's RSA keys
      const userKeys = retrieveUserKeys(account);
      if (!userKeys) {
        throw new Error(
          "No RSA keys found. Please refresh the page to generate keys.",
        );
      }

      // Encrypt the AES key and IV with user's RSA public key
      console.log("Encrypting file keys for storage...");
      const encryptedFileKeys = await encryptFileKeyForUser(
        encrypted.key,
        encrypted.iv,
        userKeys.publicKey,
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
        encryptedFileKeys.encryptedIV,
      );

      const totalTime = Date.now() - startTime;

      setEncryptionProgress(100);
      setUploadProgress("Upload complete!");

      // Set result
      setResult({
        success: true,
        fileName: fileName,
        fileSize: selectedFile.size,
        fileHash: fileHash,
        keywordHash: keywordHash,
        ipfsCID: cid,
        encryptionKey: encrypted.key,
        iv: encrypted.iv,
        transactionHash: receipt.transactionHash,
        blockNumber: receipt.blockNumber,
        gasUsed: receipt.gasUsed,
        gasCost: receipt.gasCost,
        encryptionTime: encryptionTime,
        ipfsUploadTime: ipfsUploadTime,
        totalTime: totalTime,
      });

      console.log("Upload completed successfully");

      // Reset form
      setTimeout(() => {
        setSelectedFile(null);
        setFileName("");
        setKeywords("");
        setEncryptionProgress(0);
      }, 1000);
    } catch (err) {
      console.error("Upload failed:", err);
      setError(`Upload failed: ${err.message}`);
      setEncryptionProgress(0);
    } finally {
      setUploading(false);
      setUploadProgress("");
    }
  };

  // Mock IPFS upload function (replace with actual IPFS client)
  const uploadToIPFS = async (blob) => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        // Generate a mock CID (in production, use actual IPFS)
        const mockCID =
          "Qm" +
          Array(44)
            .fill(0)
            .map(() =>
              "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789".charAt(
                Math.floor(Math.random() * 62),
              ),
            )
            .join("");
        resolve(mockCID);
      }, 1000);
    });
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i];
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    alert("Copied to clipboard!");
  };

  return (
    <div className="file-upload">
      <div className="upload-header">
        <h2>📤 Upload Encrypted File</h2>
        <p>
          Select a file, encrypt it with AES-256, and store it securely on IPFS
        </p>
      </div>

      <div className="upload-container">
        <div className="upload-form">
          <div className="form-group">
            <label htmlFor="file-input" className="file-label">
              <div className="file-input-area">
                {selectedFile ? (
                  <>
                    <div className="file-icon">📄</div>
                    <div className="file-info">
                      <div className="file-name">{selectedFile.name}</div>
                      <div className="file-size">
                        {formatFileSize(selectedFile.size)}
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="upload-icon">☁️</div>
                    <div className="upload-text">
                      <strong>Click to select a file</strong>
                      <span>or drag and drop</span>
                    </div>
                  </>
                )}
              </div>
            </label>
            <input
              id="file-input"
              type="file"
              onChange={handleFileSelect}
              disabled={uploading}
              style={{ display: "none" }}
            />
          </div>

          <div className="form-group">
            <label htmlFor="keywords-input">
              🔍 Search Keywords
              <span className="label-hint">
                Space-separated keywords for searchable encryption
              </span>
            </label>
            <input
              id="keywords-input"
              type="text"
              className="form-input"
              placeholder="e.g., document report 2025"
              value={keywords}
              onChange={(e) => setKeywords(e.target.value)}
              disabled={uploading}
            />
          </div>

          {uploading && (
            <div className="progress-container">
              <div className="progress-bar">
                <div
                  className="progress-fill"
                  style={{ width: `${encryptionProgress}%` }}
                ></div>
              </div>
              <div className="progress-text">{uploadProgress}</div>
            </div>
          )}

          <button
            className="btn btn-primary btn-large"
            onClick={handleUpload}
            disabled={uploading || !selectedFile}
          >
            {uploading ? "⏳ Processing..." : "🔒 Encrypt & Upload"}
          </button>
        </div>

        {error && (
          <div className="alert alert-error">
            <strong>❌ Error:</strong> {error}
          </div>
        )}

        {result && (
          <div className="upload-result">
            <div className="result-header">
              <h3>✅ Upload Successful!</h3>
            </div>

            <div className="result-section">
              <h4>📁 File Information</h4>
              <div className="result-grid">
                <div className="result-item">
                  <span className="result-label">File Name:</span>
                  <span className="result-value">{result.fileName}</span>
                </div>
                <div className="result-item">
                  <span className="result-label">File Size:</span>
                  <span className="result-value">
                    {formatFileSize(result.fileSize)}
                  </span>
                </div>
                <div className="result-item">
                  <span className="result-label">File Hash (SHA-256):</span>
                  <code className="result-value-code">
                    {result.fileHash.substring(0, 32)}...
                  </code>
                  <button
                    className="btn-copy"
                    onClick={() => copyToClipboard(result.fileHash)}
                  >
                    📋
                  </button>
                </div>
              </div>
            </div>

            <div className="result-section critical">
              <h4>🔑 Encryption Details (SAVE THESE!)</h4>
              <div className="warning-box">
                ⚠️ <strong>Important:</strong> Save these values securely. You
                need them to decrypt the file!
              </div>
              <div className="result-grid">
                <div className="result-item">
                  <span className="result-label">Encryption Key:</span>
                  <code className="result-value-code">
                    {result.encryptionKey.substring(0, 32)}...
                  </code>
                  <button
                    className="btn-copy"
                    onClick={() => copyToClipboard(result.encryptionKey)}
                  >
                    📋
                  </button>
                </div>
                <div className="result-item">
                  <span className="result-label">
                    IV (Initialization Vector):
                  </span>
                  <code className="result-value-code">{result.iv}</code>
                  <button
                    className="btn-copy"
                    onClick={() => copyToClipboard(result.iv)}
                  >
                    📋
                  </button>
                </div>
                <div className="result-item">
                  <span className="result-label">Keyword Hash:</span>
                  <code className="result-value-code">
                    {result.keywordHash.substring(0, 32)}...
                  </code>
                  <button
                    className="btn-copy"
                    onClick={() => copyToClipboard(result.keywordHash)}
                  >
                    📋
                  </button>
                </div>
              </div>
            </div>

            <div className="result-section">
              <h4>⛓️ IPFS & Blockchain</h4>
              <div className="result-grid">
                <div className="result-item">
                  <span className="result-label">IPFS CID:</span>
                  <code className="result-value-code">{result.ipfsCID}</code>
                  <button
                    className="btn-copy"
                    onClick={() => copyToClipboard(result.ipfsCID)}
                  >
                    📋
                  </button>
                </div>
                <div className="result-item">
                  <span className="result-label">Transaction Hash:</span>
                  <code className="result-value-code">
                    {result.transactionHash}
                  </code>
                  <button
                    className="btn-copy"
                    onClick={() => copyToClipboard(result.transactionHash)}
                  >
                    📋
                  </button>
                </div>
                <div className="result-item">
                  <span className="result-label">Block Number:</span>
                  <span className="result-value">#{result.blockNumber}</span>
                </div>
              </div>
            </div>

            <div className="result-section">
              <h4>⚡ Performance Metrics</h4>
              <div className="result-grid">
                <div className="result-item">
                  <span className="result-label">Encryption Time:</span>
                  <span className="result-value">
                    {result.encryptionTime}ms
                  </span>
                </div>
                <div className="result-item">
                  <span className="result-label">IPFS Upload Time:</span>
                  <span className="result-value">
                    {result.ipfsUploadTime}ms
                  </span>
                </div>
                <div className="result-item">
                  <span className="result-label">Total Time:</span>
                  <span className="result-value">{result.totalTime}ms</span>
                </div>
                <div className="result-item">
                  <span className="result-label">Gas Used:</span>
                  <span className="result-value">{result.gasUsed}</span>
                </div>
                <div className="result-item">
                  <span className="result-label">Gas Cost:</span>
                  <span className="result-value">{result.gasCost} ETH</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="upload-info">
        <h3>🔒 How It Works</h3>
        <ol className="info-list">
          <li>
            <strong>File Selection:</strong> Choose the file you want to share
            securely
          </li>
          <li>
            <strong>Encryption:</strong> File is encrypted locally using
            AES-256-CBC before upload
          </li>
          <li>
            <strong>Keyword Hashing:</strong> Keywords are hashed with SHA-256
            for searchable encryption
          </li>
          <li>
            <strong>IPFS Upload:</strong> Encrypted file is uploaded to IPFS
            decentralized storage
          </li>
          <li>
            <strong>Blockchain Storage:</strong> Metadata and IPFS CID are
            stored on Ethereum blockchain
          </li>
          <li>
            <strong>Access Control:</strong> Only authorized users can access
            the file via smart contract
          </li>
        </ol>
      </div>
    </div>
  );
};

export default FileUpload;
