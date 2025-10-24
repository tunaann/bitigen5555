# GM GN Bot - Base Network

A simple web application where users can connect their MetaMask wallet and send "GM" (Good Morning) or "GN" (Good Night) messages on the Base blockchain.

**NEW**: Now supports both localStorage mode (gas-free) and on-chain mode (using smart contract)!

## Features

- 🦊 MetaMask wallet integration
- 🔄 Automatic network switching to Base
- 🌅 Send GM (Good Morning) messages
- 🌙 Send GN (Good Night) messages
- 📊 View recent messages from all users
- 📈 Track your personal GM/GN statistics
- 📱 Responsive design for mobile and desktop
- 🔗 **Dual Mode Support:**
  - **Local Storage Mode**: Gas-free, perfect for testing
  - **On-Chain Mode**: Real blockchain transactions on Base

## Quick Start

### Local Storage Mode (No Smart Contract - Instant Setup)

1. Download or clone this repository
2. Open `index.html` in your web browser
3. Click "Connect MetaMask"
4. Start saying GM or GN! (No gas fees!)

The app will show: `Mode: 💾 Local Storage`

### On-Chain Mode (With Smart Contract)

For real blockchain transactions on Base:

1. **Deploy the smart contract** (see [DEPLOYMENT.md](DEPLOYMENT.md) for detailed instructions)
2. **Update `config.js`** with your deployed contract address:
   ```javascript
   const CONFIG = {
       CONTRACT_ADDRESS: '0xYourContractAddress', // Paste your deployed contract address
       ACTIVE_NETWORK: 'BASE_SEPOLIA' // or 'BASE_MAINNET'
   };
   ```
3. **Open `index.html`** in your browser
4. **Connect MetaMask** and start sending GM/GN on-chain!

The app will show: `Mode: 🔗 On-Chain (Contract)`

📘 **Full deployment guide**: See [DEPLOYMENT.md](DEPLOYMENT.md)

## How It Works

The app automatically detects which mode to use:

- **If `CONTRACT_ADDRESS` is set in `config.js`**: Uses on-chain mode
  - Messages stored on Base blockchain
  - Requires gas fees (very cheap on Base!)
  - Transactions are permanent and transparent
  - Stats tracked by smart contract

- **If `CONTRACT_ADDRESS` is empty**: Uses local storage mode
  - Messages stored in browser
  - No gas fees
  - Perfect for testing
  - No wallet needed (but still requires MetaMask for demo)

## Prerequisites

