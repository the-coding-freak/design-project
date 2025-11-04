import React, { useState, useEffect } from 'react';
import './Dashboard.css';
import { getStatistics, getPastEvents } from '../utils/web3';

const Dashboard = ({ contract, account, role }) => {
  const [stats, setStats] = useState({ fileCount: 0, userCount: 0 });
  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadDashboardData();
  }, [contract, account]);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Get statistics
      const statistics = await getStatistics();
      setStats(statistics);

      // Get recent events
      const events = await loadRecentEvents();
      setRecentActivity(events);

      setLoading(false);
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
      setError(err.message);
      setLoading(false);
    }
  };

  const loadRecentEvents = async () => {
    try {
      const allEvents = [];

      // Get recent file uploads
      const uploadEvents = await getPastEvents('FileUploaded', {
        fromBlock: 0,
        toBlock: 'latest'
      });

      uploadEvents.forEach(event => {
        allEvents.push({
          type: 'upload',
          data: event.returnValues,
          blockNumber: event.blockNumber,
          transactionHash: event.transactionHash,
          timestamp: new Date(parseInt(event.returnValues.timestamp) * 1000)
        });
      });

      // Get recent access grants
      const accessEvents = await getPastEvents('AccessGranted', {
        fromBlock: 0,
        toBlock: 'latest'
      });

      accessEvents.forEach(event => {
        allEvents.push({
          type: 'access',
          data: event.returnValues,
          blockNumber: event.blockNumber,
          transactionHash: event.transactionHash,
          timestamp: new Date(parseInt(event.returnValues.timestamp) * 1000)
        });
      });

      // Get recent user registrations
      const userEvents = await getPastEvents('UserRegistered', {
        fromBlock: 0,
        toBlock: 'latest'
      });

      userEvents.forEach(event => {
        allEvents.push({
          type: 'registration',
          data: event.returnValues,
          blockNumber: event.blockNumber,
          transactionHash: event.transactionHash,
          timestamp: new Date(parseInt(event.returnValues.timestamp) * 1000)
        });
      });

      // Sort by timestamp (most recent first)
      allEvents.sort((a, b) => b.timestamp - a.timestamp);

      // Return last 10 events
      return allEvents.slice(0, 10);
    } catch (err) {
      console.error('Failed to load events:', err);
      return [];
    }
  };

  const formatAddress = (address) => {
    return `${address.substring(0, 6)}...${address.substring(address.length - 4)}`;
  };

  const formatTimestamp = (timestamp) => {
    return timestamp.toLocaleString();
  };

  const getRoleIcon = (roleValue) => {
    switch (parseInt(roleValue)) {
      case 1:
        return '👑';
      case 2:
        return '📤';
      case 3:
        return '👁️';
      default:
        return '❓';
    }
  };

  const getRoleName = (roleValue) => {
    switch (parseInt(roleValue)) {
      case 1:
        return 'Administrator';
      case 2:
        return 'Uploader';
      case 3:
        return 'Viewer';
      default:
        return 'Unknown';
    }
  };

  const renderActivityItem = (activity, index) => {
    switch (activity.type) {
      case 'upload':
        return (
          <div key={index} className="activity-item upload-activity">
            <div className="activity-icon">📁</div>
            <div className="activity-content">
              <div className="activity-title">File Uploaded</div>
              <div className="activity-description">
                <strong>{activity.data.fileName}</strong> uploaded by{' '}
                <code>{formatAddress(activity.data.uploader)}</code>
              </div>
              <div className="activity-meta">
                {formatTimestamp(activity.timestamp)} | Block #{activity.blockNumber}
              </div>
            </div>
          </div>
        );

      case 'access':
        return (
          <div key={index} className="activity-item access-activity">
            <div className="activity-icon">🔑</div>
            <div className="activity-content">
              <div className="activity-title">Access Granted</div>
              <div className="activity-description">
                Access granted to <code>{formatAddress(activity.data.user)}</code> by{' '}
                <code>{formatAddress(activity.data.grantedBy)}</code>
              </div>
              <div className="activity-meta">
                {formatTimestamp(activity.timestamp)} | Block #{activity.blockNumber}
              </div>
            </div>
          </div>
        );

      case 'registration':
        return (
          <div key={index} className="activity-item registration-activity">
            <div className="activity-icon">{getRoleIcon(activity.data.role)}</div>
            <div className="activity-content">
              <div className="activity-title">User Registered</div>
              <div className="activity-description">
                <code>{formatAddress(activity.data.userAddress)}</code> registered as{' '}
                <strong>{getRoleName(activity.data.role)}</strong>
              </div>
              <div className="activity-meta">
                {formatTimestamp(activity.timestamp)} | Block #{activity.blockNumber}
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  if (loading) {
    return (
      <div className="dashboard">
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard">
        <div className="error-container">
          <h3>Error loading dashboard</h3>
          <p>{error}</p>
          <button className="btn btn-primary" onClick={loadDashboardData}>
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h2>Dashboard</h2>
        <button className="btn btn-secondary" onClick={loadDashboardData}>
          🔄 Refresh
        </button>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">📊</div>
          <div className="stat-content">
            <div className="stat-value">{stats.fileCount}</div>
            <div className="stat-label">Total Files</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">👥</div>
          <div className="stat-content">
            <div className="stat-value">{stats.userCount}</div>
            <div className="stat-label">Total Users</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">🔐</div>
          <div className="stat-content">
            <div className="stat-value">AES-256</div>
            <div className="stat-label">Encryption</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">⛓️</div>
          <div className="stat-content">
            <div className="stat-value">IPFS</div>
            <div className="stat-label">Storage</div>
          </div>
        </div>
      </div>

      <div className="dashboard-section">
        <h3>Recent Activity</h3>
        <div className="activity-feed">
          {recentActivity.length > 0 ? (
            recentActivity.map((activity, index) => renderActivityItem(activity, index))
          ) : (
            <div className="no-activity">
              <p>No recent activity</p>
            </div>
          )}
        </div>
      </div>

      <div className="dashboard-section">
        <h3>Your Account</h3>
        <div className="account-details">
          <div className="detail-row">
            <span className="detail-label">Address:</span>
            <code className="detail-value">{account}</code>
          </div>
          <div className="detail-row">
            <span className="detail-label">Role:</span>
            <span className="detail-value">
              {role === 1 && '👑 Administrator'}
              {role === 2 && '📤 Uploader'}
              {role === 3 && '👁️ Viewer'}
            </span>
          </div>
        </div>
      </div>

      <div className="dashboard-section">
        <h3>System Features</h3>
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">🔒</div>
            <div className="feature-title">End-to-End Encryption</div>
            <div className="feature-description">
              Files are encrypted with AES-256-CBC before upload
            </div>
          </div>

          <div className="feature-card">
            <div className="feature-icon">🔍</div>
            <div className="feature-title">Searchable Encryption</div>
            <div className="feature-description">
              Search encrypted files using SHA-256 keyword hashing
            </div>
          </div>

          <div className="feature-card">
            <div className="feature-icon">⛓️</div>
            <div className="feature-title">Blockchain Security</div>
            <div className="feature-description">
              Metadata stored immutably on Ethereum blockchain
            </div>
          </div>

          <div className="feature-card">
            <div className="feature-icon">🌐</div>
            <div className="feature-title">IPFS Storage</div>
            <div className="feature-description">
              Decentralized file storage with content addressing
            </div>
          </div>

          <div className="feature-card">
            <div className="feature-icon">👤</div>
            <div className="feature-title">Role-Based Access</div>
            <div className="feature-description">
              Smart contract enforced access control
            </div>
          </div>

          <div className="feature-card">
            <div className="feature-icon">🔑</div>
            <div className="feature-title">MetaMask Integration</div>
            <div className="feature-description">
              Secure wallet-based authentication
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
