// Example integration for: /Users/wildanwiryawan/Documents/WILSWORKS/maxi/maximize-web/src/pages/decentralized/agents/create.js
// 
// This shows how to integrate Agent0 SDK into your existing create agent page

import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';

// Dynamic import to avoid SSR issues
let SDK = null;

const CreateAgentPage = () => {
  // Wallet state
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [address, setAddress] = useState('');
  const [chainId, setChainId] = useState(0);
  
  // SDK state
  const [sdk, setSdk] = useState(null);
  const [agent, setAgent] = useState(null);
  
  // Form state
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    image: '',
    mcpEndpoint: '',
    rpcUrl: process.env.NEXT_PUBLIC_SEPOLIA_RPC_URL || 'https://eth-sepolia.g.alchemy.com/v2/YOUR_KEY',
    pinataJwt: process.env.NEXT_PUBLIC_PINATA_JWT || '',
  });
  
  // Status state
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);
  const [agentId, setAgentId] = useState('');
  const [txHash, setTxHash] = useState('');

  // Load SDK on mount
  useEffect(() => {
    const loadSDK = async () => {
      try {
        const module = await import('agent0-sdk');
        SDK = module.SDK;
        console.log('✅ Agent0 SDK loaded');
      } catch (err) {
        console.error('❌ Failed to load SDK:', err);
        setStatus('Failed to load SDK. Make sure it\'s installed.');
      }
    };
    loadSDK();
  }, []);

  // Connect wallet
  const connectWallet = async () => {
    try {
      setLoading(true);
      setStatus('Connecting to MetaMask...');

      if (typeof window.ethereum === 'undefined') {
        throw new Error('MetaMask not installed. Please install MetaMask.');
      }

      // Create provider and request accounts
      const web3Provider = new ethers.BrowserProvider(window.ethereum);
      await web3Provider.send('eth_requestAccounts', []);

      // Get signer and address
      const web3Signer = await web3Provider.getSigner();
      const userAddress = await web3Signer.getAddress();
      const network = await web3Provider.getNetwork();

      setProvider(web3Provider);
      setSigner(web3Signer);
      setAddress(userAddress);
      setChainId(Number(network.chainId));

      // Initialize SDK automatically
      if (!SDK) {
        throw new Error('SDK not loaded yet');
      }

      const sdkInstance = new SDK({
        chainId: Number(network.chainId),
        rpcUrl: formData.rpcUrl,
        signer: web3Signer,
        ...(formData.pinataJwt && {
          ipfs: 'pinata',
          pinataJwt: formData.pinataJwt,
        }),
      });

      setSdk(sdkInstance);
      setStatus(`✅ Connected: ${userAddress.slice(0, 6)}...${userAddress.slice(-4)}`);
    } catch (error) {
      console.error('Connection error:', error);
      setStatus(`❌ ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Handle input change
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Create agent
  const handleCreateAgent = async () => {
    try {
      setLoading(true);
      setStatus('Creating agent...');

      if (!sdk) {
        throw new Error('SDK not initialized. Please connect wallet first.');
      }

      const { name, description, image, mcpEndpoint } = formData;

      if (!name || !description) {
        throw new Error('Name and description are required');
      }

      // Create agent
      const newAgent = sdk.createAgent(name, description, image);

      // Configure MCP endpoint
      if (mcpEndpoint) {
        await newAgent.setMCP(mcpEndpoint, '2025-06-18');
      }

      // Set trust models and active status
      newAgent.setTrust(true, true, false);
      newAgent.setActive(true);

      setAgent(newAgent);
      setStatus('✅ Agent created! Ready to register on-chain.');
    } catch (error) {
      console.error('Create agent error:', error);
      setStatus(`❌ ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Register agent on-chain
  const handleRegister = async () => {
    try {
      setLoading(true);
      setStatus('🦊 Check MetaMask for transaction approval...');

      if (!agent) {
        throw new Error('Please create agent first');
      }

      // Register on-chain with IPFS
      const result = await agent.registerIPFS();

      setAgentId(result.agentId);
      setTxHash(result.transaction?.hash || '');
      setStatus('🎉 Agent registered successfully!');
      
      console.log('Registration result:', result);
    } catch (error) {
      console.error('Registration error:', error);
      
      let errorMsg = error.message;
      if (error.code === 'ACTION_REJECTED' || error.code === 4001) {
        errorMsg = 'Transaction rejected by user';
      } else if (error.message?.includes('insufficient funds')) {
        errorMsg = 'Insufficient funds for gas';
      }
      
      setStatus(`❌ ${errorMsg}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-agent-container">
      <h1>Create Agent on ERC-8004</h1>
      
      {/* Status Display */}
      {status && (
        <div className={`status-message ${status.includes('❌') ? 'error' : status.includes('✅') || status.includes('🎉') ? 'success' : 'info'}`}>
          {status}
        </div>
      )}

      {/* Step 1: Connect Wallet */}
      <section className="step-section">
        <h2>Step 1: Connect Wallet</h2>
        {!address ? (
          <button 
            onClick={connectWallet}
            disabled={loading}
            className="btn-primary"
          >
            {loading ? 'Connecting...' : 'Connect MetaMask'}
          </button>
        ) : (
          <div className="wallet-info">
            <p>✅ Connected</p>
            <p className="address">Address: {address}</p>
            <p className="chain">Chain ID: {chainId}</p>
          </div>
        )}
      </section>

      {/* Step 2: Configure Agent */}
      <section className="step-section">
        <h2>Step 2: Configure Agent</h2>
        
        <div className="form-group">
          <label htmlFor="name">Agent Name *</label>
          <input
            type="text"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="My AI Assistant"
            disabled={!sdk}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="description">Description *</label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="An intelligent assistant for data analysis and insights"
            rows={4}
            disabled={!sdk}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="image">Image URL</label>
          <input
            type="text"
            id="image"
            name="image"
            value={formData.image}
            onChange={handleChange}
            placeholder="https://example.com/agent-avatar.png"
            disabled={!sdk}
          />
        </div>

        <div className="form-group">
          <label htmlFor="mcpEndpoint">MCP Endpoint (Model Context Protocol)</label>
          <input
            type="text"
            id="mcpEndpoint"
            name="mcpEndpoint"
            value={formData.mcpEndpoint}
            onChange={handleChange}
            placeholder="https://api.example.com/mcp"
            disabled={!sdk}
          />
        </div>

        <button
          onClick={handleCreateAgent}
          disabled={!sdk || loading || agent}
          className="btn-primary"
        >
          {agent ? '✓ Agent Created' : loading ? 'Creating...' : 'Create Agent'}
        </button>
      </section>

      {/* Step 3: Register On-Chain */}
      <section className="step-section">
        <h2>Step 3: Register On-Chain</h2>
        
        <p className="info-text">
          This will register your agent on the blockchain. 
          {formData.pinataJwt ? ' Metadata will be uploaded to IPFS.' : ' (No IPFS - configure Pinata JWT for full registration)'}
        </p>

        <button
          onClick={handleRegister}
          disabled={!agent || loading}
          className="btn-success"
        >
          {loading ? 'Registering...' : 'Register Agent'}
        </button>

        {/* Success Display */}
        {agentId && (
          <div className="success-box">
            <h3>🎉 Success!</h3>
            <div className="result-info">
              <p><strong>Agent ID:</strong> {agentId}</p>
              {txHash && (
                <>
                  <p><strong>Transaction:</strong></p>
                  <a 
                    href={`https://sepolia.etherscan.io/tx/${txHash}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="tx-link"
                  >
                    {txHash}
                  </a>
                </>
              )}
            </div>
            <div className="next-steps">
              <p>Your agent is now registered on-chain!</p>
              <code>
                const agent = await sdk.loadAgent("{agentId}");
              </code>
            </div>
          </div>
        )}
      </section>

      {/* Configuration Section */}
      <section className="config-section">
        <h3>⚙️ Advanced Configuration</h3>
        
        <div className="form-group">
          <label htmlFor="rpcUrl">RPC URL (Sepolia)</label>
          <input
            type="text"
            id="rpcUrl"
            name="rpcUrl"
            value={formData.rpcUrl}
            onChange={handleChange}
            placeholder="https://eth-sepolia.g.alchemy.com/v2/YOUR_KEY"
          />
        </div>

        <div className="form-group">
          <label htmlFor="pinataJwt">Pinata JWT (for IPFS)</label>
          <input
            type="password"
            id="pinataJwt"
            name="pinataJwt"
            value={formData.pinataJwt}
            onChange={handleChange}
            placeholder="Optional - for IPFS metadata storage"
          />
        </div>
      </section>

      <style jsx>{`
        .create-agent-container {
          max-width: 800px;
          margin: 0 auto;
          padding: 20px;
        }

        .status-message {
          padding: 15px;
          border-radius: 8px;
          margin-bottom: 20px;
          font-weight: 500;
        }

        .status-message.success {
          background: #d4edda;
          color: #155724;
          border: 1px solid #c3e6cb;
        }

        .status-message.error {
          background: #f8d7da;
          color: #721c24;
          border: 1px solid #f5c6cb;
        }

        .status-message.info {
          background: #d1ecf1;
          color: #0c5460;
          border: 1px solid #bee5eb;
        }

        .step-section {
          background: #f8f9fa;
          padding: 20px;
          border-radius: 8px;
          margin-bottom: 20px;
        }

        .form-group {
          margin-bottom: 15px;
        }

        .form-group label {
          display: block;
          margin-bottom: 5px;
          font-weight: 600;
          color: #333;
        }

        .form-group input,
        .form-group textarea {
          width: 100%;
          padding: 10px;
          border: 1px solid #ddd;
          border-radius: 6px;
          font-size: 14px;
        }

        .form-group input:focus,
        .form-group textarea:focus {
          outline: none;
          border-color: #667eea;
        }

        .btn-primary,
        .btn-success {
          padding: 12px 24px;
          font-size: 14px;
          font-weight: 600;
          border: none;
          border-radius: 6px;
          cursor: pointer;
          transition: all 0.3s;
          margin-top: 10px;
        }

        .btn-primary {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
        }

        .btn-success {
          background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);
          color: white;
        }

        .btn-primary:hover:not(:disabled),
        .btn-success:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        }

        .btn-primary:disabled,
        .btn-success:disabled {
          background: #ccc;
          cursor: not-allowed;
          transform: none;
        }

        .wallet-info {
          background: white;
          padding: 15px;
          border-radius: 6px;
        }

        .wallet-info .address {
          font-family: monospace;
          font-size: 12px;
          color: #666;
        }

        .success-box {
          background: #d4edda;
          border: 1px solid #c3e6cb;
          padding: 20px;
          border-radius: 8px;
          margin-top: 20px;
        }

        .result-info {
          margin: 15px 0;
        }

        .result-info p {
          margin: 5px 0;
        }

        .tx-link {
          color: #667eea;
          text-decoration: none;
          word-break: break-all;
        }

        .tx-link:hover {
          text-decoration: underline;
        }

        .next-steps {
          margin-top: 15px;
          padding-top: 15px;
          border-top: 1px solid #c3e6cb;
        }

        .next-steps code {
          display: block;
          background: white;
          padding: 10px;
          border-radius: 4px;
          margin-top: 10px;
          font-size: 12px;
        }

        .config-section {
          background: #fff3cd;
          border: 1px solid #ffeeba;
          padding: 20px;
          border-radius: 8px;
          margin-top: 20px;
        }

        .info-text {
          color: #666;
          font-size: 14px;
          margin-bottom: 15px;
        }
      `}</style>
    </div>
  );
};

export default CreateAgentPage;
