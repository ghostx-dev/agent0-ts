# Testing Signer Methods - Complete Guide

This guide covers how to test the SDK with different signer configurations: private key strings, ethers Wallet objects, and browser wallet connections.

## 📋 Overview

The SDK supports three signer methods:
1. **Private Key String** - Direct private key
2. **Ethers Wallet/Signer Object** - Pre-configured wallet
3. **Browser Wallet** - MetaMask or other Web3 wallets

## 🧪 Test Files Created

### 1. Unit Tests (Jest)
**File:** `tests/signer-methods.test.ts`

Comprehensive Jest test suite covering:
- ✅ Private key string initialization
- ✅ Ethers Wallet object initialization  
- ✅ Generic Signer (connected wallet)
- ✅ Read-only mode (no signer)
- ✅ Comparison tests (both methods produce same results)
- ✅ Edge cases and error handling

**Run tests:**
```bash
npm test tests/signer-methods.test.ts
```

### 2. Node.js Executable Test Script
**File:** `examples/test-signers.js`

Interactive CLI test script with colored output showing:
- ✅ Private key signer test
- ✅ Wallet object signer test
- ✅ Generic signer test
- ✅ Read-only mode test
- ✅ Side-by-side comparison

**Run script:**
```bash
node examples/test-signers.js
```

### 3. Browser Wallet Test Page
**File:** `examples/browser-wallet-test.html`

Interactive HTML page for testing browser wallet integration:
- ✅ MetaMask/wallet detection
- ✅ Wallet connection flow
- ✅ SDK initialization with browser signer
- ✅ Sign message demo
- ✅ Create agent demo

**Run page:**
```bash
# Serve the file with a simple HTTP server
npx http-server examples/ -p 8080
# Then open: http://localhost:8080/browser-wallet-test.html
```

## 🚀 Quick Start Testing

### Method 1: Run Jest Tests
```bash
# Run all signer tests
npm test tests/signer-methods.test.ts

# Run with coverage
npm test -- --coverage tests/signer-methods.test.ts

# Run in watch mode
npm test -- --watch tests/signer-methods.test.ts
```

### Method 2: Run Node.js Script
```bash
# Make script executable
chmod +x examples/test-signers.js

# Run with your environment variables
AGENT_PRIVATE_KEY=0x... RPC_URL=https://... node examples/test-signers.js
```

### Method 3: Test in Browser
```bash
# Start a local server
npx http-server examples/ -p 8080

# Open in browser
open http://localhost:8080/browser-wallet-test.html
```

## 📝 Test Examples

### Example 1: Private Key String (Node.js)
```typescript
import { SDK } from '@agent0/sdk';

const sdk = new SDK({
  chainId: 11155111,
  rpcUrl: 'https://sepolia.infura.io/v3/YOUR_KEY',
  signer: process.env.PRIVATE_KEY, // String
});

console.log('Address:', sdk.web3Client.address);
console.log('Read-only:', sdk.isReadOnly); // false
```

### Example 2: Ethers Wallet Object (Node.js)
```typescript
import { SDK } from '@agent0/sdk';
import { ethers } from 'ethers';

const wallet = new ethers.Wallet(process.env.PRIVATE_KEY);

const sdk = new SDK({
  chainId: 11155111,
  rpcUrl: 'https://sepolia.infura.io/v3/YOUR_KEY',
  signer: wallet, // Wallet object
});

console.log('Address:', sdk.web3Client.address);
console.log('Wallet address:', wallet.address);
console.log('Match:', sdk.web3Client.address === wallet.address); // true
```

### Example 3: Browser Wallet (Browser)
```html
<!DOCTYPE html>
<html>
<head>
  <script src="https://cdn.jsdelivr.net/npm/ethers@6/dist/ethers.umd.min.js"></script>
  <script src="./path/to/agent0-sdk.js"></script>
</head>
<body>
  <button onclick="connectWallet()">Connect Wallet</button>
  
  <script>
    async function connectWallet() {
      // Get browser wallet provider
      const provider = new ethers.BrowserProvider(window.ethereum);
      
      // Request account access
      await provider.send("eth_requestAccounts", []);
      
      // Get signer
      const signer = await provider.getSigner();
      
      // Initialize SDK with browser signer
      const sdk = new SDK({
        chainId: 11155111,
        rpcUrl: 'https://sepolia.infura.io/v3/YOUR_KEY',
        signer: signer, // Browser wallet signer
      });
      
      console.log('Connected!');
      console.log('Address:', await sdk.web3Client.getAddress());
    }
  </script>
</body>
</html>
```

## 🔍 Testing Checklist

### Unit Tests (Jest)
- [ ] SDK initializes with private key string
- [ ] SDK initializes with Wallet object
- [ ] SDK initializes with generic Signer
- [ ] SDK works in read-only mode
- [ ] Both methods produce identical addresses
- [ ] Both methods produce identical signatures
- [ ] Error handling for invalid keys
- [ ] Edge cases (empty string, undefined, etc.)

### Integration Tests
- [ ] Create agent with private key signer
- [ ] Create agent with Wallet signer
- [ ] Sign messages with both methods
- [ ] Verify signatures match
- [ ] Register agent on-chain (testnet)
- [ ] Update agent with both methods

