const express = require("express");
const crypto = require("crypto");
const bcrypt = require("bcryptjs");

const db = require("../database");
const { authenticateToken } = require("../middleware/authMiddleware");

const router = express.Router();


// ==========================================
// GENERATE EMPLOYEE ID
// ==========================================

function generateEmployeeId(firstName, lastName) {
    const companyCode = "DF";

    const firstCode = firstName
        .replace(/[^a-zA-Z]/g, "")
        .substring(0, 2)
        .toUpperCase()
        .padEnd(2, "X");

    const lastCode = lastName
        .replace(/[^a-zA-Z]/g, "")
        .substring(0, 2)
        .toUpperCase()
        .padEnd(2, "X");

    const year = new Date().getFullYear();

    const row = db.prepare(`
        SELECT COUNT(*) AS count
        FROM employees
        WHERE employee_id LIKE ?
    `).get(`DF__${year}%`);

    const serial = String(row.count + 1).padStart(4, "0");

    return `${companyCode}${firstCode}${lastCode}${year}${serial}`;
}


// ==========================================
// GENERATE TEMPORARY PASSWORD
// ==========================================

function generateTemporaryPassword() {
    return crypto
        .randomBytes(9)
        .toString("base64")
        .replace(/[^a-zA-Z0-9]/g, "")
        .slice(0, 12);
}


// ==========================================
// HR - GET ALL EMPLOYEES
// ==========================================

router.get("/", authenticateToken, (req, res) => {
    try {
        if (req.user.role !== "HR") {
            return res.status(403).json({
                success: false,
                message: "Access denied"
            });
        }

        const employees = db.prepare(`
            SELECT
                e.id,
                e.employee_id,
                e.first_name,
                e.last_name,
                e.phone,
                e.address,
                e.job_title,
                e.department,
                e.profile_picture,
                u.email
            FROM employees e
            JOIN users u
                ON e.user_id = u.id
            ORDER BY e.id DESC
        `).all();

        res.json({
            success: true,
            employees
        });

    } catch (error) {
        console.error("GET EMPLOYEES ERROR:", error);

        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
});


// ==========================================
// EMPLOYEE - MY PROFILE
// ==========================================

router.get("/me", authenticateToken, (req, res) => {
    try {
        const employee = db.prepare(`
            SELECT
                e.id,
                e.employee_id,
                e.first_name,
                e.last_name,
                e.phone,
                e.address,
                e.job_title,
                e.department,
                e.profile_picture,
                u.email,
                u.role
            FROM employees e
            JOIN users u
                ON e.user_id = u.id
            WHERE e.user_id = ?
        `).get(req.user.userId);

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: "Employee profile not found"
            });
        }

        res.json({
            success: true,
            employee
        });

    } catch (error) {
        console.error("GET MY PROFILE ERROR:", error);

        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
});


// ==========================================
// HR - CREATE EMPLOYEE
// ==========================================

router.post("/", authenticateToken, async (req, res) => {
    try {

        if (req.user.role !== "HR") {
            return res.status(403).json({
                success: false,
                message: "Only HR can create employees"
            });
        }

        const {
            firstName,
            lastName,
            email,
            phone,
            address,
            jobTitle,
            department
        } = req.body;


        // ==========================================
        // VALIDATION
        // ==========================================

        if (!firstName || !lastName || !email) {
            return res.status(400).json({
                success: false,
                message: "First name, last name and email are required"
            });
        }

        const emailRegex =
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(email)) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid email address"
            });
        }


        // ==========================================
        // CHECK EMAIL
        // ==========================================

        const existingUser = db.prepare(`
            SELECT id
            FROM users
            WHERE email = ?
        `).get(email);

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Email already registered"
            });
        }


        // ==========================================
        // GENERATE EMPLOYEE ID
        // ==========================================

        let employeeId = generateEmployeeId(
            firstName,
            lastName
        );


        // Make absolutely sure it is unique
        while (
            db.prepare(`
                SELECT id
                FROM employees
                WHERE employee_id = ?
            `).get(employeeId)
        ) {
            employeeId = generateEmployeeId(
                firstName,
                lastName
            );
        }


        // ==========================================
        // GENERATE TEMPORARY PASSWORD
        // ==========================================

        const temporaryPassword =
            generateTemporaryPassword();


        // ==========================================
        // HASH PASSWORD
        // ==========================================

        const hashedPassword =
            await bcrypt.hash(
                temporaryPassword,
                10
            );


        // ==========================================
        // CREATE USER + EMPLOYEE
        // ==========================================

        const createEmployee =
            db.transaction(() => {

                const userResult = db.prepare(`
                    INSERT INTO users (
                        email,
                        password,
                        role,
                        email_verified,
                        must_change_password
                    )
                    VALUES (?, ?, 'EMPLOYEE', 1, 1)
                `).run(
                    email,
                    hashedPassword
                );

                const userId =
                    userResult.lastInsertRowid;


                const employeeResult = db.prepare(`
                    INSERT INTO employees (
                        user_id,
                        employee_id,
                        first_name,
                        last_name,
                        phone,
                        address,
                        job_title,
                        department
                    )
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                `).run(
                    userId,
                    employeeId,
                    firstName,
                    lastName,
                    phone || null,
                    address || null,
                    jobTitle || null,
                    department || null
                );


                return {
                    userId,
                    employeeDatabaseId:
                        employeeResult.lastInsertRowid
                };
            });


        const result =
            createEmployee();


        // ==========================================
        // SUCCESS
        // ==========================================

        res.status(201).json({
            success: true,

            message:
                "Employee created successfully",

            employee: {
                id: result.employeeDatabaseId,
                employeeId,
                firstName,
                lastName,
                email,
                phone: phone || null,
                address: address || null,
                jobTitle: jobTitle || null,
                department: department || null
            },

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
});


// ==========================================
// GET EMPLOYEE BY ID
// ==========================================

router.get("/:id", authenticateToken, (req, res) => {
    try {

        const employee = db.prepare(`
            SELECT
                e.id,
                e.employee_id,
                e.first_name,
                e.last_name,
                e.phone,
                e.address,
                e.job_title,
                e.department,
                e.profile_picture,
                u.email,
                u.role
            FROM employees e
            JOIN users u
                ON e.user_id = u.id
            WHERE e.id = ?
        `).get(req.params.id);


        if (!employee) {
            return res.status(404).json({
                success: false,
                message: "Employee not found"
            });
        }


        if (req.user.role !== "HR") {

            const ownProfile = db.prepare(`
                SELECT id
                FROM employees
                WHERE id = ?
                AND user_id = ?
            `).get(
                req.params.id,
                req.user.userId
            );


            if (!ownProfile) {
                return res.status(403).json({
                    success: false,
                    message: "Access denied"
                });
            }
        }


        res.json({
            success: true,
            employee
        });

    } catch (error) {

        console.error(
            "GET EMPLOYEE ERROR:",
            error
        );

        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
});


module.exports = router;