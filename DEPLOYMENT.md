# GmGnBot Smart Contract Deployment Guide

This guide will walk you through deploying the GmGnBot smart contract to Base network.

## Prerequisites

- MetaMask wallet with ETH on Base Sepolia (for testing) or Base Mainnet (for production)
- Basic understanding of smart contracts and blockchain

## Getting Test ETH for Base Sepolia

1. Get Sepolia ETH from [Sepolia Faucet](https://sepoliafaucet.com/)
2. Bridge to Base Sepolia using [Base Bridge](https://bridge.base.org/)

Alternative faucets:
- [Coinbase Faucet](https://portal.cdp.coinbase.com/products/faucet)
- [QuickNode Faucet](https://faucet.quicknode.com/base/sepolia)

## Deployment Methods

### Method 1: Using Remix (Easiest - Recommended)

1. **Open Remix IDE**
   - Go to [remix.ethereum.org](https://remix.ethereum.org)

2. **Create Contract File**
   - In the File Explorer, create a new file: `GmGnBot.sol`
   - Copy and paste the contract code from `GmGnBot.sol` in this repository

3. **Compile the Contract**
   - Click on the "Solidity Compiler" tab (left sidebar)
   - Select compiler version: `0.8.0` or higher
   - Click "Compile GmGnBot.sol"
   - Ensure there are no errors

4. **Deploy to Base Sepolia (Testing)**
   - Click on the "Deploy & Run Transactions" tab
   - In "Environment", select **"Injected Provider - MetaMask"**
   - MetaMask will pop up - make sure you're connected to **Base Sepolia** network
   - If Base Sepolia is not in your MetaMask:
     - Network Name: `Base Sepolia`
     - RPC URL: `https://sepolia.base.org`
     - Chain ID: `84532`
     - Currency Symbol: `ETH`
     - Block Explorer: `https://sepolia.basescan.org`
   - Under "Contract", select `GmGnBot`
   - Click **"Deploy"**
   - Confirm the transaction in MetaMask
   - Wait for deployment to complete

5. **Copy Contract Address**
   - After deployment, you'll see the contract under "Deployed Contracts"
   - Click the copy button next to the contract address
   - **Save this address - you'll need it for the frontend!**

6. **Verify Deployment (Optional but Recommended)**
   - Go to [Base Sepolia Explorer](https://sepolia.basescan.org)
   - Paste your contract address in the search
   - You should see your contract with the deployment transaction

### Method 2: Using Hardhat (Advanced)

1. **Initialize Project**
```bash
mkdir gmgnbot-deployment
cd gmgnbot-deployment
npm init -y
npm install --save-dev hardhat @nomicfoundation/hardhat-toolbox
npx hardhat init
```

2. **Copy Contract**
```bash
# Copy GmGnBot.sol to contracts/ directory
cp ../GmGnBot.sol contracts/
```

3. **Configure Hardhat**

Edit `hardhat.config.js`:

```javascript
require("@nomicfoundation/hardhat-toolbox");

// IMPORTANT: Never commit your private key!
// Use environment variables or a secrets manager
const PRIVATE_KEY = process.env.PRIVATE_KEY || "";

module.exports = {
  solidity: "0.8.19",
  networks: {
    baseSepolia: {
      url: "https://sepolia.base.org",
      accounts: PRIVATE_KEY ? [PRIVATE_KEY] : [],
      chainId: 84532,
    },
    base: {
      url: "https://mainnet.base.org",
      accounts: PRIVATE_KEY ? [PRIVATE_KEY] : [],
      chainId: 8453,
    },
  },
  etherscan: {
    apiKey: {
      baseSepolia: process.env.BASESCAN_API_KEY || "",
      base: process.env.BASESCAN_API_KEY || "",
    },
  },
};
```

4. **Create Deployment Script**

Create `scripts/deploy.js`:

```javascript
const hre = require("hardhat");

async function main() {
  console.log("Deploying GmGnBot contract...");

  const GmGnBot = await hre.ethers.getContractFactory("GmGnBot");
  const gmGnBot = await GmGnBot.deploy();

  await gmGnBot.deployed();

  console.log("GmGnBot deployed to:", gmGnBot.address);
  console.log("\nUpdate config.js with this address:");
  console.log(`CONTRACT_ADDRESS: '${gmGnBot.address}'`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
```

5. **Deploy**

```bash
# Set your private key (NEVER commit this!)
export PRIVATE_KEY="your_private_key_here"

# Deploy to Base Sepolia
npx hardhat run scripts/deploy.js --network baseSepolia

# Deploy to Base Mainnet (when ready)
npx hardhat run scripts/deploy.js --network base
```

6. **Verify Contract (Optional)**

```bash
# Get API key from https://basescan.org/myapikey
export BASESCAN_API_KEY="your_api_key"

npx hardhat verify --network baseSepolia YOUR_CONTRACT_ADDRESS
```

## Configure Frontend

After deploying your contract:

1. **Open `config.js`**

2. **Update the CONTRACT_ADDRESS**
```javascript
const CONFIG = {
    CONTRACT_ADDRESS: '0xYourDeployedContractAddress', // Paste your contract address here
    ACTIVE_NETWORK: 'BASE_SEPOLIA' // or 'BASE_MAINNET'
};
```

3. **Save the file**

4. **Open `index.html` in your browser**

The app will now use your deployed contract! You'll see:
- Mode: 🔗 On-Chain (Contract)
- All messages will be stored on the blockchain
- You'll need to pay gas fees for each GM/GN message

## Testing Your Contract

1. **Connect MetaMask** to the app
2. **Switch to Base Sepolia** (should happen automatically)
3. **Click GM or GN**
   - MetaMask will pop up asking for transaction confirmation
   - You'll see the gas fee (should be very low on Base)
   - Confirm the transaction
4. **Wait for confirmation** (usually 1-2 seconds on Base)
5. **Check the message feed** - your message should appear!

## View Your Contract

### On Base Sepolia
- Explorer: https://sepolia.basescan.org/address/YOUR_CONTRACT_ADDRESS
- You can see all transactions, events, and contract calls

### On Base Mainnet
- Explorer: https://basescan.org/address/YOUR_CONTRACT_ADDRESS

## Troubleshooting

### "Insufficient funds" error
- Make sure you have ETH on Base Sepolia
- Use a faucet to get test ETH

### Contract not responding
- Check that CONTRACT_ADDRESS in config.js is correct
- Make sure you're on the right network (Base Sepolia or Base Mainnet)
- Check browser console for errors (F12)

### Transaction fails
- Try increasing gas limit in MetaMask
- Make sure you have enough ETH for gas
- Check if contract is verified on BaseScan

### Wrong network
- The app will automatically prompt you to switch to Base
- If not, manually switch in MetaMask

## Gas Costs (Approximate)

On Base Sepolia (testnet):
- Deploy contract: ~$0 (test ETH)
- Send GM/GN: ~$0.0001 - $0.001

On Base Mainnet:
- Deploy contract: ~$0.10 - $0.50
- Send GM/GN: ~$0.001 - $0.01

Base is extremely cheap compared to Ethereum mainnet!

## Security Notes

1. **Never share your private key**
2. **Test on Sepolia first** before deploying to mainnet
3. **Verify contract source code** on BaseScan for transparency
4. **Start with small amounts** when testing
5. **The contract is immutable** once deployed - test thoroughly!

## Next Steps

After successful deployment:
- Share your app with friends on Base
- Add more features (see main README)
- Consider verifying your contract for transparency
- Monitor your contract on BaseScan

## Support

- [Base Documentation](https://docs.base.org)
- [Base Discord](https://discord.gg/buildonbase)
- [Remix Documentation](https://remix-ide.readthedocs.io)
- [Hardhat Documentation](https://hardhat.org/docs)

Happy building on Base! 🔵
