// Main Orchestrator for Crypto Wallet Tracker

class App {
    constructor() {
        this.activeAddress = '';
        this.activeNetwork = 'ethereum';
        this.activeData = null;
        
        // Transaction Table State
        this.txPage = 1;
        this.txFilter = 'all';
        this.txItemsPerPage = 6;
        
        // Watchlist state
        this.watchlist = [];

        // Settings state
        this.settings = {
            mode: 'mock',
            apiKey: '',
            customRpc: ''
        };
    }

    /**
     * Initializes the entire application
     */
    init() {
        // Init UI alerts/toasts helper
        window.UI.init();
        
        // Load stored state
        this.loadSettings();
        this.loadWatchlist();
        
        // Setup Event Listeners
        this.bindEvents();
        
        // Set up live tickers (mock refresh every 10s)
        this.startTickerSim();

        // Check if wallet address is passed in the URL Hash (deep linking)
        const hash = window.location.hash;
        if (hash && hash.startsWith('#/')) {
            const parts = hash.substring(2).split('/');
            if (parts.length === 2 && window.ApiService.isValidAddress(parts[1])) {
                this.trackWallet(parts[1], parts[0]);
                return;
            }
        }
        
        // Fallback: Load the first demo whale wallet
        const defaultDemo = window.CONFIG.DEMO_WALLETS[0];
        this.trackWallet(defaultDemo.address, defaultDemo.network);
    }