### Browser Tests
- [ ] Detect MetaMask/wallet
- [ ] Connect to wallet
- [ ] Get signer from provider
- [ ] Initialize SDK with browser signer
- [ ] Sign messages via wallet popup
- [ ] Handle user rejection
- [ ] Handle network changes
- [ ] Handle account changes

## 📊 Expected Test Results

### Jest Tests
```
PASS tests/signer-methods.test.ts
  SDK Signer Configuration Methods
    Method 1: Private Key String
      ✓ should initialize SDK with private key string
      ✓ should have valid signer address with private key
      ✓ should be able to create agents with private key signer
      ✓ should fail gracefully with invalid private key
    Method 2: Ethers Wallet Object
      ✓ should initialize SDK with ethers Wallet object
      ✓ should have same address from Wallet and SDK
      ✓ should be able to create agents with Wallet signer
      ✓ should work with connected Wallet
      ✓ should handle random Wallet
    Method 3: Generic Signer
      ✓ should work with generic Signer from provider
      ✓ should get address asynchronously from Signer
    Method 4: Read-Only Mode
      ✓ should initialize SDK without signer
      ✓ should return undefined for address in read-only mode
      ✓ should be able to create agents in read-only mode
    Signer Comparison
      ✓ should produce same address for both methods
      ✓ should have identical signer capabilities
    Edge Cases
      ✓ should handle undefined signer
      ✓ should handle empty string signer
      ✓ should preserve Wallet properties

Test Suites: 1 passed, 1 total
Tests:       18 passed, 18 total
```

### Node.js Script Output
```
╔════════════════════════════════════════════════════════════╗
║         Agent0 SDK - Signer Methods Test Suite          ║
╚════════════════════════════════════════════════════════════╝

════════════════════════════════════════════════════════════
TEST 1: Private Key String Signer
════════════════════════════════════════════════════════════

✅ SDK initialized successfully
   Read-only mode: false
   Signer address: 0x1234...
   Chain ID: 11155111
✅ Agent created successfully
✅ Message signed successfully
✅ All tests passed for private key signer!

════════════════════════════════════════════════════════════
TEST 2: Ethers Wallet Object Signer
════════════════════════════════════════════════════════════

✅ SDK initialized successfully
   Read-only mode: false
   Signer address: 0x1234...
   Address match with wallet: true
✅ Agent created successfully
✅ Message signed successfully
✅ All tests passed for Wallet object signer!

════════════════════════════════════════════════════════════
TEST SUMMARY
════════════════════════════════════════════════════════════

✅ Private Key Signer
✅ Wallet Object Signer
✅ Generic Signer
✅ Read-Only Mode
✅ Comparison Test

🎉 ALL TESTS PASSED!
```

### Browser Test Page
Interactive UI showing:
- ✅ Wallet detected (MetaMask)
- ✅ Connected to account: 0x1234...
- ✅ SDK initialized with browser signer
- ✅ Message signed: 0xabcd...
- ✅ All operations successful

## 🐛 Troubleshooting

### Issue: Tests fail with "invalid private key"
**Solution:** Make sure your `.env` file has a valid private key:
```bash
AGENT_PRIVATE_KEY=0x1234567890abcdef...
```

### Issue: Browser test shows "No wallet detected"
**Solution:** 
1. Install MetaMask extension
2. Serve the HTML file over HTTP (not file://)
3. Use: `npx http-server examples/ -p 8080`

### Issue: "Module not found" in Node.js script
**Solution:** Build the project first:
```bash
npm run build
```

### Issue: Type errors in TypeScript
**Solution:** Ensure ethers v6+ is installed:
```bash
npm install ethers@^6.9.0
```

## 📚 Additional Resources

### Example Projects
- `examples/signer-methods.ts` - Comprehensive usage examples
- `examples/quick-start.ts` - Simple getting started example
- `examples/browser-wallet-test.html` - Browser integration example

### Documentation
- `SIGNER_IMPLEMENTATION.md` - Deep technical documentation
- `SIGNER_QUICK_REFERENCE.md` - Quick reference guide
- `API_REFERENCE.md` - Full API documentation

### Test Configuration
- `tests/config.ts` - Shared test configuration
- `jest.config.js` - Jest test configuration
- `.env.example` - Environment variable template

## 🎯 Next Steps

After testing:

1. **Choose your method** based on your use case:
   - Private key string: Simple, server-side applications
   - Wallet object: Advanced use cases, HD wallets
   - Browser wallet: dApps, user-controlled wallets

2. **Integrate into your application**:
   - Copy the initialization code
   - Add error handling
   - Implement your business logic

3. **Test on testnet** before production:
   - Use Sepolia (11155111) or Goerli
   - Get test ETH from faucets
   - Register a test agent

4. **Deploy to production**:
   - Switch to mainnet
   - Secure your private keys
   - Monitor transactions

## ✅ Summary

You now have three ways to test signers:

| Method | File | Use Case |
|--------|------|----------|
| **Jest Tests** | `tests/signer-methods.test.ts` | Automated testing, CI/CD |
| **Node.js Script** | `examples/test-signers.js` | Manual testing, debugging |
| **Browser Page** | `examples/browser-wallet-test.html` | Browser wallet testing |

All methods test the same functionality and should produce identical results!