- MetaMask browser extension ([Install MetaMask](https://metamask.io))
- Modern web browser (Chrome, Firefox, Brave, Edge, etc.)
- For on-chain mode: ETH on Base Sepolia (testnet) or Base Mainnet

## Network Configuration

### Base Sepolia (Testnet - Default)
- **Chain ID**: 84532 (0x14a34)
- **RPC URL**: https://sepolia.base.org
- **Explorer**: https://sepolia.basescan.org
- **Faucet**: [Get free test ETH](https://docs.base.org/tools/network-faucets)

### Base Mainnet (Production)
- **Chain ID**: 8453 (0x2105)
- **RPC URL**: https://mainnet.base.org
- **Explorer**: https://basescan.org

To switch networks, edit `config.js`:
```javascript
ACTIVE_NETWORK: 'BASE_MAINNET' // Change from 'BASE_SEPOLIA'
```

## File Structure

```
.
├── index.html          # Main HTML structure
├── styles.css          # Styling and responsive design
├── app.js              # Main application logic
├── config.js           # Configuration (contract address, network)
├── contractABI.js      # Smart contract ABI
├── GmGnBot.sol         # Solidity smart contract
├── DEPLOYMENT.md       # Detailed deployment guide
└── README.md           # This file
```

## Smart Contract Functions

The `GmGnBot.sol` contract provides:

- `sendGM()` - Send a GM message on-chain
- `sendGN()` - Send a GN message on-chain
- `getRecentMessages(uint256 count)` - Get recent messages
- `getUserStats(address user)` - Get user's GM/GN counts
- `getTotalMessages()` - Get total message count
- `getTotalStats()` - Get total GM/GN counts across all users

## Getting Test ETH

For Base Sepolia testnet:

1. Get Sepolia ETH from [Sepolia Faucet](https://sepoliafaucet.com/)
2. Bridge to Base Sepolia at [Base Bridge](https://bridge.base.org/)

Alternative faucets:
- [Coinbase Wallet Faucet](https://portal.cdp.coinbase.com/products/faucet)
- [QuickNode Faucet](https://faucet.quicknode.com/base/sepolia)

## Customization

### Change Colors

Edit `styles.css`:
```css
/* Primary gradient */
background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);

/* GM button */
background: linear-gradient(135deg, #f6d365 0%, #fda085 100%);

/* GN button */
background: linear-gradient(135deg, #a8edea 0%, #667eea 100%);
```

### Add Features

Ideas for enhancement:
- 🔥 Streak tracking (consecutive days)
- 🏆 Leaderboard system
- 🖼️ NFT rewards for milestones
- 👥 Social features (follow users)
- 📅 Calendar view of messages
- 🎨 Custom emoji/themes
- 💬 Comments on messages
- 🎁 Rewards for early users

## Gas Costs (Approximate)

### Base Sepolia (Testnet)
- Deploy contract: Free (test ETH)
- Send GM/GN: ~$0 (test ETH)

### Base Mainnet
- Deploy contract: ~$0.10 - $0.50
- Send GM/GN: ~$0.001 - $0.01

*Base is incredibly cheap compared to Ethereum mainnet!*

## Troubleshooting

### MetaMask not detected
- Ensure MetaMask extension is installed and enabled
- Try refreshing the page
- Check browser console (F12) for errors

### Network switch fails
- Manually add Base network to MetaMask
- Go to Settings → Networks → Add Network
- Use network details from above

### Contract not responding
- Verify `CONTRACT_ADDRESS` in `config.js` is correct
- Ensure you're on the right network (Sepolia/Mainnet)
- Check contract on BaseScan explorer
- Try clearing cache and reloading

### Transaction fails
- Ensure you have enough ETH for gas
- Try increasing gas limit in MetaMask
- Check if contract is verified on BaseScan

### Messages not appearing
- For on-chain mode: Wait for transaction confirmation
- For local mode: Check browser console for errors
- Try clearing localStorage and reconnecting wallet

## Development

### Local Development
```bash
# No build process needed - just open index.html!
# For local server (optional):
python -m http.server 8000
# Visit http://localhost:8000
```

### Testing
1. Test in local storage mode first
2. Deploy to Base Sepolia testnet
3. Test on-chain functionality
4. Deploy to mainnet when ready

## Security Notes

- ✅ Never share your private key or seed phrase
- ✅ Always verify the network you're connected to
- ✅ Test on Sepolia before deploying to mainnet
- ✅ Start with small amounts
- ✅ Review transaction details before confirming
- ✅ The contract is immutable once deployed

## Contributing

Feel free to:
- Report bugs via GitHub Issues
- Submit pull requests
- Suggest features
- Fork and customize

## Resources

- [Base Documentation](https://docs.base.org)
- [Base Discord](https://discord.gg/buildonbase)
- [MetaMask Docs](https://docs.metamask.io)
- [Ethers.js Docs](https://docs.ethers.io/v5/)
- [Solidity Docs](https://docs.soliditylang.org)

## Community

- Share your GM/GN on Twitter with #GMonBase
- Join the Base community
- Build more cool apps on Base!

## License

MIT License - free to use and modify

## Support

For questions or issues:
- Check [DEPLOYMENT.md](DEPLOYMENT.md) for deployment help
- Open a GitHub issue
- Ask in Base Discord

---

**Built with ❤️ for the Base ecosystem**

🔵 **Base**: Fast. Cheap. Onchain.
