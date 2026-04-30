const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');
const bcrypt = require('bcryptjs');
const db = require('./db/database');

const app = express();
const PORT = 3000;

// Middleware
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname))); // Serve static files from root

// --- AUTHENTICATION ROUTES ---

// POST /api/register
app.post('/api/register', (req, res) => {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
        return res.status(400).json({ error: 'All fields are required.' });
    }

    // Hash password before storing
    const salt = bcrypt.genSaltSync(10);
    const hashedPassword = bcrypt.hashSync(password, salt);

    const sql = `INSERT INTO users (name, email, password) VALUES (?, ?, ?)`;
    db.run(sql, [name, email, hashedPassword], function (err) {
        if (err) {
            if (err.message.includes('UNIQUE constraint failed')) {
                return res.status(400).json({ error: 'Email already exists.' });
            }
            return res.status(500).json({ error: err.message });
        }
        res.json({ message: 'Registration successful! Please login.', userId: this.lastID });
    });
});

// POST /api/login
app.post('/api/login', (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required.' });
    }

    const sql = `SELECT * FROM users WHERE email = ?`;
    db.get(sql, [email], (err, user) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        if (!user) {
            return res.status(400).json({ error: 'Invalid email or password.' });
        }

        // Validate password
        const isMatch = bcrypt.compareSync(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ error: 'Invalid email or password.' });
        }

        // Return user info (excluding password) for session storage
        res.json({
            message: 'Login successful!',
            user: {
                id: user.id,
                name: user.name,
                email: user.email
            }
        });
    });
});

// --- FINANCIAL DATA ROUTES ---

// POST /api/financial-data (Add Entry)
app.post('/api/financial-data', (req, res) => {
    const { userId, income, expenses, savings, date, breakdown } = req.body;

    if (!userId || !date) {
        return res.status(400).json({ error: 'User ID and Date are required.' });
    }

    const sql = `INSERT INTO financial_data (user_id, income, expenses, savings, date, breakdown) VALUES (?, ?, ?, ?, ?, ?)`;
    db.run(sql, [userId, income, expenses, savings, date, JSON.stringify(breakdown || {})], function (err) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json({ message: 'Data saved successfully!', id: this.lastID });
    });
});

// GET /api/financial-data/:userId (Get User Data)
app.get('/api/financial-data/:userId', (req, res) => {
    const userId = req.params.userId;
    const sql = `SELECT * FROM financial_data WHERE user_id = ? ORDER BY date DESC`;

    db.all(sql, [userId], (err, rows) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        // Parse the breakdown JSON for each row
        const data = rows.map(row => ({
            ...row,
            breakdown: row.breakdown ? JSON.parse(row.breakdown) : {}
        }));
        res.json(data);
    });
});


// Start Server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