    /**
     * Bind UI event listeners
     */
    bindEvents() {
        // Search Form Submission
        const searchForm = document.getElementById('search-form');
        if (searchForm) {
            searchForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const addressInput = document.getElementById('wallet-address-input');
                const networkSelect = document.getElementById('network-select');
                
                if (addressInput && networkSelect) {
                    const address = addressInput.value.trim();
                    const network = networkSelect.value;
                    
                    if (window.ApiService.isValidAddress(address)) {
                        this.trackWallet(address, network);
                    } else {
                        window.UI.showToast('Validation Error', 'Please enter a valid 42-character Ethereum address starting with 0x.', 'error');
                    }
                }
            });
        }

        // Demo Chips
        document.querySelectorAll('.demo-chip').forEach(chip => {
            chip.addEventListener('click', (e) => {
                const address = e.target.dataset.address;
                const network = e.target.dataset.network;
                this.trackWallet(address, network);
            });
        });

        // Copy Address Link
        const copyBtn = document.getElementById('btn-copy-address');
        if (copyBtn) {
            copyBtn.addEventListener('click', (e) => {
                e.preventDefault();
                if (this.activeAddress) {
                    navigator.clipboard.writeText(this.activeAddress)
                        .then(() => {
                            window.UI.showToast('Copied', 'Wallet address copied to clipboard.', 'success');
                        })
                        .catch(() => {
                            window.UI.showToast('Failed to copy', 'Could not access clipboard.', 'error');
                        });
                }
            });
        }

        // Watchlist (Star/Unstar) button
        const starBtn = document.getElementById('btn-star-wallet');
        if (starBtn) {
            starBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.toggleStarActiveWallet();
            });
        }

        // Watchlist item click & removal (delegated)
        const watchlistContainer = document.getElementById('watchlist-container');
        if (watchlistContainer) {
            watchlistContainer.addEventListener('click', (e) => {
                // Check if remove icon/button was clicked
                const removeBtn = e.target.closest('.watchlist-remove');
                if (removeBtn) {
                    const address = removeBtn.dataset.address;
                    this.removeFromWatchlist(address);
                    return;
                }

                // Check if card item was clicked
                const item = e.target.closest('.watchlist-item');
                if (item) {
                    const address = item.dataset.address;
                    const network = item.dataset.network;
                    this.trackWallet(address, network);
                }
            });
        }

        // Transactions Table Filter
        const txFilterSelect = document.getElementById('tx-filter');
        if (txFilterSelect) {
            txFilterSelect.addEventListener('change', (e) => {
                this.txFilter = e.target.value;
                this.txPage = 1; // Reset to page 1 on filter
                this.renderTransactionsData();
            });
        }

        // Transactions Pagination
        const prevBtn = document.getElementById('tx-prev-btn');
        if (prevBtn) {
            prevBtn.addEventListener('click', () => {
                if (this.txPage > 1) {
                    this.txPage--;
                    this.renderTransactionsData();
                }
            });
        }

        const nextBtn = document.getElementById('tx-next-btn');
        if (nextBtn) {
            nextBtn.addEventListener('click', () => {
                this.txPage++;
                this.renderTransactionsData();
            });
        }

        // CSV Export buttons
        const exportTxBtn = document.getElementById('btn-export-tx');
        if (exportTxBtn) {
            exportTxBtn.addEventListener('click', () => {
                if (this.activeData && this.activeData.transactions.length > 0) {
                    const csv = window.WalletService.exportTransactionsToCSV(this.activeData.transactions);
                    window.WalletService.downloadCSV(csv, `tx_history_${this.activeAddress.substring(0, 8)}.csv`);
                    window.UI.showToast('CSV Exported', 'Transaction history CSV download started.', 'success');
                } else {
                    window.UI.showToast('No Data', 'No transactions to export.', 'warning');
                }
            });
        }

        const exportHoldingsBtn = document.getElementById('btn-export-holdings');
        if (exportHoldingsBtn) {
            exportHoldingsBtn.addEventListener('click', () => {
                if (this.activeData && this.activeData.holdings.length > 0) {
                    const csv = window.WalletService.exportHoldingsToCSV(this.activeData.holdings);
                    window.WalletService.downloadCSV(csv, `token_holdings_${this.activeAddress.substring(0, 8)}.csv`);
                    window.UI.showToast('CSV Exported', 'Holdings spreadsheet CSV download started.', 'success');
                } else {
                    window.UI.showToast('No Data', 'No tokens to export.', 'warning');
                }
            });
        }

        // Settings Drawer Triggers
        const openSettingsBtn = document.getElementById('btn-open-settings');
        const closeSettingsBtn = document.getElementById('btn-close-settings');
        const saveSettingsBtn = document.getElementById('btn-save-settings');
        const drawer = document.getElementById('settings-drawer');
        const backdrop = document.getElementById('backdrop');
        
        const modeSelect = document.getElementById('settings-mode');
        const apiKeyGroup = document.getElementById('group-api-key');

        if (openSettingsBtn && drawer && backdrop) {
            openSettingsBtn.addEventListener('click', () => {
                drawer.classList.add('open');
                backdrop.classList.add('show');
            });
        }

        const closeDrawer = () => {
            if (drawer && backdrop) {
                drawer.classList.remove('open');
                backdrop.classList.remove('show');
            }
        };

        if (closeSettingsBtn) closeSettingsBtn.addEventListener('click', closeDrawer);
        if (backdrop) backdrop.addEventListener('click', closeDrawer);

        // Mode switch in settings
        if (modeSelect && apiKeyGroup) {
            modeSelect.addEventListener('change', (e) => {
                if (e.target.value === 'real') {
                    apiKeyGroup.style.display = 'flex';
                } else {
                    apiKeyGroup.style.display = 'none';
                }
            });
        }

        // Save Settings
        if (saveSettingsBtn) {
            saveSettingsBtn.addEventListener('click', () => {
                const mode = document.getElementById('settings-mode').value;
                const apiKey = document.getElementById('settings-api-key').value;
                const customRpc = document.getElementById('settings-custom-rpc').value;

                this.settings = { mode, apiKey, customRpc };
                localStorage.setItem(window.CONFIG.STORAGE_KEYS.SETTINGS, JSON.stringify(this.settings));
                
                // Update label status
                const statusLbl = document.getElementById('rpc-status-lbl');
                if (statusLbl) {
                    statusLbl.textContent = mode === 'real' ? 'Connected to Web3 Node (RPC)' : 'Node Connected (Mock RPC)';
                }

                window.UI.showToast('Settings Saved', 'Configurations updated successfully.', 'success');
                closeDrawer();
                
                // Reload wallet tracking to apply settings mode if needed
                if (this.activeAddress) {
                    this.trackWallet(this.activeAddress, this.activeNetwork);
                }
            });
        }
    }

    /**
     * Begins tracking a wallet address on the specified network
     */
    async trackWallet(address, network) {
        if (!window.ApiService.isValidAddress(address)) {
            window.UI.showToast('Validation Error', 'Malformed Ethereum address.', 'error');
            return;
        }

        // Update states
        this.activeAddress = address;
        this.activeNetwork = network;
        this.txPage = 1; // reset page

        // Update inputs in search
        const addressInput = document.getElementById('wallet-address-input');
        const networkSelect = document.getElementById('network-select');
        if (addressInput) addressInput.value = address;
        if (networkSelect) networkSelect.value = network;

        // Turn on loading loaders
        window.UI.setSkeletonLoading(true);

        try {
            // Fetch mock/real wallet data
            const data = await window.ApiService.fetchWalletData(address, network);
            this.activeData = data;

            // Render details
            window.UI.updateSummary(data);
            window.UI.renderHoldings(data.holdings);
            
            // Render charts
            window.ChartManager.renderLineChart('performance-chart', data.history);
            window.ChartManager.renderDoughnutChart('allocation-chart', data.holdings);
            
            // Render transactions
            this.renderTransactionsData();
            
            // Update Star icon status
            this.updateStarButtonUI();

            // Refresh watchlist panel in case current tracked is listed
            this.renderWatchlistData();

            // Update browser URL Hash state
            window.history.pushState(null, null, `#/${network}/${address}`);

        } catch (error) {
            console.error(error);
            window.UI.showToast('Connection Error', error.message || 'Error communicating with blockchain nodes.', 'error');
        } finally {
            // Stop loading loaders
            window.UI.setSkeletonLoading(false);
        }
    }

    /**
     * Renders active page of transaction history list
     */
    renderTransactionsData() {
        if (this.activeData) {
            window.UI.renderTransactions(
                this.activeData.transactions,
                this.txPage,
                this.txFilter,
                this.txItemsPerPage
            );
        }
    }

    /**
     * Star or unstar the currently active wallet
     */
    toggleStarActiveWallet() {
        if (!this.activeAddress || !this.activeData) return;
        
        const existingIdx = this.watchlist.findIndex(w => w.address.toLowerCase() === this.activeAddress.toLowerCase());
        
        if (existingIdx > -1) {
            // Remove
            this.watchlist.splice(existingIdx, 1);
            window.UI.showToast('Watchlist Updated', 'Wallet removed from Watchlist.', 'warning');
        } else {
            // Find if there is a profile name (e.g. from demo configs)
            const demo = window.CONFIG.DEMO_WALLETS.find(w => w.address.toLowerCase() === this.activeAddress.toLowerCase());
            const walletName = demo ? demo.name : `Wallet ${this.activeAddress.substring(2, 8)}`;

            // Add
            this.watchlist.push({
                address: this.activeAddress,
                network: this.activeNetwork,
                name: walletName,
                balanceVal: this.activeData.totalValueUsd
            });
            window.UI.showToast('Watchlist Updated', 'Wallet added to Watchlist.', 'success');
        }

        this.saveWatchlist();
        this.updateStarButtonUI();
        this.renderWatchlistData();
    }

    /**
     * Removes an item from the watchlist directly from the sidebar click
     */
    removeFromWatchlist(address) {
        const idx = this.watchlist.findIndex(w => w.address.toLowerCase() === address.toLowerCase());
        if (idx > -1) {
            this.watchlist.splice(idx, 1);
            this.saveWatchlist();
            this.updateStarButtonUI();
            this.renderWatchlistData();
            window.UI.showToast('Watchlist Updated', 'Wallet removed from Watchlist.', 'warning');
        }
    }

    /**
     * Update visual star icon in details header
     */
    updateStarButtonUI() {
        const starBtn = document.getElementById('btn-star-wallet');
        if (!starBtn) return;

        const isStarred = this.watchlist.some(w => w.address.toLowerCase() === this.activeAddress.toLowerCase());
        if (isStarred) {
            starBtn.innerHTML = '<i class="fas fa-star" style="color: var(--warning);"></i> Starred';
            starBtn.style.color = 'var(--warning)';
        } else {
            starBtn.innerHTML = '<i class="far fa-star"></i> Watchlist';
            starBtn.style.color = 'var(--text-secondary)';
        }
    }

    /**
     * Renders watchlist in the sidebar widget
     */
    renderWatchlistData() {
        window.UI.renderWatchlist(this.watchlist, this.activeAddress);
    }

    /**
     * Load settings from LocalStorage
     */
    loadSettings() {
        const stored = localStorage.getItem(window.CONFIG.STORAGE_KEYS.SETTINGS);
        if (stored) {
            try {
                this.settings = JSON.parse(stored);
                
                // Set HTML inputs accordingly
                const modeSelect = document.getElementById('settings-mode');
                const apiKeyInput = document.getElementById('settings-api-key');
                const rpcInput = document.getElementById('settings-custom-rpc');
                const apiKeyGroup = document.getElementById('group-api-key');

                if (modeSelect) modeSelect.value = this.settings.mode;
                if (apiKeyInput) apiKeyInput.value = this.settings.apiKey;
                if (rpcInput) rpcInput.value = this.settings.customRpc;
                
                if (apiKeyGroup) {
                    apiKeyGroup.style.display = this.settings.mode === 'real' ? 'flex' : 'none';
                }

                const statusLbl = document.getElementById('rpc-status-lbl');
                if (statusLbl) {
                    statusLbl.textContent = this.settings.mode === 'real' ? 'Connected to Web3 Node (RPC)' : 'Node Connected (Mock RPC)';
                }

            } catch (err) {
                console.error('Error parsing settings', err);
            }
        }
    }

    /**
     * Load watchlist items
     */
    loadWatchlist() {
        const stored = localStorage.getItem(window.CONFIG.STORAGE_KEYS.WATCHLIST);
        if (stored) {
            try {
                this.watchlist = JSON.parse(stored);
            } catch (e) {
                console.error(e);
            }
        }
        this.renderWatchlistData();
    }

    /**
     * Save watchlist items
     */
    saveWatchlist() {
        localStorage.setItem(window.CONFIG.STORAGE_KEYS.WATCHLIST, JSON.stringify(this.watchlist));
    }

    /**
     * Helper simulator to fluctuate ticker prices slightly for realism
     */
    startTickerSim() {
        setInterval(() => {
            const coins = [
                { id: 'btc', base: 67200.50 },
                { id: 'eth', base: 3450.25 },
                { id: 'pol', base: 0.58 },
                { id: 'bnb', base: 580.60 }
            ];

            coins.forEach(coin => {
                const priceEl = document.getElementById(`ticker-${coin.id}`);
                const changeEl = document.getElementById(`ticker-${coin.id}-change`);
                if (priceEl && changeEl) {
                    // Slight variation
                    const drift = (Math.random() * 0.4 - 0.2); // -0.2% to +0.2%
                    const newPrice = coin.base * (1 + drift / 100);
                    const formatted = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(newPrice);
                    
                    priceEl.textContent = formatted;
                    
                    // drift direction
                    const isUp = drift >= 0;
                    changeEl.className = `ticker-change ${isUp ? 'up' : 'down'}`;
                    changeEl.textContent = `${isUp ? '+' : ''}${drift.toFixed(2)}%`;
                }
            });
        }, 12000);
    }
}

// Instantiate and start on load
window.addEventListener('DOMContentLoaded', () => {
    const app = new App();
    app.init();
    // Expose app instance to window for global operations (e.g. deep linking)
    window.app = app;
});
