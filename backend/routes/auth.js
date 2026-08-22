const express = require("express");
const { authenticateToken } = require("../middleware/authMiddleware");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
require("dotenv").config();

const db = require("../database");

const router = express.Router();


// ============================================================
// REGISTER HR
// ============================================================

router.post("/register", async (req, res) => {
    try {
        const {
            email,
            password,
            role
        } = req.body;

        if (!email || !password || !role) {
            return res.status(400).json({
                success: false,
                message: "Email, password and role are required"
            });
        }

        // Employees cannot register themselves
        if (role === "EMPLOYEE") {
            return res.status(403).json({
                success: false,
                message: "Employee accounts can only be created by HR"
            });
        }

        if (role !== "HR") {
            return res.status(400).json({
                success: false,
                message: "Invalid role"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existingUser = db.prepare(`
            SELECT id
            FROM users
            WHERE LOWER(email) = LOWER(?)
        `).get(normalizedEmail);

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Email already registered"
            });
        }

        const hashedPassword = await bcrypt.hash(
            password,
            10
        );

        const result = db.prepare(`
            INSERT INTO users (
                email,
                password,
                role,
                email_verified,
                must_change_password
            )
            VALUES (?, ?, 'HR', 0, 0)
        `).run(
            normalizedEmail,
            hashedPassword
        );

        res.status(201).json({
            success: true,
            message: "HR account registered successfully",
            userId: result.lastInsertRowid
        });

    } catch (error) {
        console.error("REGISTER ERROR:", error);

        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
});


// ============================================================
// LOGIN
// ============================================================

router.post("/login", async (req, res) => {
    try {
        const {
            email,
            password
        } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email/ID and password are required"
            });
        }

        const loginValue = email.trim();

        /*
         * Login supports:
         *
         * HR:
         *   email
         *
         * Employee:
         *   email OR employee ID
         */

        const user = db.prepare(`
            SELECT
                u.id,
                u.email,
                u.password,
                u.role,
                u.must_change_password,
                e.employee_id
            FROM users u
            LEFT JOIN employees e
                ON e.user_id = u.id
            WHERE
                LOWER(u.email) = LOWER(?)
                OR LOWER(e.employee_id) = LOWER(?)
            LIMIT 1
        `).get(
            loginValue,
            loginValue
        );

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid email/ID or password"
            });
        }

        const passwordMatches = await bcrypt.compare(
            password,
            user.password
        );

        if (!passwordMatches) {
            return res.status(401).json({
                success: false,
                message: "Invalid email/ID or password"
            });
        }

        const token = jwt.sign(
            {
                userId: user.id,
                email: user.email,
                role: user.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "1h"
            }
        );

        res.json({
            success: true,
            message: "Login successful",
            token,

            user: {
                id: user.id,
                email: user.email,
                role: user.role,
                employeeId: user.employee_id || null,
                mustChangePassword:
                    Boolean(user.must_change_password)
            }
        });

    } catch (error) {
        console.error("LOGIN ERROR:", error);

        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
});


// ============================================================
// HR - CREATE EMPLOYEE
// ============================================================

