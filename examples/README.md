# Testing Examples

This folder contains comprehensive examples for testing the SDK with different signer configurations.

## 📋 Files

### 1. Unit Tests
- **`../tests/signer-methods.test.ts`** - Jest test suite for all signer methods

### 2. Node.js Examples
- **`test-signers.js`** - Executable test script with colored CLI output
- **`signer-methods.ts`** - TypeScript examples for all signer methods
- **`quick-start.ts`** - Simple getting started example

### 3. Browser Examples
- **`browser-wallet-test.html`** - Interactive browser wallet testing page

### 4. Other Examples
- **`agent-update.ts`** - Update existing agent
- **`feedback-usage.ts`** - Give and read feedback
- **`search-agents.ts`** - Search for agents
- **`transfer-agent.ts`** - Transfer agent ownership

## 🚀 Quick Start

### Test with Private Key (Node.js)
```bash
# Set your private key
export AGENT_PRIVATE_KEY=0x...
export RPC_URL=https://eth-sepolia.g.alchemy.com/v2/YOUR_KEY

# Run the test script
node examples/test-signers.js
```

### Test with Browser Wallet
```bash
# Start HTTP server
npx http-server examples/ -p 8080

# Open in browser
open http://localhost:8080/browser-wallet-test.html
```

### Run Unit Tests
```bash
npm test tests/signer-methods.test.ts
```

## 📖 Documentation

- **`../TESTING_GUIDE.md`** - Complete testing guide
- **`../TESTING_SUMMARY.md`** - Testing summary and results
- **`../SIGNER_IMPLEMENTATION.md`** - Technical implementation details
- **`../SIGNER_QUICK_REFERENCE.md`** - Quick reference

## 💡 Usage Examples

### Private Key String
```typescript
import { SDK } from '@agent0/sdk';

const sdk = new SDK({
  chainId: 11155111,
  rpcUrl: 'https://...',
  signer: process.env.PRIVATE_KEY, // String
});
```

### Ethers Wallet Object
```typescript
import { SDK } from '@agent0/sdk';
import { ethers } from 'ethers';

const wallet = new ethers.Wallet(process.env.PRIVATE_KEY);
const sdk = new SDK({
  chainId: 11155111,
  rpcUrl: 'https://...',
  signer: wallet, // Wallet object
});
```

### Browser Wallet
```javascript
// In browser with MetaMask
const provider = new ethers.BrowserProvider(window.ethereum);
const signer = await provider.getSigner();

const sdk = new SDK({
  chainId: 11155111,
  rpcUrl: 'https://...',
  signer: signer, // Browser wallet signer
});
```

## 🎯 What to Test

- ✅ SDK initialization with different signer types
- ✅ Address retrieval (sync and async)
- ✅ Agent creation
- ✅ Message signing
- ✅ Transaction signing
- ✅ Error handling
- ✅ Read-only mode

## 📊 Expected Results

All tests should pass and both signer methods (private key string and Wallet object) should produce identical results:
- Same addresses
- Same signatures
- Same transaction hashes

See `../TESTING_SUMMARY.md` for detailed expected outputs.
