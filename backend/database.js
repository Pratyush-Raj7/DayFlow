const path = require("path");
const Database = require("better-sqlite3");

const dbPath = path.join(__dirname, "..", "dayflow.db");

const db = new Database(dbPath);

db.pragma("foreign_keys = ON");

console.log("Connected to SQLite database");

// ==========================================
// USERS
// ==========================================

db.exec(`
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT NOT NULL UNIQUE,
        password TEXT NOT NULL,
        role TEXT NOT NULL CHECK (role IN ('EMPLOYEE', 'HR')),
        email_verified INTEGER NOT NULL DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
`);

// Add first-login password flag to existing databases
try {
    db.exec(`
        ALTER TABLE users
        ADD COLUMN must_change_password INTEGER NOT NULL DEFAULT 0
    `);
} catch (error) {
    // Column already exists
}

// ==========================================
// EMPLOYEES
// ==========================================

db.exec(`
    CREATE TABLE IF NOT EXISTS employees (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL UNIQUE,
        employee_id TEXT NOT NULL UNIQUE,
        first_name TEXT NOT NULL,
        last_name TEXT NOT NULL,
        phone TEXT,
        address TEXT,
        job_title TEXT,
        department TEXT,
        profile_picture TEXT,
        FOREIGN KEY (user_id)
            REFERENCES users(id)
            ON DELETE CASCADE
    );
`);

// ==========================================
// ATTENDANCE
// ==========================================

db.exec(`
    CREATE TABLE IF NOT EXISTS attendance (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        employee_id INTEGER NOT NULL,
        date TEXT NOT NULL,
        check_in TEXT,
        check_out TEXT,
        status TEXT NOT NULL CHECK (
            status IN ('PRESENT', 'ABSENT', 'HALF_DAY', 'LEAVE')
        ),
        FOREIGN KEY (employee_id)
            REFERENCES employees(id)
            ON DELETE CASCADE,
        UNIQUE (employee_id, date)
    );
`);

// ==========================================
// LEAVE REQUESTS
// ==========================================

db.exec(`
    CREATE TABLE IF NOT EXISTS leave_requests (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        employee_id INTEGER NOT NULL,
        leave_type TEXT NOT NULL CHECK (
            leave_type IN ('PAID', 'SICK', 'UNPAID')
        ),
        start_date TEXT NOT NULL,
        end_date TEXT NOT NULL,
        remarks TEXT,
        status TEXT NOT NULL DEFAULT 'PENDING' CHECK (
            status IN ('PENDING', 'APPROVED', 'REJECTED')
        ),
        reviewed_by INTEGER,
        review_comment TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (employee_id)
            REFERENCES employees(id)
            ON DELETE CASCADE,
        FOREIGN KEY (reviewed_by)
            REFERENCES users(id)
            ON DELETE SET NULL
    );
`);

// ==========================================
// SALARY
// ==========================================

db.exec(`
    CREATE TABLE IF NOT EXISTS salary_structures (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        employee_id INTEGER NOT NULL UNIQUE,
        basic_salary REAL NOT NULL DEFAULT 0,
        allowances REAL NOT NULL DEFAULT 0,
        deductions REAL NOT NULL DEFAULT 0,
        effective_from TEXT,
        FOREIGN KEY (employee_id)
            REFERENCES employees(id)
            ON DELETE CASCADE
    );
`);

// ==========================================
// DOCUMENTS
// ==========================================

db.exec(`
    CREATE TABLE IF NOT EXISTS documents (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        employee_id INTEGER NOT NULL,
        name TEXT NOT NULL,
        file_url TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (employee_id)
            REFERENCES employees(id)
            ON DELETE CASCADE
    );
`);

// ==========================================
// NOTIFICATIONS
// ==========================================

db.exec(`
    CREATE TABLE IF NOT EXISTS notifications (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        title TEXT NOT NULL,
        message TEXT NOT NULL,
        is_read INTEGER NOT NULL DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id)
            REFERENCES users(id)
            ON DELETE CASCADE
    );
`);

console.log("Database tables ready");

module.exports = db;