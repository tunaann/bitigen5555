// Base Network Configuration
const BASE_MAINNET = {
    chainId: '0x2105', // 8453 in decimal
    chainName: 'Base',
    nativeCurrency: {
        name: 'Ethereum',
        symbol: 'ETH',
        decimals: 18
    },
    rpcUrls: ['https://mainnet.base.org'],
    blockExplorerUrls: ['https://basescan.org']
};

const BASE_SEPOLIA = {
    chainId: '0x14a34', // 84532 in decimal
    chainName: 'Base Sepolia',
    nativeCurrency: {
        name: 'Ethereum',
        symbol: 'ETH',
        decimals: 18
    },
    rpcUrls: ['https://sepolia.base.org'],
    blockExplorerUrls: ['https://sepolia.basescan.org']
};

// Use Base Sepolia for testing (change to BASE_MAINNET for production)
const REQUIRED_NETWORK = BASE_SEPOLIA;

// App State
let provider = null;
let signer = null;
let userAddress = null;
let messages = [];

// DOM Elements
const connectWalletBtn = document.getElementById('connectWallet');
const walletInfo = document.getElementById('walletInfo');
const walletAddress = document.getElementById('walletAddress');
const networkName = document.getElementById('networkName');
const mainContent = document.getElementById('mainContent');
const gmButton = document.getElementById('gmButton');
const gnButton = document.getElementById('gnButton');
const messagesList = document.getElementById('messagesList');
const gmCount = document.getElementById('gmCount');
const gnCount = document.getElementById('gnCount');
const errorMessage = document.getElementById('errorMessage');

// Event Listeners
connectWalletBtn.addEventListener('click', connectWallet);
gmButton.addEventListener('click', () => sendGreeting('GM'));
gnButton.addEventListener('click', () => sendGreeting('GN'));

// Initialize
async function init() {
    if (typeof window.ethereum !== 'undefined') {
        // MetaMask is installed
        provider = new ethers.providers.Web3Provider(window.ethereum);

        // Check if already connected
        const accounts = await window.ethereum.request({ method: 'eth_accounts' });
        if (accounts.length > 0) {
            await handleAccountsChanged(accounts);
        }

        // Listen for account changes
        window.ethereum.on('accountsChanged', handleAccountsChanged);
        window.ethereum.on('chainChanged', () => window.location.reload());
    } else {
        showError('MetaMask is not installed. Please install MetaMask to use this app.');
    }
}

async function connectWallet() {
    try {
        if (typeof window.ethereum === 'undefined') {
            throw new Error('MetaMask is not installed');
        }

        // Request account access
        const accounts = await window.ethereum.request({
            method: 'eth_requestAccounts'
        });

        await handleAccountsChanged(accounts);

    } catch (error) {
        console.error('Error connecting wallet:', error);
        showError(error.message);
    }
}

async function handleAccountsChanged(accounts) {
    if (accounts.length === 0) {
        // User disconnected
        disconnect();
    } else {
        userAddress = accounts[0];
        signer = provider.getSigner();

        // Check network
        const network = await provider.getNetwork();
        const currentChainId = '0x' + network.chainId.toString(16);

        if (currentChainId !== REQUIRED_NETWORK.chainId) {
            // Wrong network, try to switch
            await switchToBaseNetwork();
        } else {
            // Correct network
            updateUI();
            loadMessages();
        }
    }
}

async function switchToBaseNetwork() {
    try {
        await window.ethereum.request({
            method: 'wallet_switchEthereumChain',
            params: [{ chainId: REQUIRED_NETWORK.chainId }],
        });
        updateUI();
        loadMessages();
    } catch (error) {
        // This error code indicates that the chain has not been added to MetaMask
        if (error.code === 4902) {
            try {
                await window.ethereum.request({
                    method: 'wallet_addEthereumChain',
                    params: [REQUIRED_NETWORK],
                });
                updateUI();
                loadMessages();
            } catch (addError) {
                console.error('Error adding network:', addError);
                showError('Failed to add Base network to MetaMask');
            }
        } else {
            console.error('Error switching network:', error);
            showError('Please switch to Base network in MetaMask');
        }
    }
}

