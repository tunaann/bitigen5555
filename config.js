// Configuration for GmGnBot
// After deploying the contract, update CONTRACT_ADDRESS with your deployed contract address

const CONFIG = {
    // Set this to your deployed contract address
    // Leave empty to use localStorage mode (no blockchain interaction)
    CONTRACT_ADDRESS: '', // e.g., '0x1234567890123456789012345678901234567890'

    // Network configurations
    NETWORKS: {
        BASE_MAINNET: {
            chainId: '0x2105', // 8453 in decimal
            chainName: 'Base',
            nativeCurrency: {
                name: 'Ethereum',
                symbol: 'ETH',
                decimals: 18
            },
            rpcUrls: ['https://mainnet.base.org'],
            blockExplorerUrls: ['https://basescan.org']
        },
        BASE_SEPOLIA: {
            chainId: '0x14a34', // 84532 in decimal
            chainName: 'Base Sepolia',
            nativeCurrency: {
                name: 'Ethereum',
                symbol: 'ETH',
                decimals: 18
            },
            rpcUrls: ['https://sepolia.base.org'],
            blockExplorerUrls: ['https://sepolia.basescan.org']
        }
    },

    // Set to 'BASE_MAINNET' for production or 'BASE_SEPOLIA' for testing
    ACTIVE_NETWORK: 'BASE_SEPOLIA'
};

// Helper to check if contract mode is enabled
CONFIG.isContractMode = () => CONFIG.CONTRACT_ADDRESS && CONFIG.CONTRACT_ADDRESS.length > 0;

// Get the active network configuration
CONFIG.getNetwork = () => CONFIG.NETWORKS[CONFIG.ACTIVE_NETWORK];
