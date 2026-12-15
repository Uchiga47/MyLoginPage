const Database = require('better-sqlite3');

// Create new DB
const db = new Database('database.sqlite');
console.log("Database Location:", db.name);

// Create users table
db.exec(`
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
`);

// Insert user
const createUser = db.prepare(`
    INSERT INTO users (name, email, password)
    VALUES (?, ?, ?)
`);

// Find user by email
const findUser = db.prepare(`
    SELECT * FROM users
    WHERE email = ?
`);

// Create OTP table
db.exec(`
    CREATE TABLE IF NOT EXISTS otp_codes (
        email TEXT PRIMARY KEY,
        code TEXT NOT NULL,
        expires_at INTEGER NOT NULL,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
`);

// Save or update an OTP
const saveOTP = db.prepare(`
    INSERT INTO otp_codes (email, code, expires_at)
    VALUES (?, ?, ?)
    ON CONFLICT(email) DO UPDATE SET
        code = excluded.code,
        expires_at = excluded.expires_at,
        created_at = CURRENT_TIMESTAMP
`);

// Find an OTP
const findOTP = db.prepare(`
    SELECT * FROM otp_codes
    WHERE email = ?
`);

// Get all users
function getAllUsers() {
    return db.prepare("SELECT id, name, email FROM users").all();
}

// Update user
const updateUser = db.prepare(`
    UPDATE users SET name = ?, email = ?
    WHERE id = ?
`);

// Delete user
const deleteUser = db.prepare(`
    DELETE FROM users WHERE id = ?
`);

// Delete an OTP
const deleteOTP = db.prepare(`
    DELETE FROM otp_codes
    WHERE email = ?
`);

module.exports = {
    db,
    saveOTP,
    findOTP,
    deleteOTP,
    createUser,
    findUser,
    getAllUsers,
    updateUser,
    deleteUser,
};
