import React, { useState, useEffect } from "react";
import "./App.css";
import Header from "./components/Header";
import Dashboard from "./components/Dashboard";
import FileUpload from "./components/FileUpload";
import FileList from "./components/FileList";
import FileSearch from "./components/FileSearch";
import AdminPanel from "./components/AdminPanel";
import KeyInitializer from "./components/KeyInitializer";
import {
  initWeb3,
  loadContract,
  getCurrentAccount,
  getMyRole,
  getUserPublicKey,
  updatePublicKey,
} from "./utils/web3";

// Import contract ABI (will be generated after compilation)
// import SecureShareContract from './contracts/SecureShare.json';

function App() {
  const [web3, setWeb3] = useState(null);
  const [account, setAccount] = useState(null);
  const [contract, setContract] = useState(null);
  const [role, setRole] = useState(0); // 0=None, 1=Admin, 2=Uploader, 3=Viewer
  const [isConnected, setIsConnected] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentView, setCurrentView] = useState("dashboard");
  const [networkId, setNetworkId] = useState(null);
  const [keysReady, setKeysReady] = useState(false);

  // Role names mapping
  const roleNames = {
    0: "Not Registered",
    1: "Administrator",
    2: "Uploader",
    3: "Viewer",
  };

  useEffect(() => {
    initializeApp();
  }, []);

  /**
   * Handle keys ready after KeyInitializer generates them
   */
  const handleKeysReady = async (keys) => {
    console.log("✅ Keys initialized");
    setKeysReady(true);

    // Update public key on blockchain if not already set
    try {
      const currentKey = await getUserPublicKey(account);
      if (!currentKey || currentKey === "") {
        console.log("Uploading public key to blockchain...");
        await updatePublicKey(keys.publicKey);
        console.log("✅ Public key registered on blockchain");
      }
    } catch (err) {
      console.error("Failed to update public key:", err);
      // Non-critical error, can continue
    }
  };

  /**
   * Initialize the application
   */
  const initializeApp = async () => {
    try {
      setLoading(true);
      setError(null);

      // Check if MetaMask is installed
      if (typeof window.ethereum === "undefined") {
        throw new Error(
          "MetaMask is not installed. Please install MetaMask to use this application.",
        );
      }

      // Initialize Web3
      const web3Data = await initWeb3();
      setWeb3(web3Data.web3);
      setAccount(web3Data.account);
      setIsConnected(true);

      // Get network ID
      const netId = await web3Data.web3.eth.net.getId();
      setNetworkId(netId);

      // Load contract
      try {
        // Try to load the contract ABI from the build folder
        const SecureShareContract = require("./contracts/SecureShare.json");
        const deployedNetwork = SecureShareContract.networks[netId];

        if (!deployedNetwork) {
          throw new Error(
            `Contract not deployed on network ${netId}. Please deploy the contract first.`,
          );
        }

        const contractInstance = loadContract(
          SecureShareContract.abi,
          deployedNetwork.address,
        );

        setContract(contractInstance);

        // Get user role
        const userRole = await getMyRole();
        setRole(userRole);

        console.log("Application initialized successfully");
        console.log("Account:", web3Data.account);
        console.log("Role:", roleNames[userRole]);
      } catch (contractError) {
        console.warn("Contract not loaded:", contractError.message);
        setError(
          "Smart contract not deployed. Please compile and deploy the contract using Truffle.",
        );
      }

      setLoading(false);
    } catch (err) {
      console.error("Initialization error:", err);
      setError(err.message);
      setLoading(false);
      setIsConnected(false);
    }
  };

  /**
   * Connect wallet manually
   */
  const handleConnectWallet = async () => {
    await initializeApp();
  };

  /**
   * Refresh user role
   */
  const refreshRole = async () => {
    try {
      const userRole = await getMyRole();
      setRole(userRole);
    } catch (err) {
      console.error("Failed to refresh role:", err);
    }
  };

  /**
   * Render current view based on navigation
   */
  const renderView = () => {
    if (loading) {
      return (
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Loading SecureShare...</p>
        </div>
      );
    }

    if (error) {
      return (
        <div className="error-container">
          <div className="error-box">
            <h2>⚠️ Error</h2>
            <p>{error}</p>
            {!isConnected && (
              <button className="btn btn-primary" onClick={handleConnectWallet}>
                Connect MetaMask
              </button>
            )}
          </div>
        </div>
      );
    }

    if (!isConnected || !account) {
      return (
        <div className="welcome-container">
          <div className="welcome-box">
            <h1>🔐 Welcome to SecureShare</h1>
            <p>
              A decentralized file sharing platform with blockchain security
            </p>
            <button
              className="btn btn-primary btn-large"
              onClick={handleConnectWallet}
            >
              Connect with MetaMask
            </button>
          </div>
        </div>
      );
    }

    if (role === 0) {
      return (
        <div className="not-registered-container">
          <div className="info-box">
            <h2>Account Not Registered</h2>
            <p>
              Your wallet is connected, but you haven't been registered in the
              system yet.
            </p>
            <p>Please contact an administrator to register your account.</p>
            <div className="account-info">
              <strong>Your Address:</strong> {account}
            </div>
          </div>
        </div>
      );
    }

    // Render views based on current navigation
    switch (currentView) {
      case "dashboard":
        return <Dashboard contract={contract} account={account} role={role} />;

      case "upload":
        if (role === 1 || role === 2) {
          return <FileUpload contract={contract} account={account} />;
        } else {
          return (
            <div className="access-denied">
              <h2>Access Denied</h2>
              <p>Only Administrators and Uploaders can upload files.</p>
            </div>
          );
        }

      case "myfiles":
        return <FileList contract={contract} account={account} mode="my" />;

      case "shared":
        return <FileList contract={contract} account={account} mode="shared" />;

      case "search":
        return <FileSearch contract={contract} account={account} />;

      case "admin":
        if (role === 1) {
          return (
            <AdminPanel
              contract={contract}
              account={account}
              onRefresh={refreshRole}
            />
          );
        } else {
          return (
            <div className="access-denied">
              <h2>Access Denied</h2>
              <p>Only Administrators can access this panel.</p>
            </div>
          );
        }

      default:
        return <Dashboard contract={contract} account={account} role={role} />;
    }
  };

  return (
    <div className="App">
      {/* KeyInitializer - generates RSA keys on first login */}
      {account && !keysReady && (
        <KeyInitializer account={account} onKeysReady={handleKeysReady} />
      )}

      <Header
        account={account}
        role={role}
        roleNames={roleNames}
        isConnected={isConnected}
        onConnect={handleConnectWallet}
        currentView={currentView}
        onNavigate={setCurrentView}
      />

      <main className="main-content">{renderView()}</main>

      <footer className="app-footer">
        <p>
          SecureShare - Blockchain-based Secure File Sharing Platform
          {networkId && ` | Network ID: ${networkId}`}
        </p>
      </footer>
    </div>
  );
}

export default App;
