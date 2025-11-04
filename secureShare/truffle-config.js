module.exports = {
  networks: {
    development: {
      host: "127.0.0.1", // Localhost (default: none)
      port: 7545, // Standard Ganache GUI port (try 8545 if this fails)
      network_id: "*", // Any network (default: none)
      gas: 6721975, // Gas limit
      gasPrice: 20000000000, // 20 gwei
      networkCheckTimeout: 10000,
      timeoutBlocks: 200,
    },
    ganache: {
      host: "127.0.0.1",
      port: 8545, // Alternative Ganache port
      network_id: "*",
      gas: 6721975,
      gasPrice: 20000000000,
      networkCheckTimeout: 10000,
      timeoutBlocks: 200,
    },
    local: {
      host: "localhost",
      port: 7545,
      network_id: "*",
      gas: 6721975,
      gasPrice: 20000000000,
      networkCheckTimeout: 10000,
      timeoutBlocks: 200,
    },
  },

  // Configure your compilers
  compilers: {
    solc: {
      version: "0.8.19", // Fetch exact version from solc-bin
      settings: {
        optimizer: {
          enabled: true,
          runs: 200,
        },
        evmVersion: "istanbul",
      },
    },
  },

  // Set default mocha options here, use special reporters etc.
  mocha: {
    timeout: 100000,
  },

  // Configure contract directory
  contracts_directory: "./contracts",
  contracts_build_directory: "./client/src/contracts",

  // Migrations directory
  migrations_directory: "./migrations",
};
