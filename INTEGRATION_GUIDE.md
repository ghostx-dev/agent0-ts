# Agent0 SDK - Production Integration Guide

This guide shows how to integrate the Agent0 SDK into your production React/Next.js application.

## Installation Options

### Option 1: Install from npm (Recommended)

If the package is published to npm:

```bash
npm install agent0-sdk ethers@6.9.0
```

### Option 2: Install from Local Build

For development or if not published to npm:

```bash
cd /Users/wildanwiryawan/Documents/WILSWORKS/ghostx/agent0-ts
npm run build

# Then in your project directory
cd /Users/wildanwiryawan/Documents/WILSWORKS/maxi/maximize-web
npm install /Users/wildanwiryawan/Documents/WILSWORKS/ghostx/agent0-ts ethers@6.9.0
```

### Option 3: Link Locally (For Development)

```bash
# In the SDK directory
cd /Users/wildanwiryawan/Documents/WILSWORKS/ghostx/agent0-ts
npm link

# In your project directory
cd /Users/wildanwiryawan/Documents/WILSWORKS/maxi/maximize-web
npm link agent0-sdk
npm install ethers@6.9.0
```

## Integration Example for React/Next.js

### 1. Create a Hook for Agent Management

Create `src/hooks/useAgent0SDK.js`:

```javascript
import { useState, useEffect, useCallback } from 'react';
import { ethers } from 'ethers';

// Dynamic import to avoid SSR issues
let SDK = null;

export const useAgent0SDK = () => {
  const [sdk, setSdk] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isInitialized, setIsInitialized] = useState(false);

  // Load SDK dynamically
  useEffect(() => {
    const loadSDK = async () => {
      try {
        const module = await import('agent0-sdk');
        SDK = module.SDK;
        console.log('Agent0 SDK loaded successfully');
      } catch (err) {
        console.error('Failed to load Agent0 SDK:', err);
        setError('Failed to load SDK');
      }
    };
    loadSDK();
  }, []);

  /**
   * Initialize SDK with wallet signer
   * @param {object} options - Configuration options
   * @param {number} options.chainId - Chain ID (e.g., 11155111 for Sepolia)
   * @param {string} options.rpcUrl - RPC endpoint URL
   * @param {object} options.signer - ethers.js Signer from wallet
   * @param {string} [options.pinataJwt] - Optional Pinata JWT for IPFS
   */
  const initializeSDK = useCallback(async ({ chainId, rpcUrl, signer, pinataJwt }) => {
    if (!SDK) {
      throw new Error('SDK not loaded yet');
    }

    setLoading(true);
    setError(null);

    try {
      const config = {
        chainId,
        rpcUrl,
        signer,
      };

      if (pinataJwt) {
        config.ipfs = 'pinata';
        config.pinataJwt = pinataJwt;
      }

      const sdkInstance = new SDK(config);
      setSdk(sdkInstance);
      setIsInitialized(true);
      return sdkInstance;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Create a new agent
   */
  const createAgent = useCallback((name, description, image) => {
    if (!sdk) {
      throw new Error('SDK not initialized');
    }
    return sdk.createAgent(name, description, image);
  }, [sdk]);

  /**
   * Load an existing agent by ID
   */
  const loadAgent = useCallback(async (agentId) => {
    if (!sdk) {
      throw new Error('SDK not initialized');
    }
    return await sdk.loadAgent(agentId);
  }, [sdk]);

  /**
   * Search for agents
   */
  const searchAgents = useCallback(async (filters) => {
    if (!sdk) {
      throw new Error('SDK not initialized');
    }
    return await sdk.indexer.searchAgents(filters);
  }, [sdk]);

  return {
    sdk,
    isInitialized,
    loading,
    error,
    initializeSDK,
    createAgent,
    loadAgent,
    searchAgents,
  };
};
```

### 2. Integration in Your Create Agent Page

Update `src/pages/decentralized/agents/create.js`:

