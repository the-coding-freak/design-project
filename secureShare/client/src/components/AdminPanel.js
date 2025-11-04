import React, { useState, useEffect } from "react";
import "./AdminPanel.css";
import {
  registerUserWithKey,
  changeUserRole,
  getUserInfo,
  getStatistics,
  getPastEvents,
} from "../utils/web3";
import { isValidAddress, formatAddress } from "../utils/web3";

const AdminPanel = ({ contract, account, onRefresh }) => {
  const [newUserAddress, setNewUserAddress] = useState("");
  const [newUserRole, setNewUserRole] = useState("2");
  const [changeRoleAddress, setChangeRoleAddress] = useState("");
  const [changeRoleValue, setChangeRoleValue] = useState("2");
  const [registeredUsers, setRegisteredUsers] = useState([]);
  const [stats, setStats] = useState({ fileCount: 0, userCount: 0 });
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [loading, setLoading] = useState(true);

  const roleOptions = [
    { value: "1", label: "Administrator", icon: "👑" },
    { value: "2", label: "Uploader", icon: "📤" },
    { value: "3", label: "Viewer", icon: "👁️" },
  ];

  useEffect(() => {
    loadAdminData();
  }, [contract, account]);

  const loadAdminData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Get statistics
      const statistics = await getStatistics();
      setStats(statistics);

      // Get registered users from events
      const userEvents = await getPastEvents("UserRegistered", {
        fromBlock: 0,
        toBlock: "latest",
      });

      const users = userEvents.map((event) => ({
        address: event.returnValues.userAddress,
        role: parseInt(event.returnValues.role),
        timestamp: new Date(parseInt(event.returnValues.timestamp) * 1000),
        blockNumber: event.blockNumber,
      }));

      setRegisteredUsers(users);
      setLoading(false);
    } catch (err) {
      console.error("Failed to load admin data:", err);
      setError(err.message);
      setLoading(false);
    }
  };

  const handleRegisterUser = async () => {
    setError(null);
    setSuccess(null);

    if (!newUserAddress.trim()) {
      setError("Please enter a valid address");
      return;
    }

    if (!isValidAddress(newUserAddress)) {
      setError("Invalid Ethereum address format");
      return;
    }

    try {
      setProcessing(true);
      // Register user with empty public key - user will update when they connect
      const receipt = await registerUserWithKey(
        newUserAddress,
        parseInt(newUserRole),
        "",
      );

      setSuccess(
        `User registered successfully! Transaction: ${receipt.transactionHash}`,
      );
      setNewUserAddress("");
      setNewUserRole("2");

      // Reload admin data
      await loadAdminData();
      if (onRefresh) onRefresh();

      console.log("User registered:", receipt);
    } catch (err) {
      console.error("Registration failed:", err);
      setError(`Registration failed: ${err.message}`);
    } finally {
      setProcessing(false);
    }
  };

  const handleChangeRole = async () => {
    setError(null);
    setSuccess(null);

    if (!changeRoleAddress.trim()) {
      setError("Please enter a valid address");
      return;
    }

    if (!isValidAddress(changeRoleAddress)) {
      setError("Invalid Ethereum address format");
      return;
    }

    try {
      setProcessing(true);
      const receipt = await changeUserRole(
        changeRoleAddress,
        parseInt(changeRoleValue),
      );

      setSuccess(
        `User role changed successfully! Transaction: ${receipt.transactionHash}`,
      );
      setChangeRoleAddress("");
      setChangeRoleValue("2");

      // Reload admin data
      await loadAdminData();
      if (onRefresh) onRefresh();

      console.log("Role changed:", receipt);
    } catch (err) {
      console.error("Role change failed:", err);
      setError(`Role change failed: ${err.message}`);
    } finally {
      setProcessing(false);
    }
  };

  const getRoleName = (roleValue) => {
    const role = roleOptions.find((r) => r.value === String(roleValue));
    return role ? role.label : "Unknown";
  };

  const getRoleIcon = (roleValue) => {
    const role = roleOptions.find((r) => r.value === String(roleValue));
    return role ? role.icon : "❓";
  };

  const getRoleBadgeClass = (roleValue) => {
    switch (roleValue) {
      case 1:
        return "role-badge-admin";
      case 2:
        return "role-badge-uploader";
      case 3:
        return "role-badge-viewer";
      default:
        return "role-badge-none";
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    alert("Copied to clipboard!");
  };

  if (loading) {
    return (
      <div className="admin-panel">
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Loading admin panel...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-panel">
      <div className="admin-header">
        <h2>👑 Administrator Panel</h2>
        <button className="btn btn-secondary" onClick={loadAdminData}>
          🔄 Refresh
        </button>
      </div>

      {error && (
        <div className="alert alert-error">
          <strong>❌ Error:</strong> {error}
        </div>
      )}

      {success && (
        <div className="alert alert-success">
          <strong>✅ Success:</strong> {success}
        </div>
      )}

      <div className="admin-stats">
        <div className="stat-card">
          <div className="stat-icon">👥</div>
          <div className="stat-content">
            <div className="stat-value">{stats.userCount}</div>
            <div className="stat-label">Total Users</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">📊</div>
          <div className="stat-content">
            <div className="stat-value">{stats.fileCount}</div>
            <div className="stat-label">Total Files</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">👑</div>
          <div className="stat-content">
            <div className="stat-value">
              {registeredUsers.filter((u) => u.role === 1).length}
            </div>
            <div className="stat-label">Administrators</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">📤</div>
          <div className="stat-content">
            <div className="stat-value">
              {registeredUsers.filter((u) => u.role === 2).length}
            </div>
            <div className="stat-label">Uploaders</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">👁️</div>
          <div className="stat-content">
            <div className="stat-value">
              {registeredUsers.filter((u) => u.role === 3).length}
            </div>
            <div className="stat-label">Viewers</div>
          </div>
        </div>
      </div>

      <div className="admin-section">
        <h3>➕ Register New User</h3>
        <div className="admin-form">
          <div className="form-group">
            <label htmlFor="new-user-address">User Address:</label>
            <input
              id="new-user-address"
              type="text"
              className="form-input"
              placeholder="0x..."
              value={newUserAddress}
              onChange={(e) => setNewUserAddress(e.target.value)}
              disabled={processing}
            />
          </div>

          <div className="form-group">
            <label htmlFor="new-user-role">Role:</label>
            <select
              id="new-user-role"
              className="form-select"
              value={newUserRole}
              onChange={(e) => setNewUserRole(e.target.value)}
              disabled={processing}
            >
              {roleOptions.map((role) => (
                <option key={role.value} value={role.value}>
                  {role.icon} {role.label}
                </option>
              ))}
            </select>
          </div>

          <button
            className="btn btn-primary"
            onClick={handleRegisterUser}
            disabled={processing || !newUserAddress.trim()}
          >
            {processing ? "⏳ Processing..." : "✓ Register User"}
          </button>
        </div>
      </div>

      <div className="admin-section">
        <h3>🔄 Change User Role</h3>
        <div className="admin-form">
          <div className="form-group">
            <label htmlFor="change-role-address">User Address:</label>
            <input
              id="change-role-address"
              type="text"
              className="form-input"
              placeholder="0x..."
              value={changeRoleAddress}
              onChange={(e) => setChangeRoleAddress(e.target.value)}
              disabled={processing}
            />
          </div>

          <div className="form-group">
            <label htmlFor="change-role-value">New Role:</label>
            <select
              id="change-role-value"
              className="form-select"
              value={changeRoleValue}
              onChange={(e) => setChangeRoleValue(e.target.value)}
              disabled={processing}
            >
              {roleOptions.map((role) => (
                <option key={role.value} value={role.value}>
                  {role.icon} {role.label}
                </option>
              ))}
            </select>
          </div>

          <button
            className="btn btn-primary"
            onClick={handleChangeRole}
            disabled={processing || !changeRoleAddress.trim()}
          >
            {processing ? "⏳ Processing..." : "✓ Change Role"}
          </button>
        </div>
      </div>

      <div className="admin-section">
        <h3>👥 Registered Users ({registeredUsers.length})</h3>
        <div className="users-table-container">
          {registeredUsers.length === 0 ? (
            <div className="no-users">
              <p>No users registered yet.</p>
            </div>
          ) : (
            <table className="users-table">
              <thead>
                <tr>
                  <th>Address</th>
                  <th>Role</th>
                  <th>Registered</th>
                  <th>Block</th>
                </tr>
              </thead>
              <tbody>
                {registeredUsers.map((user, index) => (
                  <tr key={index}>
                    <td>
                      <code className="address-cell">
                        {formatAddress(user.address)}
                      </code>
                      <button
                        className="btn-copy-small"
                        onClick={() => copyToClipboard(user.address)}
                        title="Copy address"
                      >
                        📋
                      </button>
                    </td>
                    <td>
                      <span
                        className={`role-badge ${getRoleBadgeClass(user.role)}`}
                      >
                        {getRoleIcon(user.role)} {getRoleName(user.role)}
                      </span>
                    </td>
                    <td>{user.timestamp.toLocaleString()}</td>
                    <td>#{user.blockNumber}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <div className="admin-section">
        <h3>ℹ️ Administrator Capabilities</h3>
        <div className="capabilities-grid">
          <div className="capability-card">
            <div className="capability-icon">➕</div>
            <div className="capability-title">Register Users</div>
            <div className="capability-description">
              Add new users to the system and assign them roles
            </div>
          </div>

          <div className="capability-card">
            <div className="capability-icon">🔄</div>
            <div className="capability-title">Change Roles</div>
            <div className="capability-description">
              Modify user roles and permissions
            </div>
          </div>

          <div className="capability-card">
            <div className="capability-icon">🔑</div>
            <div className="capability-title">Grant Access</div>
            <div className="capability-description">
              Grant access to any file in the system
            </div>
          </div>

          <div className="capability-card">
            <div className="capability-icon">🚫</div>
            <div className="capability-title">Revoke Access</div>
            <div className="capability-description">
              Revoke user access to files
            </div>
          </div>

          <div className="capability-card">
            <div className="capability-icon">👁️</div>
            <div className="capability-title">View All Files</div>
            <div className="capability-description">
              View metadata for all files in the system
            </div>
          </div>

          <div className="capability-card">
            <div className="capability-icon">📊</div>
            <div className="capability-title">System Statistics</div>
            <div className="capability-description">
              Access system-wide statistics and analytics
            </div>
          </div>
        </div>
      </div>

      <div className="admin-section warning-section">
        <h3>⚠️ Important Notes</h3>
        <ul>
          <li>Only administrators can register new users and change roles</li>
          <li>
            You cannot change your own role or the role of the contract deployer
          </li>
          <li>All administrative actions are recorded on the blockchain</li>
          <li>Role changes take effect immediately</li>
          <li>Be careful when granting administrator privileges</li>
        </ul>
      </div>
    </div>
  );
};

export default AdminPanel;
