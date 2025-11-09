#!/usr/bin/env node
/**
 * Executable test script for testing both signer methods
 * Run: node examples/test-signers.js
 * Or: chmod +x examples/test-signers.js && ./examples/test-signers.js
 */

import { SDK } from '../src/index.js';
import { ethers } from 'ethers';
import * as dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const RPC_URL = process.env.RPC_URL || 'https://eth-sepolia.g.alchemy.com/v2/YOUR_KEY';
const PRIVATE_KEY = process.env.AGENT_PRIVATE_KEY || ethers.Wallet.createRandom().privateKey;
const CHAIN_ID = parseInt(process.env.CHAIN_ID || '11155111', 10);

// Color codes for terminal output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function section(title) {
  console.log('\n' + '═'.repeat(60));
  log(title, 'bright');
  console.log('═'.repeat(60) + '\n');
}

async function testPrivateKeySigner() {
  section('TEST 1: Private Key String Signer');
  
  try {
    log('📝 Initializing SDK with private key string...', 'blue');
    
    const sdk = new SDK({
      chainId: CHAIN_ID,
      rpcUrl: RPC_URL,
      signer: PRIVATE_KEY, // String: private key
    });
    
    log('✅ SDK initialized successfully', 'green');
    log(`   Read-only mode: ${sdk.isReadOnly}`, 'cyan');
    log(`   Signer address: ${sdk.web3Client.address}`, 'cyan');
    
    // Test chain ID
    const chainId = await sdk.chainId();
    log(`   Chain ID: ${chainId}`, 'cyan');
    
    // Test creating an agent
    log('\n📝 Creating an agent...', 'blue');
    const agent = sdk.createAgent(
      'Test Agent (Private Key)',
      'Created using private key string method',
      'https://example.com/image.png'
    );
    log('✅ Agent created successfully', 'green');
    log(`   Agent name: ${agent.name}`, 'cyan');
    
    // Test signing a message
    log('\n📝 Signing a test message...', 'blue');
    const message = 'Hello from Agent0 SDK!';
    const signature = await sdk.web3Client.signMessage(message);
    log('✅ Message signed successfully', 'green');
    log(`   Message: ${message}`, 'cyan');
    log(`   Signature: ${signature.substring(0, 20)}...`, 'cyan');
    
    // Verify signature
    const recovered = ethers.verifyMessage(message, signature);
    log(`   Recovered address: ${recovered}`, 'cyan');
    log(`   Signature valid: ${recovered === sdk.web3Client.address}`, 'cyan');
    
    log('\n✅ All tests passed for private key signer!', 'green');
    
    return { success: true, address: sdk.web3Client.address, signature };
    
  } catch (error) {
    log(`\n❌ Test failed: ${error.message}`, 'red');
    return { success: false, error: error.message };
  }
}

async function testWalletObjectSigner() {
  section('TEST 2: Ethers Wallet Object Signer');
  
  try {
    log('📝 Creating ethers Wallet object...', 'blue');
    const wallet = new ethers.Wallet(PRIVATE_KEY);
    log(`   Wallet address: ${wallet.address}`, 'cyan');
    
    log('\n📝 Initializing SDK with Wallet object...', 'blue');
    const sdk = new SDK({
      chainId: CHAIN_ID,
      rpcUrl: RPC_URL,
      signer: wallet, // ethers.Wallet object
    });
    
    log('✅ SDK initialized successfully', 'green');
    log(`   Read-only mode: ${sdk.isReadOnly}`, 'cyan');
    log(`   Signer address: ${sdk.web3Client.address}`, 'cyan');
    
    // Verify address matches
    const addressMatch = sdk.web3Client.address === wallet.address;
    log(`   Address match with wallet: ${addressMatch}`, 'cyan');
    
    // Test chain ID
    const chainId = await sdk.chainId();
    log(`   Chain ID: ${chainId}`, 'cyan');
    
    // Test creating an agent
    log('\n📝 Creating an agent...', 'blue');
    const agent = sdk.createAgent(
      'Test Agent (Wallet Object)',
      'Created using Wallet object method',
      'https://example.com/image.png'
    );
    log('✅ Agent created successfully', 'green');
    log(`   Agent name: ${agent.name}`, 'cyan');
    
    // Test signing a message
    log('\n📝 Signing a test message...', 'blue');
    const message = 'Hello from Agent0 SDK with Wallet!';
    const signature = await sdk.web3Client.signMessage(message);
    log('✅ Message signed successfully', 'green');
    log(`   Message: ${message}`, 'cyan');
    log(`   Signature: ${signature.substring(0, 20)}...`, 'cyan');
    
    log('\n✅ All tests passed for Wallet object signer!', 'green');
    
    return { success: true, address: sdk.web3Client.address, signature };
    
  } catch (error) {
    log(`\n❌ Test failed: ${error.message}`, 'red');
    return { success: false, error: error.message };
  }
}

