document.addEventListener('DOMContentLoaded', () => {
    // 1. Authentication Check
    const userSession = localStorage.getItem('user');
    if (!userSession) {
        window.location.href = 'login.html';
        return;
    }
    const user = JSON.parse(userSession);
    document.getElementById('userNameDisplay').textContent = `Welcome, ${user.name}`;

    // 2. Logout Logic
    document.getElementById('logoutBtn').addEventListener('click', () => {
        localStorage.removeItem('user');
        window.location.href = 'index.html';
    });

    // 3. User Interface Logic (Auto-calc)
    const incomeInput = document.getElementById('incomeInput');
    const expenseInputs = [
        'expFood', 'expRent', 'expTransport', 'expShopping', 'expOthers'
    ].map(id => document.getElementById(id));
    const savingsInput = document.getElementById('savingsInput');

    const calculateTotals = () => {
        const income = parseFloat(incomeInput.value) || 0;
        let totalExpenses = 0;
        expenseInputs.forEach(input => {
            totalExpenses += parseFloat(input.value) || 0;
        });

        // Auto-calculate savings
        const savings = income - totalExpenses;
        // Only update savings if positive and fields are being used
        // This is a helper, user can override
        if (income > 0) {
            savingsInput.value = savings;
        }
    };

    [incomeInput, ...expenseInputs].forEach(input => {
        input.addEventListener('input', calculateTotals);
    });

    // 4. Initialize Charts
    let barChartInstance = null;
    let pieChartInstance = null;

    const initCharts = () => {
        const ctxBar = document.getElementById('barChart').getContext('2d');
        const ctxPie = document.getElementById('pieChart').getContext('2d');

        barChartInstance = new Chart(ctxBar, {
            type: 'bar',
            data: {
                labels: ['Income', 'Expenses', 'Savings'],
                datasets: [{
                    label: 'Financial Overview',
                    data: [0, 0, 0],
                    backgroundColor: ['#10b981', '#ef4444', '#3b82f6'],
                    borderRadius: 8
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    y: { beginAtZero: true }
                }
            }
        });

        pieChartInstance = new Chart(ctxPie, {
            type: 'doughnut',
            data: {
                labels: ['Food', 'Rent', 'Transport', 'Shopping', 'Others'],
                datasets: [{
                    data: [1, 1, 1, 1, 1], // Placeholders
                    backgroundColor: ['#f59e0b', '#8b5cf6', '#06b6d4', '#ec4899', '#64748b']
                }]
            },
            options: {
                responsive: true
            }
        });
    };

    initCharts();

    // 5. Data Fetching & Rendering
    const fetchData = async () => {
        try {
            const res = await fetch(`/api/financial-data/${user.id}`);
            const data = await res.json();
            updateDashboard(data);
        } catch (err) {
            console.error("Failed to fetch data", err);
        }
    };

    const updateDashboard = (data) => {
        // Calculate Aggregates
        let totalIncome = 0;
        let totalExpenses = 0;
        let totalSavings = 0;
        let categoryTotals = { Food: 0, Rent: 0, Transport: 0, Shopping: 0, Others: 0 };

        const historyBody = document.getElementById('historyTableBody');
        historyBody.innerHTML = ''; // Clear table

        data.forEach(entry => {
            totalIncome += entry.income;
            totalExpenses += entry.expenses;
            totalSavings += entry.savings;

            // Pie Chart Data
            if (entry.breakdown) {
                Object.keys(categoryTotals).forEach(cat => {
                    categoryTotals[cat] += (parseFloat(entry.breakdown[cat]) || 0);
                });
            }

            // Populate Table
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td style="padding: 10px;">${entry.date}</td>
                <td style="padding: 10px; color: var(--success-color);">+${entry.income}</td>
                <td style="padding: 10px; color: var(--danger-color);">${entry.expenses}</td>
                <td style="padding: 10px; font-weight: bold;">${entry.savings}</td>
                <td style="padding: 10px; color: var(--text-muted); font-size: 0.9em;">
                    ${entry.breakdown ? getTopCategory(entry.breakdown) : '-'}
                </td>
            `;
            tr.style.borderBottom = '1px solid #eee';
            historyBody.appendChild(tr);
        });

        // Update Stats UI
        document.getElementById('totalIncomeDisplay').textContent = `$${totalIncome.toLocaleString()}`;
        document.getElementById('totalExpensesDisplay').textContent = `$${totalExpenses.toLocaleString()}`;
        document.getElementById('totalSavingsDisplay').textContent = `$${totalSavings.toLocaleString()}`;

        // Update Charts
        if (barChartInstance) {
            barChartInstance.data.datasets[0].data = [totalIncome, totalExpenses, totalSavings];
            barChartInstance.update();
        }

        if (pieChartInstance) {
            pieChartInstance.data.datasets[0].data = [
                categoryTotals.Food,
                categoryTotals.Rent,
                categoryTotals.Transport,
                categoryTotals.Shopping,
                categoryTotals.Others
            ];
            pieChartInstance.update();
        }
    };

    const getTopCategory = (breakdown) => {
        const entries = Object.entries(breakdown);
        if (entries.length === 0) return 'None';
        // Sort by value descending
        entries.sort((a, b) => b[1] - a[1]);
        return entries[0][0]; // Return name of highest category
    };

    // 6. Handle Form Submit
    document.getElementById('financeForm').addEventListener('submit', async (e) => {
        e.preventDefault();

        const income = parseFloat(incomeInput.value) || 0;
        const savings = parseFloat(savingsInput.value) || 0;
        const date = document.getElementById('dateInput').value;

        // Breakdown
        const breakdown = {
            Food: parseFloat(document.getElementById('expFood').value) || 0,
            Rent: parseFloat(document.getElementById('expRent').value) || 0,
            Transport: parseFloat(document.getElementById('expTransport').value) || 0,
            Shopping: parseFloat(document.getElementById('expShopping').value) || 0,
            Others: parseFloat(document.getElementById('expOthers').value) || 0,
        };

        const totalExpenses = Object.values(breakdown).reduce((a, b) => a + b, 0);

        const payload = {
            userId: user.id,
            income,
            expenses: totalExpenses,
            savings,
            date,
            breakdown
        };

        try {
            const res = await fetch('/api/financial-data', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            if (res.ok) {
                alert('Record Added Successfully!');
                // Reset form
                e.target.reset();
                // Refresh data
                fetchData();
            } else {
                alert('Error saving data');
            }
        } catch (err) {
            console.error(err);
        }
    });

    // Initial Load
    fetchData();
});
