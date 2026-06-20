// API Layer for Crypto Wallet Tracker

class ApiService {
    /**
     * Seeds a random number generator using a string (e.g. wallet address).
     * This ensures the same wallet address always yields the same mock data.
     */
    static getSeededRandom(seedStr) {
        let hash = 0;
        for (let i = 0; i < seedStr.length; i++) {
            hash = seedStr.charCodeAt(i) + ((hash << 5) - hash);
        }
        return function() {
            let x = Math.sin(hash++) * 10000;
            return x - Math.floor(x);
        };
    }

    /**
     * Simulates fetching wallet data for a given address and network.
     * Incorporates cache loading, latency, and error states.
     */
    static async fetchWalletData(address, network) {
        // Formulate request key
        const cleanAddress = address.trim().toLowerCase();
        const networkConfig = window.CONFIG.NETWORKS[network];
        
        if (!networkConfig) {
            throw new Error(`Unsupported network: ${network}`);
        }

        if (!this.isValidAddress(cleanAddress)) {
            throw new Error('Invalid wallet address format. Must be a 42-character hex string starting with 0x.');
        }

        // Simulate network latency (300ms to 900ms)
        await new Promise(resolve => setTimeout(resolve, 300 + Math.random() * 600));

        // Generate deterministic mock data
        return this.generateMockWalletData(cleanAddress, network);
    }

    /**
     * Basic Ethereum address validation regex
     */
    static isValidAddress(address) {
        return /^0x[a-fA-F0-9]{40}$/.test(address);
    }

