let categoryChartInstance = null;
let monthlyChartInstance = null;

function setChartState(canvas, messageId, messageText) {
    const messageEl = document.getElementById(messageId);
    if (messageText) {
        canvas.style.display = 'none';
        if (messageEl) {
            messageEl.textContent = messageText;
            messageEl.style.display = 'flex';
        }
    } else {
        canvas.style.display = 'block';
        if (messageEl) {
            messageEl.textContent = '';
            messageEl.style.display = 'none';
        }
    }
}

function destroyChartInstance(instance) {
    if (instance && typeof instance.destroy === 'function') {
        instance.destroy();
    }
    return null;
}

// Load category chart
function loadCategoryChart() {
    const ctx = document.getElementById('categoryChart');
    if (!ctx) {
        console.error('Category chart canvas not found');
        return;
    }

    categoryChartInstance = destroyChartInstance(categoryChartInstance);

    if (typeof Chart === 'undefined') {
        setChartState(ctx, 'categoryChartMessage', 'Chart library failed to load.');
        return;
    }

    fetch('/api/expenses/by-category')
        .then(response => {
            if (!response.ok) {
                throw new Error('Network response was not ok');
            }
            return response.json();
        })
        .then(data => {
            if (!data.success || !Array.isArray(data.data)) {
                throw new Error('Invalid data structure received');
            }

            if (data.data.length === 0) {
                setChartState(ctx, 'categoryChartMessage', 'No expense data yet. Add an expense to see this chart.');
                return;
            }

            setChartState(ctx, 'categoryChartMessage', '');

            const categoryMap = {
                'food': { name: 'Food & Dining', color: '#f59e0b' },
                'transportation': { name: 'Transportation', color: '#06b6d4' },
                'utilities': { name: 'Utilities', color: '#10b981' },
                'entertainment': { name: 'Entertainment', color: '#6366f1' },
                'shopping': { name: 'Shopping', color: '#ef4444' },
                'health': { name: 'Health & Medical', color: '#8b5cf6' },
                'housing': { name: 'Housing', color: '#f97316' },
                'income': { name: 'Income', color: '#14b8a6' },
                'other': { name: 'Other', color: '#64748b' }
            };

            const labels = data.data.map(item => categoryMap[item.category]?.name || item.category);
            const values = data.data.map(item => parseFloat(item.amount) || 0);
            const backgroundColor = data.data.map(item => categoryMap[item.category]?.color || '#64748b');

            categoryChartInstance = new Chart(ctx, {
                type: 'doughnut',
                data: {
                    labels: labels,
                    datasets: [{
                        data: values,
                        backgroundColor: backgroundColor,
                        borderWidth: 2,
                        borderColor: '#ffffff',
                        hoverOffset: 6
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    cutout: '62%',
                    plugins: {
                        legend: {
                            position: 'right',
                            labels: {
                                padding: 14,
                                usePointStyle: true,
                                generateLabels: function(chart) {
                                    const chartData = chart.data;
                                    if (chartData.labels.length && chartData.datasets.length) {
                                        return chartData.labels.map((label, i) => ({
                                            text: `${label}: ${chartData.datasets[0].data[i].toLocaleString('en-US', {
                                                style: 'currency',
                                                currency: 'USD'
                                            })}`,
                                            fillStyle: chartData.datasets[0].backgroundColor[i],
                                            hidden: !chart.getDataVisibility(i),
                                            index: i
                                        }));
                                    }
                                    return [];
                                }
                            }
                        },
                        tooltip: {
                            callbacks: {
                                label: function(context) {
                                    const value = context.raw;
                                    return `${context.label}: ${value.toLocaleString('en-US', {
                                        style: 'currency',
                                        currency: 'USD'
                                    })}`;
                                }
                            }
                        }
                    }
                }
            });
        })
        .catch(error => {
            console.error('Error loading category chart:', error);
            setChartState(ctx, 'categoryChartMessage', 'Failed to load chart data. Please try again.');
        });
}

// Load monthly chart
function loadMonthlyChart() {
    const ctx = document.getElementById('monthlyChart');
    if (!ctx) {
        console.error('Monthly chart canvas not found');
        return;
    }

    monthlyChartInstance = destroyChartInstance(monthlyChartInstance);

    if (typeof Chart === 'undefined') {
        setChartState(ctx, 'monthlyChartMessage', 'Chart library failed to load.');
        return;
    }

    fetch('/api/expenses/by-month')
        .then(response => {
            if (!response.ok) {
                throw new Error('Network response was not ok');
            }
            return response.json();
        })
        .then(data => {
            if (!data.success || !Array.isArray(data.data)) {
                throw new Error('Invalid data structure received');
            }

            if (data.data.length === 0) {
                setChartState(ctx, 'monthlyChartMessage', 'No transaction data yet. Add a transaction to see this chart.');
                return;
            }

            setChartState(ctx, 'monthlyChartMessage', '');

            const months = data.data.map(item => {
                const [year, month] = item.month.split('-');
                return new Date(Number(year), Number(month) - 1).toLocaleDateString('default', {
                    month: 'short',
                    year: 'numeric'
                });
            });

            const expenses = data.data.map(item => parseFloat(item.expense) || 0);
            const income = data.data.map(item => parseFloat(item.income) || 0);

            monthlyChartInstance = new Chart(ctx, {
                type: 'bar',
                data: {
                    labels: months,
                    datasets: [
                        {
                            label: 'Expenses',
                            data: expenses,
                            backgroundColor: '#ef4444',
                            borderRadius: 6,
                            maxBarThickness: 48
                        },
                        {
                            label: 'Income',
                            data: income,
                            backgroundColor: '#10b981',
                            borderRadius: 6,
                            maxBarThickness: 48
                        }
                    ]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                        x: {
                            grid: {
                                display: false
                            }
                        },
                        y: {
                            beginAtZero: true,
                            grid: {
                                color: '#f1f5f9'
                            },
                            ticks: {
                                callback: function(value) {
                                    return value.toLocaleString('en-US', {
                                        style: 'currency',
                                        currency: 'USD'
                                    });
                                }
                            }
                        }
                    },
                    plugins: {
                        legend: {
                            labels: {
                                usePointStyle: true,
                                padding: 16
                            }
                        },
                        tooltip: {
                            callbacks: {
                                label: function(context) {
                                    const value = context.raw;
                                    return `${context.dataset.label}: ${value.toLocaleString('en-US', {
                                        style: 'currency',
                                        currency: 'USD'
                                    })}`;
                                }
                            }
                        }
                    }
                }
            });
        })
        .catch(error => {
            console.error('Error loading monthly chart:', error);
            setChartState(ctx, 'monthlyChartMessage', 'Failed to load chart data. Please try again.');
        });
}
