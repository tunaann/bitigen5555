// App State
let provider = null;
let signer = null;
let userAddress = null;
let contract = null;
let messages = [];
let REQUIRED_NETWORK = null;

// DOM Elements
const connectWalletBtn = document.getElementById('connectWallet');
const walletInfo = document.getElementById('walletInfo');
const walletAddress = document.getElementById('walletAddress');
const networkName = document.getElementById('networkName');
const contractMode = document.getElementById('contractMode');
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
    // Set required network from config
    REQUIRED_NETWORK = CONFIG.getNetwork();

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
            await initializeContract();
            updateUI();
            await loadMessages();
        }
    }
}

async function switchToBaseNetwork() {
    try {
        await window.ethereum.request({
            method: 'wallet_switchEthereumChain',
            params: [{ chainId: REQUIRED_NETWORK.chainId }],
        });
        await initializeContract();
        updateUI();
        await loadMessages();
    } catch (error) {
        // This error code indicates that the chain has not been added to MetaMask
        if (error.code === 4902) {
            try {
                await window.ethereum.request({
                    method: 'wallet_addEthereumChain',
                    params: [REQUIRED_NETWORK],
                });
                await initializeContract();
                updateUI();
                await loadMessages();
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

async function initializeContract() {
    if (CONFIG.isContractMode()) {
        try {
            contract = new ethers.Contract(CONFIG.CONTRACT_ADDRESS, CONTRACT_ABI, signer);
            console.log('Contract initialized at:', CONFIG.CONTRACT_ADDRESS);
        } catch (error) {
            console.error('Error initializing contract:', error);
            showError('Failed to initialize contract. Using localStorage mode.');
        }
    }
}

function updateUI() {
    // Show wallet info
    walletAddress.textContent = formatAddress(userAddress);
    networkName.textContent = REQUIRED_NETWORK.chainName;
    contractMode.textContent = CONFIG.isContractMode() ?
        '🔗 On-Chain (Contract)' :
        '💾 Local Storage';
    contractMode.style.fontWeight = 'bold';
    contractMode.style.color = CONFIG.isContractMode() ? '#10b981' : '#f59e0b';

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
    contract = null;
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

        if (CONFIG.isContractMode() && contract) {
            // On-chain mode: send transaction to smart contract
            await sendGreetingOnChain(type);
        } else {
            // Local mode: use localStorage
            await sendGreetingLocal(type);
        }

    } catch (error) {
        console.error('Error sending greeting:', error);
        const errorMsg = error.reason || error.message || 'Unknown error occurred';
        showError(errorMsg);
    } finally {
        gmButton.disabled = false;
        gnButton.disabled = false;
    }
}

async function sendGreetingOnChain(type) {
    try {
        showSuccess(`Sending ${type} to blockchain...`);

        // Call the appropriate contract function
        const tx = type === 'GM' ?
            await contract.sendGM() :
            await contract.sendGN();

        showSuccess(`Transaction submitted! Waiting for confirmation...`);
        console.log('Transaction hash:', tx.hash);

        // Wait for transaction to be mined
        const receipt = await tx.wait();
        console.log('Transaction confirmed:', receipt);

        showSuccess(`${type} sent successfully on-chain! ⛓️`);

        // Reload messages and stats
        await loadMessages();
        await updateStats();

    } catch (error) {
        console.error('Error sending on-chain greeting:', error);
        throw error;
    }
}

async function sendGreetingLocal(type) {
    // Create message object
    const message = {
        address: userAddress,
        type: type,
        timestamp: Date.now()
    };

    // Store in localStorage
    messages.unshift(message);
    localStorage.setItem('gmgn_messages', JSON.stringify(messages));

    // Update UI
    displayMessages();
    updateStats();

    // Show success
    showSuccess(`${type} sent successfully! 💾`);
}

async function loadMessages() {
    if (CONFIG.isContractMode() && contract) {
        await loadMessagesFromContract();
    } else {
        loadMessagesFromLocalStorage();
    }
}

async function loadMessagesFromContract() {
    try {
        console.log('Loading messages from contract...');

        // Get recent messages from contract (last 10)
        const recentMessages = await contract.getRecentMessages(10);

        // Convert contract messages to our format
        messages = recentMessages.map(msg => ({
            address: msg.sender,
            type: msg.messageType,
            timestamp: msg.timestamp.toNumber() * 1000 // Convert to milliseconds
        }));

        console.log('Loaded messages from contract:', messages.length);
        displayMessages();

    } catch (error) {
        console.error('Error loading messages from contract:', error);
        // Fall back to localStorage on error
        loadMessagesFromLocalStorage();
    }
}

function loadMessagesFromLocalStorage() {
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

    // Display messages
    messages.forEach(msg => {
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

async function updateStats() {
    if (!userAddress) return;

    if (CONFIG.isContractMode() && contract) {
        await updateStatsFromContract();
    } else {
        updateStatsFromLocalStorage();
    }
}

async function updateStatsFromContract() {
    try {
        const stats = await contract.getUserStats(userAddress);
        gmCount.textContent = stats.gms.toString();
        gnCount.textContent = stats.gns.toString();
    } catch (error) {
        console.error('Error getting stats from contract:', error);
        // Fall back to localStorage
        updateStatsFromLocalStorage();
    }
}

function updateStatsFromLocalStorage() {
    const stats = getUserStatsLocal();
    gmCount.textContent = stats.gm;
    gnCount.textContent = stats.gn;
}

function getUserStatsLocal() {
    const userMessages = messages.filter(msg =>
        msg.address.toLowerCase() === userAddress.toLowerCase()
    );

    return {
        gm: userMessages.filter(msg => msg.type === 'GM').length,
        gn: userMessages.filter(msg => msg.type === 'GN').length
    };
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
