// Wallet processing module for Crypto Wallet Tracker

class WalletService {
    /**
     * Formats blockchain hex address into short form: 0x1234...5678
     */
    static formatAddress(address) {
        if (!address || address.length < 10) return address;
        return `${address.substring(0, 6)}...${address.substring(address.length - 4)}`;
    }

    /**
     * Formats currency values into USD localized strings
     */
    static formatUSD(value) {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(value);
    }

    /**
     * Formats numeric tokens with variable decimals
     */
    static formatTokenAmount(amount, symbol) {
        let decimals = 4;
        if (amount > 1000) decimals = 2;
        if (amount < 0.0001) decimals = 6;
        
        return `${new Intl.NumberFormat('en-US', {
            maximumFractionDigits: decimals
        }).format(amount)} ${symbol}`;
    }

    /**
     * Serializes token holdings array into CSV string
     */
    static exportHoldingsToCSV(holdings) {
        const headers = ['Token Name', 'Symbol', 'Balance', 'Price (USD)', 'Value (USD)', 'Allocation %'];
        const total = holdings.reduce((sum, h) => sum + h.valueUsd, 0);
        
        const rows = holdings.map(h => {
            const allocation = total > 0 ? ((h.valueUsd / total) * 100).toFixed(2) : 0;
            return [
                `"${h.name}"`,
                h.symbol,
                h.balance,
                h.price.toFixed(2),
                h.valueUsd.toFixed(2),
                `${allocation}%`
            ];
        });

        return [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    }

    /**
     * Serializes transactions array into CSV string
     */
    static exportTransactionsToCSV(transactions) {
        const headers = ['Tx Hash', 'Date & Time', 'Method/Action', 'Type', 'Asset', 'Amount', 'Value (USD)', 'From Address', 'To Address', 'Gas Fee', 'Status'];
        
        const rows = transactions.map(tx => {
            return [
                tx.hash,
                `"${tx.dateString}"`,
                tx.method,
                tx.type,
                tx.asset,
                tx.amount,
                tx.valueUsd.toFixed(2),
                tx.from,
                tx.to,
                tx.gasFee.toFixed(6),
                tx.status
            ];
        });

        return [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    }

    /**
     * Triggers file download of generated CSV
     */
    static downloadCSV(csvContent, fileName) {
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.setAttribute('href', url);
        link.setAttribute('download', fileName);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
}

// Export to window object
window.WalletService = WalletService;
