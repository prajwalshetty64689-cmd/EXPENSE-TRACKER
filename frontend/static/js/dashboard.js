document.addEventListener('DOMContentLoaded', function() {
    // Check if user is logged in
    fetch('/api/user')
        .then(response => {
            if (!response.ok) {
                window.location.href = '/login';
                throw new Error('Not authenticated');
            }
            return response.json();
        })
        .then(data => {
            if (data.success) {
                const name = data.user.name || 'User';
                document.getElementById('userName').textContent = name;
                const avatar = document.getElementById('userAvatar');
                if (avatar) {
                    avatar.textContent = name.trim().charAt(0).toUpperCase() || 'U';
                }
                loadStatistics();
                if (typeof loadExpenses === 'function') {
                    loadExpenses();
                }
            }
        })
        .catch(error => console.error('Error checking authentication:', error));

    // Logout functionality
    document.getElementById('logoutBtn').addEventListener('click', function() {
        fetch('/api/logout')
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    window.location.href = '/login';
                }
            })
            .catch(error => console.error('Error during logout:', error));
    });

    // Tab navigation
    initializeTabNavigation();

    // Set today's date as default for new transaction
    const dateInput = document.getElementById('expenseDate');
    if (dateInput) {
        dateInput.valueAsDate = new Date();
    }
});

function initializeTabNavigation() {
    const tabLinks = document.querySelectorAll('.nav-tabs a');
    const tabContents = document.querySelectorAll('.tab-content');

    tabLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            tabLinks.forEach(l => l.classList.remove('active'));
            this.classList.add('active');

            tabContents.forEach(tab => tab.style.display = 'none');
            const tabId = this.getAttribute('data-tab');
            document.getElementById(tabId).style.display = 'block';

            if (tabId === 'chartsTab') {
                // Wait one frame so the visible container has non-zero dimensions
                requestAnimationFrame(() => loadCharts());
            }
        });
    });
}

function formatCurrency(value) {
    return (parseFloat(value) || 0).toLocaleString('en-US', {
        style: 'currency',
        currency: 'USD'
    });
}

function loadStatistics() {
    fetch('/api/statistics')
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                document.getElementById('totalExpenses').textContent =
                    formatCurrency(data.statistics.totalExpenses);
                document.getElementById('totalIncome').textContent =
                    formatCurrency(data.statistics.totalIncome);
                document.getElementById('balance').textContent =
                    formatCurrency(data.statistics.balance);
            } else {
                console.error('Failed to load statistics:', data.message);
            }
        })
        .catch(error => {
            console.error('Error loading statistics:', error);
            document.getElementById('totalExpenses').textContent = '$0.00';
            document.getElementById('totalIncome').textContent = '$0.00';
            document.getElementById('balance').textContent = '$0.00';
        });
}

function loadCharts() {
    if (typeof loadCategoryChart === 'function') {
        loadCategoryChart();
    }
    if (typeof loadMonthlyChart === 'function') {
        loadMonthlyChart();
    }
}
