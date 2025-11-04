import React, { useState } from "react";
import "./FileSearch.css";
import { searchFile, getFileMetadata, getEncryptedKeys } from "../utils/web3";
import {
  generateKeywordHash,
  decryptFile,
  downloadFile,
} from "../utils/encryption";
import { retrieveEncryptedFile } from "../utils/fileStorage";
import {
  retrieveUserKeys,
  decryptFileKeyForUser,
} from "../utils/keyManagement";

const FileSearch = ({ contract, account }) => {
  const [keyword, setKeyword] = useState("");
  const [searching, setSearching] = useState(false);
  const [results, setResults] = useState([]);
  const [resultsMetadata, setResultsMetadata] = useState({});
  const [error, setError] = useState(null);
  const [searchPerformed, setSearchPerformed] = useState(false);
  const [searchTime, setSearchTime] = useState(0);
  const [downloading, setDownloading] = useState(false);

  const handleSearch = async () => {
    if (!keyword.trim()) {
      setError("Please enter a keyword to search");
      return;
    }

    try {
      setSearching(true);
      setError(null);
      setSearchPerformed(false);

      const startTime = Date.now();

      // Generate keyword hash
      const keywordHash = await generateKeywordHash(keyword.trim());
      console.log("Search keyword hash:", keywordHash);

      // Search on blockchain
      const receipt = await searchFile(keywordHash);

      // Extract results from events
      let fileCIDs = [];
      if (receipt.events && receipt.events.FileSearched) {
        // Parse the event to get results
        // Note: The actual implementation depends on how events are returned
        console.log("Search event:", receipt.events.FileSearched);
      }

      // For demo purposes, we'll try to get results from return value
      // In production, you might need to call a view function instead
      try {
        // Try to call the view function directly (doesn't cost gas)
        const searchResults = await contract.methods
          .searchFile(keywordHash)
          .call({ from: account });
        fileCIDs = searchResults || [];
      } catch (viewErr) {
        console.warn("Could not call view function:", viewErr);
        fileCIDs = [];
      }

      setResults(fileCIDs);

      // Load metadata for each result
      const metadata = {};
      for (const cid of fileCIDs) {
        try {
          const meta = await getFileMetadata(cid);
          metadata[cid] = meta;
        } catch (err) {
          console.error(`Failed to load metadata for ${cid}:`, err);
        }
      }
      setResultsMetadata(metadata);

      const endTime = Date.now();
      setSearchTime(endTime - startTime);
      setSearchPerformed(true);

      console.log(
        `Search completed in ${endTime - startTime}ms, found ${fileCIDs.length} results`,
      );
    } catch (err) {
      console.error("Search failed:", err);
      setError(`Search failed: ${err.message}`);
      setResults([]);
      setResultsMetadata({});
    } finally {
      setSearching(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      handleSearch();
    }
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

  const handleDownload = async (cid) => {
    try {
      setDownloading(true);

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
      setDownloading(false);
    }
  };

  return (
    <div className="file-search">
      <div className="search-header">
        <h2>🔍 Search Encrypted Files</h2>
        <p>
          Search for files using keywords with searchable encryption (SHA-256
          trapdoor)
        </p>
      </div>

      <div className="search-container">
        <div className="search-box">
          <div className="search-input-group">
            <input
              type="text"
              className="search-input"
              placeholder="Enter keyword to search..."
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              onKeyPress={handleKeyPress}
              disabled={searching}
            />
            <button
              className="btn btn-primary search-button"
              onClick={handleSearch}
              disabled={searching || !keyword.trim()}
            >
              {searching ? "⏳ Searching..." : "🔍 Search"}
            </button>
          </div>

          {error && (
            <div className="alert alert-error">
              <strong>❌ Error:</strong> {error}
            </div>
          )}

          {searchPerformed && !error && (
            <div className="search-info">
              <p>
                Found <strong>{results.length}</strong> file(s) matching keyword
                "<strong>{keyword}</strong>"
                {searchTime > 0 && ` in ${searchTime}ms`}
              </p>
            </div>
          )}
        </div>

        {searchPerformed && results.length === 0 && !error && (
          <div className="no-results">
            <div className="no-results-icon">🔎</div>
            <h3>No files found</h3>
            <p>No files match the keyword "{keyword}"</p>
            <p className="hint">
              Try searching with different keywords. Remember that keywords are
              case-insensitive.
            </p>
          </div>
        )}

        {results.length > 0 && (
          <div className="search-results">
            <h3>Search Results ({results.length})</h3>
            <div className="results-grid">
              {results.map((cid) => {
                const metadata = resultsMetadata[cid];
                if (!metadata) {
                  return (
                    <div key={cid} className="result-card loading-card">
                      <div className="spinner-small"></div>
                      <p>Loading metadata...</p>
                    </div>
                  );
                }

                const isOwner =
                  metadata.uploader.toLowerCase() === account.toLowerCase();

                return (
                  <div key={cid} className="result-card">
                    <div className="result-card-header">
                      <div className="result-icon">📄</div>
                      <div className="result-title">
                        <h4>{metadata.fileName || "Untitled"}</h4>
                        {isOwner && (
                          <span className="owner-badge">Your File</span>
                        )}
                      </div>
                    </div>

                    <div className="result-details">
                      <div className="detail-row">
                        <span className="detail-label">IPFS CID:</span>
                        <code className="detail-value">
                          {cid.substring(0, 20)}...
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
                          {metadata.fileHash.substring(0, 20)}...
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
                          {metadata.keywordHash.substring(0, 20)}...
                        </code>
                      </div>
                    </div>

                    <div className="result-actions">
                      <button
                        className="btn btn-primary btn-small"
                        onClick={() => handleDownload(cid)}
                        disabled={downloading}
                      >
                        {downloading ? "⏳ Downloading..." : "📥 Download"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <div className="search-info-section">
        <h3>🔐 How Searchable Encryption Works</h3>
        <div className="info-grid">
          <div className="info-card">
            <div className="info-icon">1️⃣</div>
            <div className="info-content">
              <h4>Keyword Hashing</h4>
              <p>
                When uploading, keywords are hashed using SHA-256 and stored on
                the blockchain. The original keywords are never stored.
              </p>
            </div>
          </div>

          <div className="info-card">
            <div className="info-icon">2️⃣</div>
            <div className="info-content">
              <h4>Trapdoor Generation</h4>
              <p>
                When searching, your keyword is hashed with the same SHA-256
                algorithm to create a "trapdoor".
              </p>
            </div>
          </div>

          <div className="info-card">
            <div className="info-icon">3️⃣</div>
            <div className="info-content">
              <h4>Secure Matching</h4>
              <p>
                The smart contract compares the trapdoor hash with stored hashes
                to find matches, without revealing the actual keywords.
              </p>
            </div>
          </div>

          <div className="info-card">
            <div className="info-icon">4️⃣</div>
            <div className="info-content">
              <h4>Access Control</h4>
              <p>
                Even if a file is found, you can only access it if you have been
                granted permission by the file owner or administrator.
              </p>
            </div>
          </div>
        </div>

        <div className="security-note">
          <h4>🔒 Security Features</h4>
          <ul>
            <li>
              <strong>One-way hashing:</strong> Original keywords cannot be
              recovered from hashes
            </li>
            <li>
              <strong>Privacy-preserving:</strong> Search without revealing
              search terms to third parties
            </li>
            <li>
              <strong>Blockchain verification:</strong> All searches are
              recorded on-chain for transparency
            </li>
            <li>
              <strong>Case-insensitive:</strong> Keywords are normalized before
              hashing
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default FileSearch;
