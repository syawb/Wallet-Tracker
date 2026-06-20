// Configuration and Constants for Crypto Wallet Tracker

const CONFIG = {
    // Supported networks and metadata
    NETWORKS: {
        ethereum: {
            id: 'ethereum',
            name: 'Ethereum',
            symbol: 'ETH',
            explorer: 'https://etherscan.io/address/',
            icon: '💎',
            color: '#627EEA'
        },
        polygon: {
            id: 'polygon',
            name: 'Polygon',
            symbol: 'POL',
            explorer: 'https://polygonscan.com/address/',
            icon: '💜',
            color: '#8247E5'
        },
        bsc: {
            id: 'bsc',
            name: 'BNB Chain',
            symbol: 'BNB',
            explorer: 'https://bscscan.com/address/',
            icon: '🟡',
            color: '#F3BA2F'
        },
        arbitrum: {
            id: 'arbitrum',
            name: 'Arbitrum',
            symbol: 'ETH',
            explorer: 'https://arbiscan.io/address/',
            icon: '🔵',
            color: '#28A0F0'
        }
    },

    // Demo wallets with curated mock profiles for showcase
    DEMO_WALLETS: [
        {
            address: '0x71C350588213545b51d7e3A289036f1687590000',
            name: '🐋 Ethereum Whale',
            network: 'ethereum',
            profile: 'whale'
        },
        {
            address: '0x9965503B1a059400000000000000000000000001',
            name: '🚜 DeFi Yield Farmer',
            network: 'polygon',
            profile: 'farmer'
        },
        {
            address: '0xDeFeA78900000000000000000000000000000002',
            name: '🎨 NFT Collector',
            network: 'ethereum',
            profile: 'nft_collector'
        },
        {
            address: '0x8888888888888888888888888888888888888888',
            name: '🪙 Multi-Chain Explorer',
            network: 'bsc',
            profile: 'explorer'
        }
    ],

    // LocalStorage keys
    STORAGE_KEYS: {
        WATCHLIST: 'crypto_tracker_watchlist',
        SETTINGS: 'crypto_tracker_settings',
        CACHE: 'crypto_tracker_cache'
    },

    // Cache duration in milliseconds (5 minutes)
    CACHE_DURATION: 5 * 60 * 1000,

    // Mock prices for generating realistic USD valuations
    TOKEN_PRICES: {
        ETH: 3450.25,
        POL: 0.58,
        BNB: 580.60,
        USDT: 1.00,
        USDC: 1.00,
        WBTC: 67200.50,
        UNI: 7.85,
        LINK: 15.20,
        AAVE: 88.40,
        SUSHI: 0.95,
        GRT: 0.22,
        MKR: 2650.00
    },

    // Token metadata
    TOKENS: {
        ethereum: [
            { symbol: 'ETH', name: 'Ethereum', decimals: 18, color: '#627EEA' },
            { symbol: 'WBTC', name: 'Wrapped Bitcoin', decimals: 8, color: '#F7931A' },
            { symbol: 'USDT', name: 'Tether USD', decimals: 6, color: '#26A17B' },
            { symbol: 'USDC', name: 'USD Coin', decimals: 6, color: '#2775CA' },
            { symbol: 'UNI', name: 'Uniswap', decimals: 18, color: '#FF007A' },
            { symbol: 'LINK', name: 'Chainlink', decimals: 18, color: '#375BD2' },
            { symbol: 'AAVE', name: 'Aave', decimals: 18, color: '#B6509E' },
            { symbol: 'MKR', name: 'Maker', decimals: 18, color: '#1AAB9B' }
        ],
        polygon: [
            { symbol: 'POL', name: 'POL (ex-MATIC)', decimals: 18, color: '#8247E5' },
            { symbol: 'USDC', name: 'USD Coin', decimals: 6, color: '#2775CA' },
            { symbol: 'USDT', name: 'Tether USD', decimals: 6, color: '#26A17B' },
            { symbol: 'GRT', name: 'The Graph', decimals: 18, color: '#2F253C' },
            { symbol: 'AAVE', name: 'Aave', decimals: 18, color: '#B6509E' }
        ],
        bsc: [
            { symbol: 'BNB', name: 'BNB', decimals: 18, color: '#F3BA2F' },
            { symbol: 'USDT', name: 'Tether USD', decimals: 6, color: '#26A17B' },
            { symbol: 'USDC', name: 'USD Coin', decimals: 6, color: '#2775CA' },
            { symbol: 'SUSHI', name: 'SushiSwap', decimals: 18, color: '#FA52A0' }
        ],
        arbitrum: [
            { symbol: 'ETH', name: 'Ethereum', decimals: 18, color: '#627EEA' },
            { symbol: 'USDC', name: 'USD Coin', decimals: 6, color: '#2775CA' },
            { symbol: 'UNI', name: 'Uniswap', decimals: 18, color: '#FF007A' },
            { symbol: 'LINK', name: 'Chainlink', decimals: 18, color: '#375BD2' }
        ]
    }
};

// Export to window object for modular access
window.CONFIG = CONFIG;