```javascript
import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { useAgent0SDK } from '../../../hooks/useAgent0SDK';

const CreateAgentPage = () => {
  // Wallet state
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [address, setAddress] = useState('');
  const [chainId, setChainId] = useState(0);

  // Agent0 SDK hook
  const {
    sdk,
    isInitialized,
    loading: sdkLoading,
    error: sdkError,
    initializeSDK,
    createAgent,
  } = useAgent0SDK();

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    image: '',
    mcpEndpoint: '',
    rpcUrl: process.env.NEXT_PUBLIC_SEPOLIA_RPC_URL || '',
    pinataJwt: process.env.NEXT_PUBLIC_PINATA_JWT || '',
  });

  // Agent state
  const [agent, setAgent] = useState(null);
  const [registrationStatus, setRegistrationStatus] = useState('');
  const [txHash, setTxHash] = useState('');
  const [agentId, setAgentId] = useState('');

  // Connect wallet
  const connectWallet = async () => {
    try {
      if (typeof window.ethereum === 'undefined') {
        alert('Please install MetaMask');
        return;
      }

      const web3Provider = new ethers.BrowserProvider(window.ethereum);
      await web3Provider.send('eth_requestAccounts', []);

      const web3Signer = await web3Provider.getSigner();
      const userAddress = await web3Signer.getAddress();
      const network = await web3Provider.getNetwork();

      setProvider(web3Provider);
      setSigner(web3Signer);
      setAddress(userAddress);
      setChainId(Number(network.chainId));

      // Auto-initialize SDK
      await initializeSDK({
        chainId: Number(network.chainId),
        rpcUrl: formData.rpcUrl,
        signer: web3Signer,
        pinataJwt: formData.pinataJwt,
      });
    } catch (error) {
      console.error('Failed to connect wallet:', error);
      alert(`Failed to connect wallet: ${error.message}`);
    }
  };

  // Handle form input
  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Create and configure agent
  const handleCreateAgent = async () => {
    try {
      if (!isInitialized) {
        throw new Error('SDK not initialized. Please connect wallet first.');
      }

      const { name, description, image, mcpEndpoint } = formData;

      if (!name || !description) {
        throw new Error('Name and description are required');
      }

      // Create agent
      const newAgent = createAgent(name, description, image);

      // Configure MCP endpoint
      if (mcpEndpoint) {
        await newAgent.setMCP(mcpEndpoint, '2025-06-18');
      }

      // Set trust models
      newAgent.setTrust(true, true, false);
      newAgent.setActive(true);

      setAgent(newAgent);
      alert('Agent created successfully! You can now register it on-chain.');
    } catch (error) {
      console.error('Failed to create agent:', error);
      alert(`Failed to create agent: ${error.message}`);
    }
  };

  // Register agent on-chain
  const handleRegisterAgent = async () => {
    try {
      if (!agent) {
        throw new Error('Please create agent first');
      }

      setRegistrationStatus('Registering agent... Check MetaMask for approval!');

      // Register on-chain with IPFS
      const result = await agent.registerIPFS();

      setAgentId(result.agentId);
      setTxHash(result.transaction?.hash || '');
      setRegistrationStatus('✅ Agent registered successfully!');

      alert(`Agent registered successfully!\nAgent ID: ${result.agentId}`);
    } catch (error) {
      console.error('Registration failed:', error);
      
      let errorMsg = error.message;
      if (error.code === 'ACTION_REJECTED' || error.code === 4001) {
        errorMsg = 'Transaction was rejected';
      }
      
      setRegistrationStatus(`❌ Registration failed: ${errorMsg}`);
      alert(`Registration failed: ${errorMsg}`);
    }
  };

  return (
    <div className="create-agent-page">
      <h1>Create Agent</h1>

      {/* Wallet Connection */}
      <section className="wallet-section">
        <h2>1. Connect Wallet</h2>
        {!address ? (
          <button onClick={connectWallet}>Connect MetaMask</button>
        ) : (
          <div>
            <p>✅ Connected: {address}</p>
            <p>Chain ID: {chainId}</p>
            {isInitialized && <p>✅ SDK Initialized</p>}
          </div>
        )}
        {sdkError && <p className="error">{sdkError}</p>}
      </section>

      {/* Agent Configuration */}
      <section className="config-section">
        <h2>2. Configure Agent</h2>
        <div className="form-group">
          <label>Agent Name *</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleInputChange}
            placeholder="My AI Assistant"
            required
          />
        </div>

        <div className="form-group">
          <label>Description *</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleInputChange}
            placeholder="An intelligent assistant for..."
            required
          />
        </div>

        <div className="form-group">
          <label>Image URL</label>
          <input
            type="text"
            name="image"
            value={formData.image}
            onChange={handleInputChange}
            placeholder="https://example.com/agent.png"
          />
        </div>

        <div className="form-group">
          <label>MCP Endpoint</label>
          <input
            type="text"
            name="mcpEndpoint"
            value={formData.mcpEndpoint}
            onChange={handleInputChange}
            placeholder="https://api.example.com/mcp"
          />
        </div>

        <div className="form-group">
          <label>RPC URL (Sepolia)</label>
          <input
            type="text"
            name="rpcUrl"
            value={formData.rpcUrl}
            onChange={handleInputChange}
            placeholder="https://eth-sepolia.g.alchemy.com/v2/YOUR_KEY"
          />
        </div>

        <div className="form-group">
          <label>Pinata JWT (Optional)</label>
          <input
            type="password"
            name="pinataJwt"
            value={formData.pinataJwt}
            onChange={handleInputChange}
            placeholder="For IPFS storage"
          />
        </div>

        <button
          onClick={handleCreateAgent}
          disabled={!isInitialized || sdkLoading}
        >
          {agent ? '✓ Agent Created' : 'Create Agent'}
        </button>
      </section>

      {/* Registration */}
      <section className="register-section">
        <h2>3. Register On-Chain</h2>
        <button
          onClick={handleRegisterAgent}
          disabled={!agent || sdkLoading}
        >
          Register Agent
        </button>

        {registrationStatus && (
          <div className="status">
            <p>{registrationStatus}</p>
            {agentId && (
              <div>
                <p><strong>Agent ID:</strong> {agentId}</p>
                {txHash && (
                  <p>
                    <strong>TX Hash:</strong>{' '}
                    <a
                      href={`https://sepolia.etherscan.io/tx/${txHash}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {txHash}
                    </a>
                  </p>
                )}
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
};

