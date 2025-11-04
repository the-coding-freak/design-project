import React, { useState, useEffect } from 'react';
import { initializeUserKeys, hasUserKeys, retrieveUserKeys } from '../utils/keyManagement';
import './KeyInitializer.css';

const KeyInitializer = ({ account, onKeysReady }) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [keyStatus, setKeyStatus] = useState('checking');
  const [showBackup, setShowBackup] = useState(false);
  const [publicKey, setPublicKey] = useState('');
  const [privateKey, setPrivateKey] = useState('');

  useEffect(() => {
    if (account) {
      checkAndInitializeKeys();
    }
  }, [account]);

  const checkAndInitializeKeys = async () => {
    try {
      setLoading(true);
      setError(null);
      setKeyStatus('checking');

      // Check if user already has keys
      if (hasUserKeys(account)) {
        console.log('User keys already exist');
        const keys = retrieveUserKeys(account);
        setPublicKey(keys.publicKey);
        setPrivateKey(keys.privateKey);
        setKeyStatus('ready');
        setLoading(false);
        if (onKeysReady) {
          onKeysReady(keys);
        }
        return;
      }

      // Generate new keys
      setKeyStatus('generating');
      console.log('Generating new RSA key pair for user:', account);

      const keys = await initializeUserKeys(account);

      setPublicKey(keys.publicKey);
      setPrivateKey(keys.privateKey);
      setKeyStatus('ready');
      setShowBackup(true); // Show backup prompt for new keys
      setLoading(false);

      console.log('Keys generated successfully');

      if (onKeysReady) {
        onKeysReady(keys);
      }
    } catch (err) {
      console.error('Failed to initialize keys:', err);
      setError(err.message);
      setKeyStatus('error');
      setLoading(false);
    }
  };

  const handleBackupKeys = () => {
    // Create backup text
    const backupData = {
      address: account,
      publicKey: publicKey,
      privateKey: privateKey,
      timestamp: new Date().toISOString(),
      warning: 'KEEP THIS PRIVATE! Anyone with your private key can decrypt your files!'
    };

    const backupText = JSON.stringify(backupData, null, 2);

    // Download as file
    const blob = new Blob([backupText], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `secureshare_keys_${account.substring(0, 8)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    alert('✅ Keys backed up successfully!\n\nStore this file in a secure location. You will need it to decrypt your files if you change browsers or clear your data.');
    setShowBackup(false);
  };

  const handleSkipBackup = () => {
    if (window.confirm('⚠️ Are you sure you want to skip backing up your keys?\n\nWithout a backup, you will lose access to your encrypted files if you clear browser data or switch devices.')) {
      setShowBackup(false);
    }
  };

  const copyToClipboard = (text, label) => {
    navigator.clipboard.writeText(text);
    alert(`${label} copied to clipboard!`);
  };

  if (loading && keyStatus !== 'ready') {
    return (
      <div className="key-initializer-overlay">
        <div className="key-initializer-modal">
          <div className="key-init-icon">🔐</div>
          <h2>
            {keyStatus === 'checking' && '🔍 Checking Encryption Keys...'}
            {keyStatus === 'generating' && '⚙️ Generating Encryption Keys...'}
          </h2>
          <p>
            {keyStatus === 'checking' && 'Verifying your RSA key pair...'}
            {keyStatus === 'generating' && 'Creating your 2048-bit RSA key pair for secure file sharing...'}
          </p>
          <div className="spinner"></div>
          <p className="hint">This may take a few seconds</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="key-initializer-overlay">
        <div className="key-initializer-modal error">
          <div className="key-init-icon">❌</div>
          <h2>Key Initialization Failed</h2>
          <p className="error-message">{error}</p>
          <button className="btn btn-primary" onClick={checkAndInitializeKeys}>
            🔄 Try Again
          </button>
        </div>
      </div>
    );
  }

  if (showBackup) {
    return (
      <div className="key-initializer-overlay">
        <div className="key-initializer-modal backup">
          <div className="key-init-icon">🔑</div>
          <h2>✅ Keys Generated Successfully!</h2>

          <div className="backup-warning">
            <strong>⚠️ IMPORTANT: Backup Your Private Key!</strong>
            <p>
              Your RSA key pair has been generated. Your private key is stored in your browser,
              but you should create a backup in case you clear browser data or switch devices.
            </p>
          </div>

          <div className="key-display">
            <div className="key-section">
              <label>Public Key (can be shared):</label>
              <textarea
                readOnly
                value={publicKey.substring(0, 100) + '...'}
                rows={3}
              />
              <button
                className="btn-copy-small"
                onClick={() => copyToClipboard(publicKey, 'Public key')}
              >
                📋 Copy Public Key
              </button>
            </div>

            <div className="key-section private">
              <label>Private Key (KEEP SECRET!):</label>
              <textarea
                readOnly
                value={privateKey.substring(0, 100) + '...'}
                rows={3}
              />
              <button
                className="btn-copy-small"
                onClick={() => copyToClipboard(privateKey, 'Private key')}
              >
                📋 Copy Private Key
              </button>
            </div>
          </div>

          <div className="backup-actions">
            <button className="btn btn-primary" onClick={handleBackupKeys}>
              💾 Download Backup File
            </button>
            <button className="btn btn-secondary" onClick={handleSkipBackup}>
              Skip (Not Recommended)
            </button>
          </div>

          <div className="security-notes">
            <h4>🔒 Security Notes:</h4>
            <ul>
              <li>Your private key is stored locally in your browser</li>
              <li>Never share your private key with anyone</li>
              <li>Anyone with your private key can decrypt your files</li>
              <li>Store your backup in a secure location (password manager, encrypted drive, etc.)</li>
            </ul>
          </div>
        </div>
      </div>
    );
  }

  // Keys are ready, don't show anything
  return null;
};

export default KeyInitializer;
