/**
 * Unit tests for different signer configuration methods
 * Tests both private key string and ethers Wallet/Signer objects
 */

import { SDK } from '../src/index';
import { ethers } from 'ethers';
import { CHAIN_ID, RPC_URL, AGENT_PRIVATE_KEY } from './config';

describe('SDK Signer Configuration Methods', () => {
  describe('Method 1: Private Key String', () => {
    it('should initialize SDK with private key string', () => {
      const sdk = new SDK({
        chainId: CHAIN_ID,
        rpcUrl: RPC_URL,
        signer: AGENT_PRIVATE_KEY,
      });

      expect(sdk).toBeDefined();
      expect(sdk.isReadOnly).toBe(false);
      expect(sdk.web3Client.signer).toBeDefined();
    });

    it('should have valid signer address with private key', () => {
      const sdk = new SDK({
        chainId: CHAIN_ID,
        rpcUrl: RPC_URL,
        signer: AGENT_PRIVATE_KEY,
      });

      const address = sdk.web3Client.address;
      expect(address).toBeDefined();
      expect(address).toMatch(/^0x[a-fA-F0-9]{40}$/);
    });

    it('should be able to create agents with private key signer', () => {
      const sdk = new SDK({
        chainId: CHAIN_ID,
        rpcUrl: RPC_URL,
        signer: AGENT_PRIVATE_KEY,
      });

      const agent = sdk.createAgent(
        'Test Agent',
        'Test Description',
        'https://example.com/image.png'
      );

      expect(agent).toBeDefined();
      expect(agent.name).toBe('Test Agent');
    });

    it('should fail gracefully with invalid private key', () => {
      expect(() => {
        new SDK({
          chainId: CHAIN_ID,
          rpcUrl: RPC_URL,
          signer: 'invalid-key',
        });
      }).toThrow();
    });
  });

  describe('Method 2: Ethers Wallet Object', () => {
    it('should initialize SDK with ethers Wallet object', () => {
      const wallet = new ethers.Wallet(AGENT_PRIVATE_KEY);
      
      const sdk = new SDK({
        chainId: CHAIN_ID,
        rpcUrl: RPC_URL,
        signer: wallet,
      });

      expect(sdk).toBeDefined();
      expect(sdk.isReadOnly).toBe(false);
      expect(sdk.web3Client.signer).toBeDefined();
    });

    it('should have same address from Wallet and SDK', () => {
      const wallet = new ethers.Wallet(AGENT_PRIVATE_KEY);
      
      const sdk = new SDK({
        chainId: CHAIN_ID,
        rpcUrl: RPC_URL,
        signer: wallet,
      });

      const sdkAddress = sdk.web3Client.address;
      expect(sdkAddress).toBe(wallet.address);
    });

    it('should be able to create agents with Wallet signer', () => {
      const wallet = new ethers.Wallet(AGENT_PRIVATE_KEY);
      
      const sdk = new SDK({
        chainId: CHAIN_ID,
        rpcUrl: RPC_URL,
        signer: wallet,
      });

      const agent = sdk.createAgent(
        'Test Agent with Wallet',
        'Created using Wallet object',
        'https://example.com/image.png'
      );

      expect(agent).toBeDefined();
      expect(agent.name).toBe('Test Agent with Wallet');
    });

    it('should work with connected Wallet', () => {
      const provider = new ethers.JsonRpcProvider(RPC_URL);
      const wallet = new ethers.Wallet(AGENT_PRIVATE_KEY, provider);
      
      const sdk = new SDK({
        chainId: CHAIN_ID,
        rpcUrl: RPC_URL,
        signer: wallet,
      });

      expect(sdk).toBeDefined();
      expect(sdk.isReadOnly).toBe(false);
      expect(sdk.web3Client.address).toBe(wallet.address);
    });

    it('should handle random Wallet', () => {
      const randomWallet = ethers.Wallet.createRandom();
      
      const sdk = new SDK({
        chainId: CHAIN_ID,
        rpcUrl: RPC_URL,
        signer: randomWallet,
      });

      expect(sdk).toBeDefined();
      expect(sdk.isReadOnly).toBe(false);
      expect(sdk.web3Client.address).toBe(randomWallet.address);
    });
  });

  describe('Method 3: Generic Signer', () => {
    it('should work with generic Signer from provider', async () => {
      // Simulate getting a signer from a provider
      const wallet = new ethers.Wallet(AGENT_PRIVATE_KEY);
      const provider = new ethers.JsonRpcProvider(RPC_URL);
      const signer = wallet.connect(provider);
      
      const sdk = new SDK({
        chainId: CHAIN_ID,
        rpcUrl: RPC_URL,
        signer: signer,
      });

      expect(sdk).toBeDefined();
      expect(sdk.isReadOnly).toBe(false);
      
      // For generic Signer, use async getAddress()
      const address = await sdk.web3Client.getAddress();
      expect(address).toBe(wallet.address);
    });

    it('should get address asynchronously from Signer', async () => {
      const wallet = new ethers.Wallet(AGENT_PRIVATE_KEY);
      const provider = new ethers.JsonRpcProvider(RPC_URL);
      const signer = wallet.connect(provider);
      
      const sdk = new SDK({
        chainId: CHAIN_ID,
        rpcUrl: RPC_URL,
        signer: signer,
      });

      const address = await sdk.web3Client.getAddress();
      expect(address).toBeDefined();
      expect(address).toMatch(/^0x[a-fA-F0-9]{40}$/);
    });
  });

  describe('Method 4: Read-Only Mode (No Signer)', () => {
    it('should initialize SDK without signer', () => {
      const sdk = new SDK({
        chainId: CHAIN_ID,
        rpcUrl: RPC_URL,
      });

      expect(sdk).toBeDefined();
      expect(sdk.isReadOnly).toBe(true);
      expect(sdk.web3Client.signer).toBeUndefined();
    });

    it('should return undefined for address in read-only mode', () => {
      const sdk = new SDK({
        chainId: CHAIN_ID,
        rpcUrl: RPC_URL,
      });

      expect(sdk.web3Client.address).toBeUndefined();
    });

    it('should return undefined for async getAddress in read-only mode', async () => {
      const sdk = new SDK({
        chainId: CHAIN_ID,
        rpcUrl: RPC_URL,
      });

      const address = await sdk.web3Client.getAddress();
      expect(address).toBeUndefined();
    });

    it('should be able to create agents in read-only mode', () => {
      const sdk = new SDK({
        chainId: CHAIN_ID,
        rpcUrl: RPC_URL,
      });

      const agent = sdk.createAgent(
        'Read-Only Agent',
        'Created in read-only mode',
        'https://example.com/image.png'
      );

      expect(agent).toBeDefined();
      expect(agent.name).toBe('Read-Only Agent');
    });
  });

  describe('Signer Comparison', () => {
    it('should produce same address for private key string and Wallet object', () => {
      const sdk1 = new SDK({
        chainId: CHAIN_ID,
        rpcUrl: RPC_URL,
        signer: AGENT_PRIVATE_KEY,
      });

      const wallet = new ethers.Wallet(AGENT_PRIVATE_KEY);
      const sdk2 = new SDK({
        chainId: CHAIN_ID,
        rpcUrl: RPC_URL,
        signer: wallet,
      });

      expect(sdk1.web3Client.address).toBe(sdk2.web3Client.address);
    });

    it('should have identical signer capabilities', async () => {
      const sdk1 = new SDK({
        chainId: CHAIN_ID,
        rpcUrl: RPC_URL,
        signer: AGENT_PRIVATE_KEY,
      });

      const wallet = new ethers.Wallet(AGENT_PRIVATE_KEY);
      const sdk2 = new SDK({
        chainId: CHAIN_ID,
        rpcUrl: RPC_URL,
        signer: wallet,
      });

      // Both should be able to sign messages
      const message = 'Test message';
      const signature1 = await sdk1.web3Client.signMessage(message);
      const signature2 = await sdk2.web3Client.signMessage(message);

      expect(signature1).toBe(signature2);
    });
  });

  describe('Edge Cases', () => {
    it('should handle undefined signer', () => {
      const sdk = new SDK({
        chainId: CHAIN_ID,
        rpcUrl: RPC_URL,
        signer: undefined,
      });

      expect(sdk.isReadOnly).toBe(true);
    });

    it('should handle empty string signer', () => {
      expect(() => {
        new SDK({
          chainId: CHAIN_ID,
          rpcUrl: RPC_URL,
          signer: '',
        });
      }).toThrow();
    });

    it('should preserve Wallet properties', () => {
      const wallet = new ethers.Wallet(AGENT_PRIVATE_KEY);
      const originalAddress = wallet.address;
      
      const sdk = new SDK({
        chainId: CHAIN_ID,
        rpcUrl: RPC_URL,
        signer: wallet,
      });

      // Original wallet should not be modified
      expect(wallet.address).toBe(originalAddress);
    });
  });
});
