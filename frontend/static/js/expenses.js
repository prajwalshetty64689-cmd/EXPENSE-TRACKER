let allTransactions = [];

document.addEventListener('DOMContentLoaded', function() {
    const typeFilter = document.getElementById('typeFilter');
    if (typeFilter) {
        typeFilter.addEventListener('change', renderExpenses);
    }

    // Add expense functionality
    const addExpenseBtn = document.getElementById('addExpenseBtn');
    if (addExpenseBtn) {
        addExpenseBtn.addEventListener('click', function() {
            const date = document.getElementById('expenseDate').value;
            const category = document.getElementById('expenseCategory').value;
            const description = document.getElementById('expenseDescription').value.trim();
            const amount = document.getElementById('expenseAmount').value;
            const type = document.getElementById('expenseType').value;

            const successElement = document.getElementById('expenseSuccess');
            const errorElement = document.getElementById('expenseError');

            successElement.style.display = 'none';
            errorElement.style.display = 'none';

            if (!date || !category || !description || !amount) {
                errorElement.textContent = 'Please fill in all fields';
                errorElement.style.display = 'block';
                return;
            }

            if (isNaN(amount) || parseFloat(amount) <= 0) {
                errorElement.textContent = 'Please enter a valid amount';
                errorElement.style.display = 'block';
                return;
            }

            fetch('/api/expenses', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ date, category, description, amount, type })
            })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    document.getElementById('expenseDate').valueAsDate = new Date();
                    document.getElementById('expenseCategory').value = '';
                    document.getElementById('expenseDescription').value = '';
                    document.getElementById('expenseAmount').value = '';
                    document.getElementById('expenseType').value = 'expense';

                    successElement.textContent = 'Transaction added successfully!';
                    successElement.style.display = 'block';

                    loadExpenses();
                    loadStatistics();

                    setTimeout(() => {
                        successElement.style.display = 'none';
                    }, 3000);
                }
            })
            .catch(error => {
                console.error('Error adding expense:', error);
                errorElement.textContent = 'An error occurred. Please try again.';
                errorElement.style.display = 'block';
            });
        });
    }
});

// Load expenses list
function loadExpenses() {
    const expensesList = document.getElementById('expensesList');
    if (!expensesList) return;

    fetch('/api/expenses')
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                allTransactions = data.expenses || [];
                renderExpenses();
            }
        })
        .catch(error => console.error('Error loading expenses:', error));
}

function renderExpenses() {
    const expensesList = document.getElementById('expensesList');
    if (!expensesList) return;

    const filterValue = document.getElementById('typeFilter')?.value || 'all';
    const filtered = filterValue === 'all'
        ? allTransactions
        : allTransactions.filter(expense => expense.type === filterValue);

    expensesList.innerHTML = '';

    if (filtered.length === 0) {
        expensesList.innerHTML = '<tr><td colspan="6" class="empty-table-cell">No transactions found</td></tr>';
        return;
    }

    const categoryMap = {
        'food': 'Food & Dining',
        'transportation': 'Transportation',
        'utilities': 'Utilities',
        'entertainment': 'Entertainment',
        'shopping': 'Shopping',
        'health': 'Health & Medical',
        'housing': 'Housing',
        'income': 'Income',
        'other': 'Other'
    };

    filtered.forEach(expense => {
        const row = document.createElement('tr');
        const categoryName = categoryMap[expense.category] || expense.category;
        const badgeClass = expense.type === 'income' ? 'badge-income' : 'badge-expense';
        const typeLabel = expense.type === 'income' ? 'Income' : 'Expense';

        const formattedAmount = (parseFloat(expense.amount) || 0).toLocaleString('en-US', {
            style: 'currency',
            currency: 'USD'
        });

        row.innerHTML = `
            <td>${escapeHtml(expense.date)}</td>
            <td><span class="category-tag">${escapeHtml(categoryName)}</span></td>
            <td>${escapeHtml(expense.description)}</td>
            <td class="amount-cell">${formattedAmount}</td>
            <td><span class="badge ${badgeClass}">${typeLabel}</span></td>
            <td class="action-buttons">
                <button class="btn btn-danger btn-sm" onclick="deleteExpense(${expense.id})">Delete</button>
            </td>
        `;

        expensesList.appendChild(row);
    });
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text ?? '';
    return div.innerHTML;
}

// Delete expense
function deleteExpense(id) {
    if (confirm('Are you sure you want to delete this transaction?')) {
        fetch(`/api/expenses/${id}`, {
            method: 'DELETE'
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                loadExpenses();
                loadStatistics();

                if (document.getElementById('chartsTab').style.display !== 'none') {
                    loadCharts();
                }
            }
        })
        .catch(error => console.error('Error deleting expense:', error));
    }
}