export default CreateAgentPage;
```

### 3. Environment Variables

Create/update `.env.local` in your project root:

```env
# Sepolia RPC URL (get from Alchemy, Infura, or similar)
NEXT_PUBLIC_SEPOLIA_RPC_URL=https://eth-sepolia.g.alchemy.com/v2/YOUR_ALCHEMY_KEY

# Pinata JWT for IPFS (optional)
NEXT_PUBLIC_PINATA_JWT=your_pinata_jwt_token_here

# Chain ID
NEXT_PUBLIC_CHAIN_ID=11155111
```

## Next.js Specific Configuration

If you encounter issues with Node.js modules in the browser, add to `next.config.js`:

```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.resolve.fallback = {
        fs: false,
        net: false,
        tls: false,
        crypto: false,
      };
    }
    return config;
  },
};

module.exports = nextConfig;
```

## API Reference

### SDK Initialization

```javascript
import { SDK } from 'agent0-sdk';
import { ethers } from 'ethers';

// Get signer from wallet
const provider = new ethers.BrowserProvider(window.ethereum);
const signer = await provider.getSigner();

// Initialize SDK
const sdk = new SDK({
  chainId: 11155111,  // Sepolia
  rpcUrl: 'YOUR_RPC_URL',
  signer: signer,     // Browser wallet signer
  ipfs: 'pinata',     // Optional
  pinataJwt: 'YOUR_JWT',  // Optional
});
```

### Create Agent

```javascript
const agent = sdk.createAgent(
  'My Agent Name',
  'Agent description',
  'https://example.com/image.png'
);

// Configure endpoints
await agent.setMCP('https://api.example.com/mcp', '2025-06-18');

// Set trust models
agent.setTrust(
  true,  // reputation
  true,  // crypto-economic
  false  // social
);

agent.setActive(true);
```

### Register Agent

```javascript
// Register on-chain (with IPFS if configured)
const result = await agent.registerIPFS();

console.log('Agent ID:', result.agentId);
console.log('Transaction:', result.transaction.hash);
```

### Load Existing Agent

```javascript
const loadedAgent = await sdk.loadAgent('11155111:123');
console.log('Agent name:', loadedAgent.name);
```

### Search Agents

```javascript
const agents = await sdk.indexer.searchAgents({
  owner: '0x...',
  active: true,
  limit: 10,
});
```

## Common Issues & Solutions

### 1. "Cannot reconnect JsonRpcSigner"
**Solution:** Make sure you're using the latest SDK version (0.2.3+) which handles browser signers correctly.

### 2. "Module not found: Can't resolve 'fs'"
**Solution:** Add webpack fallbacks in `next.config.js` (see configuration above).

### 3. TypeScript Errors
**Solution:** Install type definitions:
```bash
npm install --save-dev @types/node
```

### 4. MetaMask Not Detected
**Solution:** Check for `window.ethereum` and prompt user to install MetaMask.

## Production Checklist

- [ ] Build the SDK: `npm run build`
- [ ] Install in your project
- [ ] Configure environment variables
- [ ] Add webpack fallbacks (for Next.js)
- [ ] Test wallet connection
- [ ] Test agent creation
- [ ] Test on-chain registration
- [ ] Add error handling
- [ ] Add loading states
- [ ] Test on Sepolia testnet
- [ ] Deploy to production

## Support

- Documentation: https://sdk.ag0.xyz
- GitHub: https://github.com/agent0lab/agent0-ts
- Issues: https://github.com/agent0lab/agent0-ts/issues
