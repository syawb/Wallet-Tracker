// Charts Controller for Crypto Wallet Tracker

class ChartManager {
    static lineChart = null;
    static doughnutChart = null;

    /**
     * Renders/Updates historical line chart of portfolio valuation
     * @param {string} canvasId - DOM canvas target ID
     * @param {Array} history - Array of {date, value}
     */
    static renderLineChart(canvasId, history) {
        const ctx = document.getElementById(canvasId);
        if (!ctx) return;

        // Clean up previous chart instance
        if (this.lineChart) {
            this.lineChart.destroy();
            this.lineChart = null;
        }

        const labels = history.map(item => item.date);
        const dataValues = history.map(item => item.value);

        // Create beautiful gradient background under line
        const gradient = ctx.getContext('2d').createLinearGradient(0, 0, 0, 280);
        gradient.addColorStop(0, 'rgba(0, 255, 102, 0.15)');
        gradient.addColorStop(1, 'rgba(0, 255, 102, 0)');

        this.lineChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Portfolio Value (USD)',
                    data: dataValues,
                    borderColor: '#00ff66',
                    borderWidth: 2,
                    pointBackgroundColor: '#00ff66',
                    pointBorderColor: '#0b0e11',
                    pointBorderWidth: 1.5,
                    pointRadius: 0,
                    pointHoverRadius: 5,
                    backgroundColor: gradient,
                    fill: true,
                    tension: 0.3
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        mode: 'index',
                        intersect: false,
                        backgroundColor: '#11161c',
                        titleColor: '#94a3b8',
                        bodyColor: '#f8fafc',
                        borderColor: 'rgba(255, 255, 255, 0.08)',
                        borderWidth: 1,
                        displayColors: false,
                        callbacks: {
                            label: function(context) {
                                return `Value: $${context.raw.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        grid: {
                            display: false
                        },
                        ticks: {
                            color: '#64748b',
                            font: {
                                family: 'Plus Jakarta Sans',
                                size: 10
                            },
                            maxTicksLimit: 6
                        }
                    },
                    y: {
                        grid: {
                            color: 'rgba(255, 255, 255, 0.04)'
                        },
                        ticks: {
                            color: '#64748b',
                            font: {
                                family: 'Plus Jakarta Sans',
                                size: 10
                            },
                            callback: function(value) {
                                if (value >= 1000) {
                                    return '$' + (value / 1000).toFixed(0) + 'k';
                                }
                                return '$' + value;
                            }
                        }
                    }
                }
            }
        });
    }

    /**
     * Renders/Updates doughnut chart representing token allocations
     * @param {string} canvasId - DOM canvas target ID
     * @param {Array} holdings - Array of holding objects
     */
    static renderDoughnutChart(canvasId, holdings) {
        const ctx = document.getElementById(canvasId);
        if (!ctx) return;

        // Clean up previous chart instance
        if (this.doughnutChart) {
            this.doughnutChart.destroy();
            this.doughnutChart = null;
        }

        // Limit chart to top 5 assets and group the rest
        let chartData = [...holdings];
        if (chartData.length > 5) {
            const top5 = chartData.slice(0, 5);
            const rest = chartData.slice(5);
            const restValue = rest.reduce((sum, item) => sum + item.valueUsd, 0);
            
            top5.push({
                symbol: 'Other',
                name: 'Other Assets',
                valueUsd: restValue,
                color: '#64748b'
            });
            chartData = top5;
        }

        const labels = chartData.map(h => h.symbol);
        const values = chartData.map(h => h.valueUsd);
        const colors = chartData.map(h => h.color || '#7c4dff');

        this.doughnutChart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: labels,
                datasets: [{
                    data: values,
                    backgroundColor: colors,
                    borderWidth: 2,
                    borderColor: '#0b0e11',
                    hoverOffset: 4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: '72%',
                plugins: {
                    legend: {
                        position: 'right',
                        labels: {
                            color: '#94a3b8',
                            font: {
                                family: 'Plus Jakarta Sans',
                                size: 11
                            },
                            padding: 14,
                            usePointStyle: true,
                            pointStyle: 'circle'
                        }
                    },
                    tooltip: {
                        backgroundColor: '#11161c',
                        titleColor: '#94a3b8',
                        bodyColor: '#f8fafc',
                        borderColor: 'rgba(255, 255, 255, 0.08)',
                        borderWidth: 1,
                        callbacks: {
                            label: function(context) {
                                const total = context.dataset.data.reduce((sum, val) => sum + val, 0);
                                const percentage = total > 0 ? ((context.raw / total) * 100).toFixed(1) : 0;
                                return ` ${context.label}: $${context.raw.toLocaleString(undefined, { maximumFractionDigits: 0 })} (${percentage}%)`;
                            }
                        }
                    }
                }
            }
        });
    }
}

// Export to window
window.ChartManager = ChartManager;
