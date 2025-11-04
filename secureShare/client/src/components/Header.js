import React from 'react';
import './Header.css';

const Header = ({ account, role, roleNames, isConnected, onConnect, currentView, onNavigate }) => {
  const formatAddress = (address) => {
    if (!address) return '';
    return `${address.substring(0, 6)}...${address.substring(address.length - 4)}`;
  };

  const getRoleBadgeClass = (roleValue) => {
    switch (roleValue) {
      case 1:
        return 'badge-admin';
      case 2:
        return 'badge-uploader';
      case 3:
        return 'badge-viewer';
      default:
        return 'badge-none';
    }
  };

  return (
    <header className="app-header">
      <div className="header-container">
        <div className="header-left">
          <h1 className="app-title">
            <span className="icon">🔐</span>
            SecureShare
          </h1>
          <span className="app-subtitle">Blockchain File Sharing</span>
        </div>

        {isConnected && account && role > 0 && (
          <nav className="header-nav">
            <button
              className={`nav-btn ${currentView === 'dashboard' ? 'active' : ''}`}
              onClick={() => onNavigate('dashboard')}
            >
              Dashboard
            </button>

            {(role === 1 || role === 2) && (
              <button
                className={`nav-btn ${currentView === 'upload' ? 'active' : ''}`}
                onClick={() => onNavigate('upload')}
              >
                Upload File
              </button>
            )}

            <button
              className={`nav-btn ${currentView === 'myfiles' ? 'active' : ''}`}
              onClick={() => onNavigate('myfiles')}
            >
              My Files
            </button>

            <button
              className={`nav-btn ${currentView === 'shared' ? 'active' : ''}`}
              onClick={() => onNavigate('shared')}
            >
              Shared Files
            </button>

            <button
              className={`nav-btn ${currentView === 'search' ? 'active' : ''}`}
              onClick={() => onNavigate('search')}
            >
              Search
            </button>

            {role === 1 && (
              <button
                className={`nav-btn ${currentView === 'admin' ? 'active' : ''}`}
                onClick={() => onNavigate('admin')}
              >
                Admin Panel
              </button>
            )}
          </nav>
        )}

        <div className="header-right">
          {isConnected && account ? (
            <div className="wallet-info">
              <span className={`role-badge ${getRoleBadgeClass(role)}`}>
                {roleNames[role]}
              </span>
              <div className="account-badge">
                <span className="account-icon">👤</span>
                <span className="account-address">{formatAddress(account)}</span>
              </div>
              <span className="connection-status connected">●</span>
            </div>
          ) : (
            <button className="connect-wallet-btn" onClick={onConnect}>
              Connect Wallet
            </button>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