function updateUI() {
    // Show wallet info
    walletAddress.textContent = formatAddress(userAddress);
    networkName.textContent = REQUIRED_NETWORK.chainName;
    walletInfo.classList.remove('hidden');
    connectWalletBtn.textContent = 'Connected';
    connectWalletBtn.disabled = true;

    // Show main content
    mainContent.classList.remove('hidden');

    // Update stats
    updateStats();

    hideError();
}

function disconnect() {
    userAddress = null;
    signer = null;
    walletInfo.classList.add('hidden');
    mainContent.classList.add('hidden');
    connectWalletBtn.textContent = 'Connect MetaMask';
    connectWalletBtn.disabled = false;
}

async function sendGreeting(type) {
    try {
        if (!userAddress) {
            throw new Error('Please connect your wallet first');
        }

        // Disable buttons while processing
        gmButton.disabled = true;
        gnButton.disabled = true;

        // Create message object
        const message = {
            address: userAddress,
            type: type,
            timestamp: Date.now()
        };

        // Store in localStorage (in production, this would be on-chain)
        messages.unshift(message);
        localStorage.setItem('gmgn_messages', JSON.stringify(messages));

        // Update user stats
        updateUserStats(type);

        // Update UI
        displayMessages();
        updateStats();

        // Show success
        showSuccess(`${type} sent successfully!`);

    } catch (error) {
        console.error('Error sending greeting:', error);
        showError(error.message);
    } finally {
        gmButton.disabled = false;
        gnButton.disabled = false;
    }
}

function loadMessages() {
    // Load messages from localStorage
    const stored = localStorage.getItem('gmgn_messages');
    if (stored) {
        messages = JSON.parse(stored);
    } else {
        messages = [];
    }
    displayMessages();
}

function displayMessages() {
    messagesList.innerHTML = '';

    if (messages.length === 0) {
        messagesList.innerHTML = '<p style="text-align: center; color: #999;">No messages yet. Be the first to say GM or GN!</p>';
        return;
    }

    // Display last 10 messages
    const recentMessages = messages.slice(0, 10);

    recentMessages.forEach(msg => {
        const messageDiv = document.createElement('div');
        messageDiv.className = 'message-item';

        const headerDiv = document.createElement('div');
        headerDiv.className = 'message-header';

        const addressSpan = document.createElement('span');
        addressSpan.className = 'message-address';
        addressSpan.textContent = formatAddress(msg.address);

        const timeSpan = document.createElement('span');
        timeSpan.className = 'message-time';
        timeSpan.textContent = formatTime(msg.timestamp);

        headerDiv.appendChild(addressSpan);
        headerDiv.appendChild(timeSpan);

        const contentDiv = document.createElement('div');
        contentDiv.className = `message-content message-${msg.type.toLowerCase()}`;
        contentDiv.textContent = msg.type === 'GM' ? '🌅 GM' : '🌙 GN';

        messageDiv.appendChild(headerDiv);
        messageDiv.appendChild(contentDiv);

        messagesList.appendChild(messageDiv);
    });
}

function updateStats() {
    if (!userAddress) return;

    const stats = getUserStats();
    gmCount.textContent = stats.gm;
    gnCount.textContent = stats.gn;
}

function getUserStats() {
    const userMessages = messages.filter(msg =>
        msg.address.toLowerCase() === userAddress.toLowerCase()
    );

    return {
        gm: userMessages.filter(msg => msg.type === 'GM').length,
        gn: userMessages.filter(msg => msg.type === 'GN').length
    };
}

function updateUserStats(type) {
    // This updates the display after sending a message
    const stats = getUserStats();
    gmCount.textContent = stats.gm;
    gnCount.textContent = stats.gn;
}

function formatAddress(address) {
    if (!address) return '';
    return `${address.substring(0, 6)}...${address.substring(address.length - 4)}`;
}

function formatTime(timestamp) {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;

    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;

    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays}d ago`;
}

function showError(message) {
    errorMessage.textContent = message;
    errorMessage.classList.remove('hidden');
    errorMessage.style.background = '#fee';
    errorMessage.style.color = '#c33';
}

function showSuccess(message) {
    errorMessage.textContent = message;
    errorMessage.classList.remove('hidden');
    errorMessage.style.background = '#efe';
    errorMessage.style.color = '#3c3';

    setTimeout(() => {
        hideError();
    }, 3000);
}

function hideError() {
    errorMessage.classList.add('hidden');
}

// Initialize app when page loads
init();
