// UI Controller for Crypto Wallet Tracker

class UI {
    /**
     * Initializes toast container in DOM
     */
    static init() {
        if (!document.getElementById('toast-container')) {
            const container = document.createElement('div');
            container.id = 'toast-container';
            container.className = 'toast-container';
            document.body.appendChild(container);
        }
    }

    /**
     * Display a beautiful toast alert in the bottom-right corner
     * @param {string} title - The title of the alert
     * @param {string} message - Description of the action/error
     * @param {string} type - 'success', 'error', 'warning'
     */
    static showToast(title, message, type = 'success') {
        this.init();
        const container = document.getElementById('toast-container');
        
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        
        let icon = 'ℹ️';
        if (type === 'success') icon = '✅';
        if (type === 'error') icon = '❌';
        if (type === 'warning') icon = '⚠️';

        toast.innerHTML = `
            <div class="toast-icon">${icon}</div>
            <div class="toast-body">
                <div class="toast-title">${title}</div>
                <div class="toast-msg">${message}</div>
            </div>
        `;
        
        container.appendChild(toast);
        
        // Trigger show animation
        setTimeout(() => toast.classList.add('show'), 50);
        
        // Auto remove after 4.5 seconds
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => {
                toast.remove();
            }, 300);
        }, 4500);
    }

    /**
     * Toggles skeleton loading state on target dashboard panels
     */
    static setSkeletonLoading(isLoading) {
        const skeletonTargets = document.querySelectorAll('[data-skeleton]');
        skeletonTargets.forEach(el => {
            if (isLoading) {
                el.classList.add('skeleton');
            } else {
                el.classList.remove('skeleton');
            }
        });
    }

    /**
     * Updates the main portfolio statistics cards
     */
    static updateSummary(data) {
        const netValueEl = document.getElementById('summary-net-value');
        const changeEl = document.getElementById('summary-change');
        const addressEl = document.getElementById('summary-address');
        const networkEl = document.getElementById('summary-network');
        
        if (netValueEl) {
            netValueEl.textContent = window.WalletService.formatUSD(data.totalValueUsd);
        }

        if (changeEl) {
            const isPositive = data.changePercentage24h >= 0;
            const sign = isPositive ? '+' : '';
            changeEl.className = `stat-change ${isPositive ? 'up' : 'down'}`;
            changeEl.innerHTML = `
                <i class="fas ${isPositive ? 'fa-arrow-trend-up' : 'fa-arrow-trend-down'}"></i>
                ${sign}${data.changePercentage24h.toFixed(2)}% (24h)
            `;
        }

        if (addressEl) {
            addressEl.textContent = window.WalletService.formatAddress(data.address);
            addressEl.title = data.address; // hover for full address
        }

        if (networkEl) {
            const netConfig = window.CONFIG.NETWORKS[data.network];
            networkEl.innerHTML = `
                <span style="margin-right: 6px;">${netConfig.icon}</span>
                <span>${netConfig.name}</span>
            `;
        }
    }

    /**
     * Renders token holdings list into the UI
     */
    static renderHoldings(holdings) {
        const tbody = document.getElementById('holdings-tbody');
        if (!tbody) return;

        if (!holdings || holdings.length === 0) {
            tbody.innerHTML = `<tr><td colspan="4" class="text-center">No token holdings found</td></tr>`;
            return;
        }

        const totalValue = holdings.reduce((sum, h) => sum + h.valueUsd, 0);

        tbody.innerHTML = holdings.map(h => {
            const allocation = totalValue > 0 ? (h.valueUsd / totalValue) * 100 : 0;
            const formattedBalance = window.WalletService.formatTokenAmount(h.balance, h.symbol);
            
            return `
                <tr>
                    <td>
                        <div class="token-info">
                            <div class="token-icon-circle" style="background: ${h.color || '#627EEA'}">
                                ${h.symbol.substring(0, 2)}
                            </div>
                            <div class="token-name-grp">
                                <span class="token-sym">${h.symbol}</span>
                                <span class="token-fullname">${h.name}</span>
                            </div>
                        </div>
                    </td>
                    <td>${window.WalletService.formatUSD(h.price)}</td>
                    <td>
                        <div>${formattedBalance}</div>
                    </td>
                    <td>
                        <div style="font-weight: 600;">${window.WalletService.formatUSD(h.valueUsd)}</div>
                        <div class="token-bar" title="Allocation: ${allocation.toFixed(1)}%">
                            <div class="token-bar-fill" style="width: ${allocation}%; background: ${h.color || 'var(--primary)'}"></div>
                        </div>
                    </td>
                </tr>
            `;
        }).join('');
    }

    /**
     * Renders transaction list with pagination and type filtering
     */
    static renderTransactions(transactions, page = 1, filterType = 'all', itemsPerPage = 8) {
        const tbody = document.getElementById('transactions-tbody');
        const infoEl = document.getElementById('tx-pagination-info');
        const prevBtn = document.getElementById('tx-prev-btn');
        const nextBtn = document.getElementById('tx-next-btn');
        
        if (!tbody) return;

        // Apply filtering
        let filtered = transactions;
        if (filterType === 'in') {
            filtered = transactions.filter(t => t.type === 'Receive');
        } else if (filterType === 'out') {
            filtered = transactions.filter(t => t.type === 'Send');
        }

        if (filtered.length === 0) {
            tbody.innerHTML = `<tr><td colspan="7" class="empty-state"><i class="fas fa-receipt"></i> No transactions found</td></tr>`;
            if (infoEl) infoEl.textContent = '0 of 0';
            if (prevBtn) prevBtn.disabled = true;
            if (nextBtn) nextBtn.disabled = true;
            return;
        }

        // Pagination calculations
        const totalItems = filtered.length;
        const totalPages = Math.ceil(totalItems / itemsPerPage);
        const activePage = Math.min(Math.max(1, page), totalPages);
        
        const startIndex = (activePage - 1) * itemsPerPage;
        const endIndex = Math.min(startIndex + itemsPerPage, totalItems);
        const pagedData = filtered.slice(startIndex, endIndex);

        // Update indicators
        if (infoEl) {
            infoEl.textContent = `${startIndex + 1}-${endIndex} of ${totalItems}`;
        }
        if (prevBtn) {
            prevBtn.disabled = activePage === 1;
        }
        if (nextBtn) {
            nextBtn.disabled = activePage === totalPages;
        }

        // Render rows
        tbody.innerHTML = pagedData.map(tx => {
            const isReceive = tx.type === 'Receive';
            const badgeClass = isReceive ? 'in' : 'out';
            const badgeText = isReceive ? 'In' : 'Out';
            const badgeIcon = isReceive ? 'fa-arrow-down-long' : 'fa-arrow-up-long';
            const valueFormatted = window.WalletService.formatUSD(tx.valueUsd);
            const feeFormatted = tx.gasFee.toFixed(5);
            
            return `
                <tr>
                    <td>
                        <a href="#" class="tx-hash-link" title="${tx.hash}" onclick="event.preventDefault(); window.UI.showToast('Tx Hash', 'Opening transaction explorer for ${window.WalletService.formatAddress(tx.hash)}', 'success');">
                            ${window.WalletService.formatAddress(tx.hash)}
                        </a>
                    </td>
                    <td style="font-size: 13px; color: var(--text-secondary);">${tx.dateString}</td>
                    <td>
                        <span class="tx-badge ${badgeClass}">
                            <i class="fas ${badgeIcon} tx-status-icon"></i>
                            ${badgeText}
                        </span>
                    </td>
                    <td>
                        <span style="font-size: 13px; font-weight: 500;">${tx.method}</span>
                    </td>
                    <td>
                        <span style="font-weight: 600;">${tx.amount} ${tx.asset}</span>
                    </td>
                    <td>${valueFormatted}</td>
                    <td>
                        <span class="tx-address-short" title="${isReceive ? tx.from : tx.to}">
                            ${window.WalletService.formatAddress(isReceive ? tx.from : tx.to)}
                        </span>
                    </td>
                </tr>
            `;
        }).join('');
    }

    /**
     * Renders watchlist pinned wallets sidebar
     */
    static renderWatchlist(watchlist, activeAddress) {
        const container = document.getElementById('watchlist-container');
        if (!container) return;

        if (!watchlist || watchlist.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="far fa-star"></i>
                    <div>Watchlist is empty</div>
                    <p style="font-size: 12px; color: var(--text-muted);">Search and click add star to track multiple portfolios here.</p>
                </div>
            `;
            return;
        }

        container.innerHTML = watchlist.map(item => {
            const isActive = item.address.toLowerCase() === activeAddress.toLowerCase();
            const activeClass = isActive ? 'active' : '';
            const valFormatted = window.WalletService.formatUSD(item.balanceVal || 0);
            
            return `
                <div class="watchlist-item ${activeClass}" data-address="${item.address}" data-network="${item.network}">
                    <div class="watchlist-info">
                        <div class="watchlist-title">${item.name || 'Unnamed Wallet'}</div>
                        <div class="watchlist-address">${window.WalletService.formatAddress(item.address)}</div>
                    </div>
                    <div class="watchlist-val">${valFormatted}</div>
                    <button class="watchlist-remove" data-address="${item.address}" title="Remove from watchlist" onclick="event.stopPropagation();">
                        <i class="fas fa-trash-can"></i>
                    </button>
                </div>
            `;
        }).join('');
    }
}

// Export to window
window.UI = UI;
