const Web3 = require('web3');

console.log('🔍 Testing Ganache Connection...\n');

// Test different possible ports
const ports = [7545, 8545];

async function testConnection(port) {
  const url = `http://127.0.0.1:${port}`;
  console.log(`Testing: ${url}`);

  try {
    const web3 = new Web3(url);

    // Test 1: Check if connected
    const isListening = await web3.eth.net.isListening();
    console.log(`✅ Port ${port} - Connected: ${isListening}`);

    // Test 2: Get network ID
    const networkId = await web3.eth.net.getId();
    console.log(`   Network ID: ${networkId}`);

    // Test 3: Get accounts
    const accounts = await web3.eth.getAccounts();
    console.log(`   Accounts found: ${accounts.length}`);

    if (accounts.length > 0) {
      console.log(`   First account: ${accounts[0]}`);

      // Test 4: Get balance
      const balance = await web3.eth.getBalance(accounts[0]);
      const ethBalance = web3.utils.fromWei(balance, 'ether');
      console.log(`   Balance: ${ethBalance} ETH`);
    }

    console.log(`\n✅ SUCCESS! Ganache is running on port ${port}\n`);
    return true;

  } catch (error) {
    console.log(`❌ Port ${port} - Failed: ${error.message}\n`);
    return false;
  }
}

async function main() {
  for (const port of ports) {
    const connected = await testConnection(port);
    if (connected) {
      console.log('====================================');
      console.log('✅ CONNECTION SUCCESSFUL!');
      console.log('====================================');
      console.log(`\nYour Ganache is running on port ${port}`);
      console.log(`\nIf this is not port 7545, update truffle-config.js:`);
      console.log(`  development: { port: ${port} }`);
      console.log('\nThen run:');
      console.log('  truffle migrate --reset --network development\n');
      process.exit(0);
    }
  }

  console.log('====================================');
  console.log('❌ NO GANACHE FOUND!');
  console.log('====================================');
  console.log('\n📋 Troubleshooting steps:');
  console.log('1. Open Ganache GUI');
  console.log('2. Click "QUICKSTART"');
  console.log('3. Check Settings → Server → Port Number');
  console.log('4. Make sure it shows: http://127.0.0.1:7545');
  console.log('5. Run this test again\n');
  process.exit(1);
}

main();
