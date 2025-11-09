# Fix Build Error on Ubuntu Server

## Problem
The build fails with errors about missing exports from `subgraph-types.js`:
- `AgentRegistrationFile` not exported
- `Agent` not exported

## Root Cause
The files on your Ubuntu server are outdated. The fix has already been applied locally but needs to be synced to the server.

## Solution

### Option 1: Pull Latest Changes (Recommended)

```bash
# On your Ubuntu server
cd /path/to/agent0-ts

# Pull latest changes
git pull origin main

# Clean and rebuild
rm -rf dist/ node_modules/
npm install
npm run build
```

### Option 2: Manual Fix (If git pull doesn't work)

If you can't pull from git, manually update these files on your Ubuntu server:

#### 1. Fix `src/core/subgraph-client.ts`

Make sure lines 8-30 look like this (add local type definitions):

```typescript
import { GraphQLClient } from 'graphql-request';
import type { AgentSummary, SearchParams } from '../models/interfaces.js';
import { normalizeAddress } from '../utils/validation.js';

// Minimal types for subgraph data
type Agent = {
  id: string;
  chainId: string;
  agentId: string;
  owner: string;
  operators: string[];
  agentURI: string;
  createdAt: string;
  updatedAt: string;
};

type AgentRegistrationFile = {
  name?: string;
  image?: string;
  description?: string;
  ens?: string;
  did?: string;
  agentWallet?: string;
  supportedTrusts?: string[];
  a2aSkills?: string[];
  mcpTools?: string[];
  mcpPrompts?: string[];
  // ... rest of the properties
};
```

**Remove any import line that looks like:**
```typescript
// DELETE THIS LINE if it exists:
import type { Agent, AgentRegistrationFile } from '../models/generated/subgraph-types.js';
```

#### 2. Check `src/core/sdk.ts`

Make sure there is **NO** import from `subgraph-types.js`. Remove any line like:

```typescript
// DELETE THIS LINE if it exists:
import type { AgentRegistrationFile as SubgraphRegistrationFile } from '../models/generated/subgraph-types.js';
```

### Option 3: Copy Files Directly

If you have SSH access, copy the fixed files from your local machine:

```bash
# From your local machine
scp src/core/subgraph-client.ts user@ubuntu-server:/path/to/agent0-ts/src/core/
scp src/core/sdk.ts user@ubuntu-server:/path/to/agent0-ts/src/core/
scp src/core/web3-client.ts user@ubuntu-server:/path/to/agent0-ts/src/core/

# Then SSH to server and rebuild
ssh user@ubuntu-server
cd /path/to/agent0-ts
npm run build
```

## Verify the Fix

After applying any of the above solutions, run:

```bash
npm run build
```

You should see:
```
✔ Parse Configuration
✔ Generate outputs
# Build completes successfully with no errors
```

## Why This Happened

The GraphQL code generator creates a `subgraph-types.ts` file, but it doesn't include the specific types we need (`Agent` and `AgentRegistrationFile`). The fix is to:

1. Define these types locally in `subgraph-client.ts`
2. Remove any imports trying to use them from the generated file
3. This makes the code independent of the generated types

## Prevention

Always run these commands after pulling code:

```bash
npm install      # Update dependencies
npm run build    # Rebuild the project
```

## Still Having Issues?

If the build still fails after trying all options above:

1. Check the exact error message
2. Verify you're in the correct directory
3. Make sure Node.js version is >= 18.0.0: `node --version`
4. Try cleaning everything:
   ```bash
   rm -rf dist/ node_modules/ package-lock.json
   npm install
   npm run build
   ```

## Contact

If you need more help, check the files in this repository:
- `src/core/subgraph-client.ts` - Should have local type definitions
- `src/core/sdk.ts` - Should NOT import from subgraph-types
- `src/core/web3-client.ts` - Should handle browser signers correctly
