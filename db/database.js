const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Connect to SQLite database
// The file 'finsight.db' will be created in the 'db' folder
const dbPath = path.join(__dirname, 'finsight.db');

const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error opening database ' + dbPath + ': ' + err.message);
    } else {
        console.log('Connected to the SQLite database.');
        
        // Create Users Table
        // Stores user authentication details
        db.run(`CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL
        )`, (err) => {
            if (err) console.error("Error creating users table:", err);
        });

        // Create Financial Data Table
        // Stores financial records for each user
        // 'breakdown' column stores JSON string of expense categories (e.g., '{"Food": 500, "Rent": 1000}')
        db.run(`CREATE TABLE IF NOT EXISTS financial_data (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            income REAL NOT NULL,
            expenses REAL NOT NULL,
            savings REAL NOT NULL,
            date TEXT NOT NULL,
            breakdown TEXT,
            FOREIGN KEY(user_id) REFERENCES users(id)
        )`, (err) => {
            if (err) console.error("Error creating financial_data table:", err);
        });
    }
});

module.exports = db;