async function testGenericSigner() {
  section('TEST 3: Generic Signer (Connected)');
  
  try {
    log('📝 Creating provider and connecting signer...', 'blue');
    const provider = new ethers.JsonRpcProvider(RPC_URL);
    const wallet = new ethers.Wallet(PRIVATE_KEY);
    const signer = wallet.connect(provider);
    
    log('\n📝 Initializing SDK with connected Signer...', 'blue');
    const sdk = new SDK({
      chainId: CHAIN_ID,
      rpcUrl: RPC_URL,
      signer: signer, // Connected Signer
    });
    
    log('✅ SDK initialized successfully', 'green');
    log(`   Read-only mode: ${sdk.isReadOnly}`, 'cyan');
    
    // For generic Signer, use async getAddress()
    const address = await sdk.web3Client.getAddress();
    log(`   Signer address (async): ${address}`, 'cyan');
    
    // Test chain ID
    const chainId = await sdk.chainId();
    log(`   Chain ID: ${chainId}`, 'cyan');
    
    // Test creating an agent
    log('\n📝 Creating an agent...', 'blue');
    const agent = sdk.createAgent(
      'Test Agent (Generic Signer)',
      'Created using generic Signer method',
      'https://example.com/image.png'
    );
    log('✅ Agent created successfully', 'green');
    
    // Test signing a message
    log('\n📝 Signing a test message...', 'blue');
    const message = 'Hello from Agent0 SDK with Signer!';
    const signature = await sdk.web3Client.signMessage(message);
    log('✅ Message signed successfully', 'green');
    log(`   Signature: ${signature.substring(0, 20)}...`, 'cyan');
    
    log('\n✅ All tests passed for generic Signer!', 'green');
    
    return { success: true, address, signature };
    
  } catch (error) {
    log(`\n❌ Test failed: ${error.message}`, 'red');
    return { success: false, error: error.message };
  }
}

async function testReadOnlyMode() {
  section('TEST 4: Read-Only Mode (No Signer)');
  
  try {
    log('📝 Initializing SDK without signer...', 'blue');
    
    const sdk = new SDK({
      chainId: CHAIN_ID,
      rpcUrl: RPC_URL,
      // No signer provided
    });
    
    log('✅ SDK initialized successfully', 'green');
    log(`   Read-only mode: ${sdk.isReadOnly}`, 'cyan');
    log(`   Signer address: ${sdk.web3Client.address || 'undefined'}`, 'cyan');
    
    // Test chain ID
    const chainId = await sdk.chainId();
    log(`   Chain ID: ${chainId}`, 'cyan');
    
    // Test creating an agent (should work in read-only)
    log('\n📝 Creating an agent (in read-only mode)...', 'blue');
    const agent = sdk.createAgent(
      'Test Agent (Read-Only)',
      'Created in read-only mode',
      'https://example.com/image.png'
    );
    log('✅ Agent created successfully', 'green');
    log('   Note: Registration would fail without signer', 'yellow');
    
    log('\n✅ Read-only mode works as expected!', 'green');
    
    return { success: true, readOnly: true };
    
  } catch (error) {
    log(`\n❌ Test failed: ${error.message}`, 'red');
    return { success: false, error: error.message };
  }
}

