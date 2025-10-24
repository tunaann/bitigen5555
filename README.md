# GM GN Bot - Base Network

A simple web application where users can connect their MetaMask wallet and send "GM" (Good Morning) or "GN" (Good Night) messages on the Base blockchain.

## Features

- MetaMask wallet integration
- Automatic network switching to Base (Sepolia testnet)
- Send GM/GN messages
- View recent messages from all users
- Track your personal GM/GN statistics
- Responsive design for mobile and desktop

## Prerequisites

- MetaMask browser extension installed
- Modern web browser (Chrome, Firefox, Brave, etc.)

## Setup Instructions

### Option 1: Simple Setup (No Smart Contract)

The current version stores messages in localStorage for simplicity. This is perfect for testing and demo purposes.

1. Clone this repository or download the files
2. Open `index.html` in your web browser
3. Click "Connect MetaMask"
4. Approve the network switch to Base Sepolia (if prompted)
5. Start saying GM or GN!

### Option 2: Deploy Smart Contract (On-Chain Storage)

For production use with on-chain message storage:

#### 1. Deploy the Smart Contract

The `GmGnBot.sol` contract can be deployed to Base network using:

**Using Remix:**
1. Go to [remix.ethereum.org](https://remix.ethereum.org)
2. Create a new file and paste the `GmGnBot.sol` code
3. Compile the contract (Solidity version 0.8.0 or higher)
4. Deploy to Base Sepolia:
   - Select "Injected Provider - MetaMask" in the Environment
   - Make sure MetaMask is connected to Base Sepolia
   - Click "Deploy"
   - Confirm the transaction in MetaMask

**Using Hardhat:**
```bash
npm install --save-dev hardhat @nomiclabs/hardhat-ethers ethers
npx hardhat init
# Copy GmGnBot.sol to contracts/
# Configure hardhat.config.js for Base network
npx hardhat run scripts/deploy.js --network base-sepolia
```

#### 2. Update the Frontend

After deploying the contract, you'll need to modify `app.js` to interact with it:

1. Add the contract address at the top of `app.js`:
```javascript
const CONTRACT_ADDRESS = 'YOUR_DEPLOYED_CONTRACT_ADDRESS';
const CONTRACT_ABI = [/* paste ABI here */];
```

2. Update the `sendGreeting` function to interact with the smart contract instead of localStorage

## Network Configuration

The app is configured to use **Base Sepolia Testnet** by default.

### Base Sepolia (Testnet)
- Chain ID: 84532 (0x14a34)
- RPC URL: https://sepolia.base.org
- Explorer: https://sepolia.basescan.org
- Faucet: [Get testnet ETH](https://docs.base.org/tools/network-faucets)

### Base Mainnet (Production)
To switch to mainnet, edit `app.js` and change:
```javascript
const REQUIRED_NETWORK = BASE_MAINNET; // Change from BASE_SEPOLIA
```

- Chain ID: 8453 (0x2105)
- RPC URL: https://mainnet.base.org
- Explorer: https://basescan.org

## File Structure

```
.
├── index.html          # Main HTML file
├── styles.css          # Styling and layout
├── app.js              # JavaScript for MetaMask integration
├── GmGnBot.sol         # Smart contract (optional)
└── README.md           # This file
```

## How It Works

1. **Connect Wallet**: Users connect their MetaMask wallet to the app
2. **Network Check**: App verifies user is on Base network, or prompts to switch
3. **Send Messages**: Users can click GM or GN buttons to send messages
4. **View Messages**: Recent messages are displayed in the feed
5. **Track Stats**: Users can see their personal GM/GN counts

## Current Implementation

The current version uses **localStorage** for message storage, which means:
- Messages are stored locally in your browser
- Messages are not shared between different browsers/devices
- No gas fees required
- Perfect for testing and demonstrations

To enable true on-chain storage:
- Deploy the `GmGnBot.sol` smart contract
- Update `app.js` to interact with the contract
- Users will pay small gas fees for each message

## Customization

### Change Colors
Edit `styles.css` to customize the color scheme:
```css
/* Primary gradient */
background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);

/* GM button gradient */
background: linear-gradient(135deg, #f6d365 0%, #fda085 100%);

/* GN button gradient */
background: linear-gradient(135deg, #a8edea 0%, #667eea 100%);
```

### Add Features
Some ideas for enhancement:
- Streak tracking (consecutive days of GM/GN)
- Leaderboard of top users
- Profile pictures using ENS
- Time-based rewards
- Social features (follow users, etc.)

## Getting Test ETH

To use Base Sepolia testnet:
1. Get Sepolia ETH from [Sepolia Faucet](https://sepoliafaucet.com/)
2. Bridge to Base Sepolia using [Base Bridge](https://bridge.base.org/)

Or use these alternative faucets:
- [Coinbase Faucet](https://portal.cdp.coinbase.com/products/faucet)
- [QuickNode Faucet](https://faucet.quicknode.com/base/sepolia)

## Troubleshooting

### MetaMask not detected
- Make sure MetaMask extension is installed and enabled
- Try refreshing the page
- Check browser console for errors

### Network switch fails
- Manually add Base network to MetaMask
- Go to Settings > Networks > Add Network
- Use the network details provided above

### Messages not appearing
- Check that you're connected to the correct network
- Try refreshing the page
- Clear localStorage and reconnect wallet

## Security Notes

- Never share your private keys or seed phrase
- Always verify the network you're connected to
- Test with small amounts first
- Review transaction details before confirming

## License

MIT License - feel free to use and modify as needed

## Contributing

Feel free to submit issues, fork the repository, and create pull requests for any improvements.

## Resources

- [Base Documentation](https://docs.base.org)
- [MetaMask Documentation](https://docs.metamask.io)
- [Ethers.js Documentation](https://docs.ethers.io/v5/)
- [Solidity Documentation](https://docs.soliditylang.org)

## Support

For questions or issues:
- Open an issue on GitHub
- Check Base Discord community
- Review MetaMask support docs

---

Built with love for the Base ecosystem