router.post(
    "/create-employee",
    authenticateToken,
    async (req, res) => {

        try {

            // ----------------------------------------------------
            // Only HR can create employees
            // ----------------------------------------------------

            if (req.user.role !== "HR") {
                return res.status(403).json({
                    success: false,
                    message: "Only HR can create employee accounts"
                });
            }


            // ----------------------------------------------------
            // Get employee information
            // ----------------------------------------------------

            const {
                firstName,
                lastName,
                email,
                phone
            } = req.body;


            if (
                !firstName ||
                !lastName ||
                !email
            ) {
                return res.status(400).json({
                    success: false,
                    message:
                        "First name, last name and email are required"
                });
            }


            const cleanFirstName =
                firstName.trim();

            const cleanLastName =
                lastName.trim();

            const cleanEmail =
                email.trim().toLowerCase();


            // ----------------------------------------------------
            // Check whether email already exists
            // ----------------------------------------------------

            const existingUser = db.prepare(`
                SELECT id
                FROM users
                WHERE LOWER(email) = LOWER(?)
            `).get(cleanEmail);


            if (existingUser) {
                return res.status(409).json({
                    success: false,
                    message: "Employee email already exists"
                });
            }


            // ----------------------------------------------------
            // Generate Employee ID
            //
            // Format:
            //
            // DF + First Initial + Last Initial + YEAR + SERIAL
            //
            // Example:
            //
            // DFBL20260001
            // ----------------------------------------------------

            const year =
                new Date().getFullYear();


            const initials =
                `${cleanFirstName.charAt(0)}${cleanLastName.charAt(0)}`
                    .toUpperCase();


            const countResult = db.prepare(`
                SELECT COUNT(*) AS count
                FROM employees
                WHERE employee_id LIKE ?
            `).get(`DF%${year}%`);


            const serial =
                String(countResult.count + 1)
                    .padStart(4, "0");


            const employeeId =
                `DF${initials}${year}${serial}`;


            // ----------------------------------------------------
            // Generate RANDOM temporary password
            // ----------------------------------------------------

            const temporaryPassword =
                generateTemporaryPassword();


            // ----------------------------------------------------
            // Hash temporary password
            // ----------------------------------------------------

            const hashedPassword =
                await bcrypt.hash(
                    temporaryPassword,
                    10
                );


            // ----------------------------------------------------
            // Create user + employee in transaction
            // ----------------------------------------------------

            const createUser = db.prepare(`
                INSERT INTO users (
                    email,
                    password,
                    role,
                    email_verified,
                    must_change_password
                )
                VALUES (?, ?, 'EMPLOYEE', 0, 1)
            `);


            const createEmployee = db.prepare(`
                INSERT INTO employees (
                    user_id,
                    employee_id,
                    first_name,
                    last_name,
                    phone
                )
                VALUES (?, ?, ?, ?, ?)
            `);


            const transaction = db.transaction(() => {

                const userResult =
                    createUser.run(
                        cleanEmail,
                        hashedPassword
                    );


                createEmployee.run(
                    userResult.lastInsertRowid,
                    employeeId,
                    cleanFirstName,
                    cleanLastName,
                    phone
                        ? phone.trim()
                        : null
                );

            });


            transaction();


            // ----------------------------------------------------
            // Return credentials to HR
            // ----------------------------------------------------

            res.status(201).json({
                success: true,

                message:
                    "Employee account created successfully",

                employeeId,

                temporaryPassword
            });


        } catch (error) {

            console.error(
                "CREATE EMPLOYEE ERROR:",
                error
            );


            res.status(500).json({
                success: false,
                message: "Internal server error"
            });

        }
    }
);


// ============================================================
// CHANGE PASSWORD
// ============================================================

router.put(
    "/change-password",
    authenticateToken,
    async (req, res) => {

        try {

            const {
                currentPassword,
                newPassword
            } = req.body;


            if (
                !currentPassword ||
                !newPassword
            ) {
                return res.status(400).json({
                    success: false,
                    message:
                        "Current and new passwords are required"
                });
            }


            if (newPassword.length < 8) {
                return res.status(400).json({
                    success: false,
                    message:
                        "New password must contain at least 8 characters"
                });
            }


            const user = db.prepare(`
                SELECT
                    id,
                    password
                FROM users
                WHERE id = ?
            `).get(req.user.userId);


            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: "User not found"
                });
            }


            const validPassword =
                await bcrypt.compare(
                    currentPassword,
                    user.password
                );


            if (!validPassword) {
                return res.status(401).json({
                    success: false,
                    message:
                        "Current password is incorrect"
                });
            }


            const hashedPassword =
                await bcrypt.hash(
                    newPassword,
                    10
                );


            db.prepare(`
                UPDATE users
                SET
                    password = ?,
                    must_change_password = 0
                WHERE id = ?
            `).run(
                hashedPassword,
                user.id
            );


            res.json({
                success: true,
                message:
                    "Password changed successfully"
            });


        } catch (error) {

            console.error(
                "CHANGE PASSWORD ERROR:",
                error
            );


            res.status(500).json({
                success: false,
                message: "Internal server error"
            });

        }
    }
);


// ============================================================
// RANDOM TEMPORARY PASSWORD GENERATOR
// ============================================================

function generateTemporaryPassword() {

    const letters =
        "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";

    const numbers =
        "23456789";

    const symbols =
        "!@#$%";


    let password = "";


    // 6 random letters
    for (let i = 0; i < 6; i++) {

        password +=
            letters[
                crypto.randomInt(
                    0,
                    letters.length
                )
            ];

    }


    // 2 random numbers
    for (let i = 0; i < 2; i++) {

        password +=
            numbers[
                crypto.randomInt(
                    0,
                    numbers.length
                )
            ];

    }


    // 1 random symbol
    password +=
        symbols[
            crypto.randomInt(
                0,
                symbols.length
            )
        ];


    // Secure-ish shuffle
    const characters =
        password.split("");


    for (
        let i = characters.length - 1;
        i > 0;
        i--
    ) {

        const j =
            crypto.randomInt(
                0,
                i + 1
            );


        [
            characters[i],
            characters[j]
        ] = [
            characters[j],
            characters[i]
        ];

    }


    return characters.join("");
}


module.exports = router;