    /**
     * Generates a realistic and consistent set of wallet details.
     */
    static generateMockWalletData(address, network) {
        const rand = this.getSeededRandom(address + network);
        const networkConfig = window.CONFIG.NETWORKS[network];
        const allTokens = window.CONFIG.TOKENS[network];

        // 1. Determine Native Token balance
        // Let's generate a balance based on the address seed
        let nativeBalance = rand() * 12.5; // default up to 12.5 coins
        
        // Let's scale balance based on "profiles" if it's a demo address
        const demoWallet = window.CONFIG.DEMO_WALLETS.find(w => w.address.toLowerCase() === address);
        if (demoWallet) {
            if (demoWallet.profile === 'whale') {
                nativeBalance = 420.69 + rand() * 1500;
            } else if (demoWallet.profile === 'farmer') {
                nativeBalance = 15.4 + rand() * 50;
            } else if (demoWallet.profile === 'nft_collector') {
                nativeBalance = 85.2 + rand() * 120;
            } else if (demoWallet.profile === 'explorer') {
                nativeBalance = 3.5 + rand() * 10;
            }
        } else {
            // General address profiles based on address characters
            const addressWeight = parseInt(address.substring(2, 6), 16);
            if (addressWeight > 50000) {
                nativeBalance = rand() * 2500; // Mocking a whale address
            } else if (addressWeight > 30000) {
                nativeBalance = rand() * 150;  // Medium sized portfolio
            } else {
                nativeBalance = rand() * 5;    // Small retail portfolio
            }
        }

        // 2. Generate Token Holdings
        const holdings = [];
        
        // Add Native currency as first asset
        const nativePrice = window.CONFIG.TOKEN_PRICES[networkConfig.symbol] || 1.0;
        holdings.push({
            symbol: networkConfig.symbol,
            name: networkConfig.name,
            balance: nativeBalance,
            price: nativePrice,
            valueUsd: nativeBalance * nativePrice,
            isNative: true,
            color: networkConfig.color
        });

        // Add additional tokens from config
        const numTokensToInclude = Math.floor(rand() * 4) + 2; // 2 to 5 other tokens
        const shuffledTokens = [...allTokens].filter(t => t.symbol !== networkConfig.symbol);
        
        // Deterministic shuffle
        for (let i = shuffledTokens.length - 1; i > 0; i--) {
            const j = Math.floor(rand() * (i + 1));
            const temp = shuffledTokens[i];
            shuffledTokens[i] = shuffledTokens[j];
            shuffledTokens[j] = temp;
        }

        for (let i = 0; i < Math.min(numTokensToInclude, shuffledTokens.length); i++) {
            const token = shuffledTokens[i];
            const price = window.CONFIG.TOKEN_PRICES[token.symbol] || 1.0;
            // Balance logic based on the native balance size
            let tokenBalance = (rand() * 500) * (nativeBalance / 50 + 0.1);
            if (token.symbol === 'WBTC') {
                tokenBalance = nativeBalance * 0.05 * rand(); // WBTC is expensive
            } else if (token.symbol.includes('USD')) {
                tokenBalance = nativeBalance * nativePrice * 0.4 * rand(); // stablecoins
            }

            // Ensure decimals are rounded appropriately
            tokenBalance = parseFloat(tokenBalance.toFixed(4));
            
            if (tokenBalance > 0) {
                holdings.push({
                    symbol: token.symbol,
                    name: token.name,
                    balance: tokenBalance,
                    price: price,
                    valueUsd: tokenBalance * price,
                    isNative: false,
                    color: token.color
                });
            }
        }

        // Sort holdings by value USD descending
        holdings.sort((a, b) => b.valueUsd - a.valueUsd);

        // Calculate total value
        const totalValueUsd = holdings.reduce((sum, item) => sum + item.valueUsd, 0);

        // 3. Generate Historical Portfolio Performance (for line chart)
        // 30 days of data ending today
        const history = [];
        const now = new Date();
        let currentDayValue = totalValueUsd;
        
        // Generate values back in time
        for (let i = 29; i >= 0; i--) {
            const date = new Date(now);
            date.setDate(now.getDate() - i);
            const dateString = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
            
            // Drift value slightly (up or down by up to 4% daily)
            const driftPercent = (rand() * 8 - 4) / 100;
            currentDayValue = currentDayValue * (1 - driftPercent);
            
            history.push({
                date: dateString,
                value: parseFloat(currentDayValue.toFixed(2))
            });
        }
        // Ensure final day matches totalValueUsd
        history[history.length - 1].value = parseFloat(totalValueUsd.toFixed(2));

        // 24h percentage change based on last day of history
        const previousDayValue = history[history.length - 2].value;
        const changePercentage24h = ((totalValueUsd - previousDayValue) / previousDayValue) * 100;

        // 4. Generate Transactions
        const txCount = Math.floor(rand() * 10) + 12; // 12 to 21 transactions
        const transactions = [];
        
        const txTypes = ['Receive', 'Send', 'Swap', 'Approve', 'Contract Interaction'];
        const methods = {
            'Receive': 'Transfer',
            'Send': 'Transfer',
            'Swap': 'Uniswap V3 Swap',
            'Approve': 'Approve Spend',
            'Contract Interaction': 'Interact'
        };

        for (let i = 0; i < txCount; i++) {
            const txRand = rand();
            const type = txTypes[Math.floor(txRand * txTypes.length)];
            const method = methods[type];
            
            // Hash and addresses
            const hash = '0x' + Array.from({length: 64}, () => Math.floor(rand() * 16).toString(16)).join('');
            const otherParty = '0x' + Array.from({length: 40}, () => Math.floor(rand() * 16).toString(16)).join('');
            
            // Amount
            let tokenObj = holdings[Math.floor(rand() * holdings.length)];
            if (!tokenObj) tokenObj = holdings[0];
            
            const amount = parseFloat((rand() * tokenObj.balance * 0.3 + 0.001).toFixed(4));
            const valueUsd = amount * tokenObj.price;

            // Date within the last 14 days
            const txDate = new Date(now);
            txDate.setMinutes(now.getMinutes() - Math.floor(rand() * 20160)); // Up to 14 days ago

            // Gas fee
            const gasFee = parseFloat((0.0005 + rand() * 0.005).toFixed(6));

            transactions.push({
                hash: hash,
                method: method,
                type: type,
                asset: tokenObj.symbol,
                amount: amount,
                valueUsd: parseFloat(valueUsd.toFixed(2)),
                from: type === 'Receive' ? otherParty : address,
                to: type === 'Receive' ? address : (type === 'Send' ? otherParty : '0x' + Array.from({length: 40}, () => 'f').join('')),
                timestamp: txDate.getTime(),
                dateString: txDate.toLocaleString(),
                gasFee: gasFee,
                status: rand() > 0.05 ? 'Success' : 'Failed' // 5% fail rate
            });
        }

        // Sort transactions by date descending
        transactions.sort((a, b) => b.timestamp - a.timestamp);

        return {
            address: address,
            network: network,
            nativeBalance: nativeBalance,
            holdings: holdings,
            totalValueUsd: parseFloat(totalValueUsd.toFixed(2)),
            changePercentage24h: parseFloat(changePercentage24h.toFixed(2)),
            history: history,
            transactions: transactions
        };
    }
}

// Export to window object for modular access
window.ApiService = ApiService;
