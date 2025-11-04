import React, { useState, useEffect } from "react";
import "./FileList.css";
import {
  getMyFiles,
  getSharedFiles,
  getFileMetadata,
  grantAccessWithKeys,
  revokeAccess,
  hasAccess,
  getEncryptedKeys,
  getUserPublicKey,
} from "../utils/web3";
import { retrieveEncryptedFile } from "../utils/fileStorage";
import { decryptFile, downloadFile } from "../utils/encryption";
import {
  retrieveUserKeys,
  decryptFileKeyForUser,
  encryptFileKeyForUser,
} from "../utils/keyManagement";

const FileList = ({ contract, account, mode }) => {
  const [files, setFiles] = useState([]);
  const [filesMetadata, setFilesMetadata] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [showAccessModal, setShowAccessModal] = useState(false);
  const [grantAddress, setGrantAddress] = useState("");
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    loadFiles();
  }, [contract, account, mode]);

  const loadFiles = async () => {
    try {
      setLoading(true);
      setError(null);

      let fileCIDs = [];
      if (mode === "my") {
        fileCIDs = await getMyFiles();
      } else if (mode === "shared") {
        fileCIDs = await getSharedFiles();
      }

      setFiles(fileCIDs);

      // Load metadata for each file
      const metadata = {};
      for (const cid of fileCIDs) {
        try {
          const meta = await getFileMetadata(cid);
          metadata[cid] = meta;
        } catch (err) {
          console.error(`Failed to load metadata for ${cid}:`, err);
        }
      }
      setFilesMetadata(metadata);

      setLoading(false);
    } catch (err) {
      console.error("Failed to load files:", err);
      setError(err.message);
      setLoading(false);
    }
  };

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
        myKeys.privateKey,
      );

      // Step 3: Get recipient's public key from blockchain
      console.log("Fetching recipient's public key...");
      const recipientPublicKey = await getUserPublicKey(grantAddress);

      if (!recipientPublicKey || recipientPublicKey === "") {
        throw new Error(
          "Recipient has no public key registered. They must connect to SecureShare at least once to generate keys.",
        );
      }

      // Step 4: Re-encrypt file keys with recipient's public key
      console.log("Re-encrypting file keys for recipient...");
      const recipientEncryptedKeys = await encryptFileKeyForUser(
        decryptedFileKeys.key,
        decryptedFileKeys.iv,
        recipientPublicKey,
      );

      // Step 5: Grant access with re-encrypted keys
      console.log("Granting access on blockchain...");
      await grantAccessWithKeys(
        grantAddress,
        selectedFile,
        recipientEncryptedKeys.encryptedKey,
        recipientEncryptedKeys.encryptedIV,
      );

      alert(
        `✅ Access granted successfully!\n\nUser ${grantAddress} can now decrypt and download this file using their private key.`,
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

  const handleRevokeAccess = async (cid, userAddress) => {
    if (
      !window.confirm(
        `Are you sure you want to revoke access for ${userAddress}?`,
      )
    ) {
      return;
    }

    try {
      setProcessing(true);
      await revokeAccess(userAddress, cid);
      alert("Access revoked successfully!");
    } catch (err) {
      console.error("Failed to revoke access:", err);
      alert(`Failed to revoke access: ${err.message}`);
    } finally {
      setProcessing(false);
    }
  };

  const handleDownload = async (cid) => {
    try {
      setProcessing(true);

      console.log("Starting secure download process...");

      // Step 1: Get user's RSA keys
      const userKeys = retrieveUserKeys(account);
      if (!userKeys) {
        alert(
          "❌ Error: No RSA keys found.\n\nPlease refresh the page to initialize your encryption keys.",
        );
        return;
      }

      // Step 2: Get encrypted keys from blockchain
      console.log("Retrieving encrypted keys from blockchain...");
      const encryptedKeys = await getEncryptedKeys(cid);

      if (!encryptedKeys.encryptedKey || !encryptedKeys.encryptedIV) {
        alert(
          "❌ Error: No encrypted keys found on blockchain.\n\nThis file may have been uploaded with an older version of the system.",
        );
        return;
      }

      // Step 3: Decrypt file keys using RSA private key
      console.log("Decrypting file keys with RSA private key...");
      const decryptedKeys = await decryptFileKeyForUser(
        encryptedKeys.encryptedKey,
        encryptedKeys.encryptedIV,
        userKeys.privateKey,
      );

      console.log("File keys decrypted successfully");

      // Step 4: Retrieve encrypted file from storage
      const fileData = retrieveEncryptedFile(cid);
      if (!fileData) {
        alert(
          "❌ Error: Encrypted file not found in local storage.\n\nThe file may have been uploaded from a different browser or device.",
        );
        return;
      }

      // Step 5: Decrypt file with AES key
      console.log("Decrypting file with AES-256...");
      const decryptedBuffer = await decryptFile(
        fileData.encryptedBuffer,
        decryptedKeys.key,
        decryptedKeys.iv,
      );

      // Step 6: Download decrypted file
      const fileName = fileData.metadata.fileName || "downloaded_file";
      const mimeType = fileData.metadata.fileType || "application/octet-stream";

      downloadFile(decryptedBuffer, fileName, mimeType);

      console.log(
        `✅ File "${fileName}" decrypted and downloaded successfully`,
      );
      alert(
        `✅ Success!\n\nFile "${fileName}" has been decrypted and downloaded.\n\n🔐 Security: Your private RSA key was used to decrypt the file's encryption keys.`,
      );
    } catch (err) {
      console.error("Download failed:", err);
      alert(
        `❌ Download failed: ${err.message}\n\nPossible reasons:\n- You don't have access to this file\n- Your private key is missing or incorrect\n- The file was encrypted with a different key`,
      );
    } finally {
      setProcessing(false);
    }
  };

  const openAccessModal = (cid) => {
    setSelectedFile(cid);
    setShowAccessModal(true);
  };

  const closeAccessModal = () => {
    setShowAccessModal(false);
    setSelectedFile(null);
    setGrantAddress("");
  };

  const formatAddress = (address) => {
    if (!address) return "";
    return `${address.substring(0, 6)}...${address.substring(address.length - 4)}`;
  };

  const formatTimestamp = (timestamp) => {
    const date = new Date(parseInt(timestamp) * 1000);
    return date.toLocaleString();
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    alert("Copied to clipboard!");
  };

  if (loading) {
    return (
      <div className="file-list">
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Loading files...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="file-list">
        <div className="error-container">
          <h3>Error loading files</h3>
          <p>{error}</p>
          <button className="btn btn-primary" onClick={loadFiles}>
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="file-list">
      <div className="file-list-header">
        <h2>{mode === "my" ? "📁 My Files" : "🔗 Shared with Me"}</h2>
        <button className="btn btn-secondary" onClick={loadFiles}>
          🔄 Refresh
        </button>
      </div>

      {files.length === 0 ? (
        <div className="no-files">
          <div className="no-files-icon">📭</div>
          <h3>No files found</h3>
          <p>
            {mode === "my"
              ? "You haven't uploaded any files yet."
              : "No files have been shared with you yet."}
          </p>
        </div>
      ) : (
        <div className="files-grid">
          {files.map((cid) => {
            const metadata = filesMetadata[cid];
            if (!metadata) return null;

            const isOwner =
              metadata.uploader.toLowerCase() === account.toLowerCase();

            return (
              <div key={cid} className="file-card">
                <div className="file-card-header">
                  <div className="file-icon">📄</div>
                  <div className="file-title">
                    <h4>{metadata.fileName || "Untitled"}</h4>
                    {isOwner && <span className="owner-badge">Owner</span>}
                  </div>
                </div>

                <div className="file-details">
                  <div className="detail-row">
                    <span className="detail-label">IPFS CID:</span>
                    <code className="detail-value">
                      {cid.substring(0, 16)}...
                    </code>
                    <button
                      className="btn-copy-small"
                      onClick={() => copyToClipboard(cid)}
                      title="Copy CID"
                    >
                      📋
                    </button>
                  </div>

                  <div className="detail-row">
                    <span className="detail-label">File Hash:</span>
                    <code className="detail-value">
                      {metadata.fileHash.substring(0, 16)}...
                    </code>
                    <button
                      className="btn-copy-small"
                      onClick={() => copyToClipboard(metadata.fileHash)}
                      title="Copy hash"
                    >
                      📋
                    </button>
                  </div>

                  <div className="detail-row">
                    <span className="detail-label">Uploader:</span>
                    <code className="detail-value">
                      {formatAddress(metadata.uploader)}
                    </code>
                  </div>

                  <div className="detail-row">
                    <span className="detail-label">Uploaded:</span>
                    <span className="detail-value">
                      {formatTimestamp(metadata.timestamp)}
                    </span>
                  </div>

                  <div className="detail-row">
                    <span className="detail-label">Keyword Hash:</span>
                    <code className="detail-value">
                      {metadata.keywordHash.substring(0, 16)}...
                    </code>
                  </div>
                </div>

                <div className="file-actions">
                  <button
                    className="btn btn-primary btn-small"
                    onClick={() => handleDownload(cid)}
                  >
                    📥 Download
                  </button>

                  {isOwner && (
                    <button
                      className="btn btn-secondary btn-small"
                      onClick={() => openAccessModal(cid)}
                      disabled={processing}
                    >
                      🔑 Grant Access
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Access Grant Modal */}
      {showAccessModal && (
        <div className="modal-overlay" onClick={closeAccessModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>🔑 Grant Access</h3>
              <button className="modal-close" onClick={closeAccessModal}>
                ✕
              </button>
            </div>

            <div className="modal-body">
              <p>Grant access to this file to another user:</p>
              <div className="form-group">
                <label htmlFor="grant-address">User Address:</label>
                <input
                  id="grant-address"
                  type="text"
                  className="form-input"
                  placeholder="0x..."
                  value={grantAddress}
                  onChange={(e) => setGrantAddress(e.target.value)}
                  disabled={processing}
                />
              </div>

              <div className="info-box">
                <strong>File:</strong>{" "}
                {selectedFile && selectedFile.substring(0, 20)}...
              </div>
            </div>

            <div className="modal-footer">
              <button
                className="btn btn-secondary"
                onClick={closeAccessModal}
                disabled={processing}
              >
                Cancel
              </button>
              <button
                className="btn btn-primary"
                onClick={handleGrantAccess}
                disabled={processing}
              >
                {processing ? "⏳ Processing..." : "✓ Grant Access"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FileList;