async function compareSigners() {
  section('TEST 5: Compare Both Signer Methods');
  
  try {
    log('📝 Initializing SDKs with both methods...', 'blue');
    
    // Method 1: Private key string
    const sdk1 = new SDK({
      chainId: CHAIN_ID,
      rpcUrl: RPC_URL,
      signer: PRIVATE_KEY,
    });
    
    // Method 2: Wallet object
    const wallet = new ethers.Wallet(PRIVATE_KEY);
    const sdk2 = new SDK({
      chainId: CHAIN_ID,
      rpcUrl: RPC_URL,
      signer: wallet,
    });
    
    log('✅ Both SDKs initialized', 'green');
    
    // Compare addresses
    const address1 = sdk1.web3Client.address;
    const address2 = sdk2.web3Client.address;
    
    log('\n📝 Comparing addresses...', 'blue');
    log(`   SDK 1 address: ${address1}`, 'cyan');
    log(`   SDK 2 address: ${address2}`, 'cyan');
    log(`   Addresses match: ${address1 === address2}`, address1 === address2 ? 'green' : 'red');
    
    // Compare signatures
    log('\n📝 Comparing signatures...', 'blue');
    const message = 'Test message for comparison';
    const sig1 = await sdk1.web3Client.signMessage(message);
    const sig2 = await sdk2.web3Client.signMessage(message);
    
    log(`   Signature 1: ${sig1.substring(0, 20)}...`, 'cyan');
    log(`   Signature 2: ${sig2.substring(0, 20)}...`, 'cyan');
    log(`   Signatures match: ${sig1 === sig2}`, sig1 === sig2 ? 'green' : 'red');
    
    if (address1 === address2 && sig1 === sig2) {
      log('\n✅ Both methods produce identical results!', 'green');
      return { success: true, identical: true };
    } else {
      log('\n❌ Methods produced different results!', 'red');
      return { success: false, identical: false };
    }
    
  } catch (error) {
    log(`\n❌ Test failed: ${error.message}`, 'red');
    return { success: false, error: error.message };
  }
}

async function main() {
  console.log('\n');
  log('╔════════════════════════════════════════════════════════════╗', 'bright');
  log('║         Agent0 SDK - Signer Methods Test Suite          ║', 'bright');
  log('╚════════════════════════════════════════════════════════════╝', 'bright');
  
  log('\n📋 Configuration:', 'bright');
  log(`   RPC URL: ${RPC_URL.substring(0, 50)}...`, 'cyan');
  log(`   Chain ID: ${CHAIN_ID}`, 'cyan');
  log(`   Private Key: ${PRIVATE_KEY ? '✓ Loaded' : '✗ Not set'}`, 'cyan');
  
  // Run all tests
  const results = {
    privateKey: await testPrivateKeySigner(),
    walletObject: await testWalletObjectSigner(),
    genericSigner: await testGenericSigner(),
    readOnly: await testReadOnlyMode(),
    comparison: await compareSigners(),
  };
  
  // Summary
  section('TEST SUMMARY');
  
  const tests = [
    ['Private Key Signer', results.privateKey.success],
    ['Wallet Object Signer', results.walletObject.success],
    ['Generic Signer', results.genericSigner.success],
    ['Read-Only Mode', results.readOnly.success],
    ['Comparison Test', results.comparison.success],
  ];
  
  const allPassed = tests.every(([_, success]) => success);
  
  tests.forEach(([name, success]) => {
    log(`${success ? '✅' : '❌'} ${name}`, success ? 'green' : 'red');
  });
  
  console.log('\n' + '═'.repeat(60));
  
  if (allPassed) {
    log('\n🎉 ALL TESTS PASSED!', 'green');
    log('\nBoth signer methods work correctly and produce identical results.', 'cyan');
  } else {
    log('\n❌ SOME TESTS FAILED', 'red');
    log('\nPlease check the errors above.', 'yellow');
    process.exit(1);
  }
  
  console.log('\n');
}

// Run tests
main().catch(error => {
  log(`\n❌ Fatal error: ${error.message}`, 'red');
  console.error(error);
  process.exit(1);
});
