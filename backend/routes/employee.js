const express = require("express");
const db = require("../database");
const { authenticateToken } = require("../middleware/authMiddleware");

const router = express.Router();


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

        const employees = db
            .prepare(`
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
            `)
            .all();

        res.json({
            success: true,
            employees
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
});


// ==========================================
// EMPLOYEE - GET MY PROFILE
// ==========================================

router.get("/me", authenticateToken, (req, res) => {
    try {
        const employee = db
            .prepare(`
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
            `)
            .get(req.user.userId);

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
        console.error(error);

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
        const employee = db
            .prepare(`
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
                WHERE e.id = ?
            `)
            .get(req.params.id);

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: "Employee not found"
            });
        }

        // HR can view any employee.
        // Employee can only view their own profile.
        if (
            req.user.role !== "HR"
        ) {
            const ownProfile = db
                .prepare(`
                    SELECT id
                    FROM employees
                    WHERE id = ? AND user_id = ?
                `)
                .get(req.params.id, req.user.userId);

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
        console.error(error);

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
                message: "Access denied"
            });
        }

        const {
            email,
            password,
            employeeId,
            firstName,
            lastName,
            phone,
            address,
            jobTitle,
            department
        } = req.body;

        if (
            !email ||
            !password ||
            !employeeId ||
            !firstName ||
            !lastName
        ) {
            return res.status(400).json({
                success: false,
                message:
                    "Email, password, employee ID, first name and last name are required"
            });
        }

        const bcrypt = require("bcryptjs");

        // Check email
        const existingUser = db
            .prepare(`
                SELECT id
                FROM users
                WHERE email = ?
            `)
            .get(email);

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Email already registered"
            });
        }

        // Check employee ID
        const existingEmployee = db
            .prepare(`
                SELECT id
                FROM employees
                WHERE employee_id = ?
            `)
            .get(employeeId);

        if (existingEmployee) {
            return res.status(409).json({
                success: false,
                message: "Employee ID already exists"
            });
        }

        const hashedPassword = await bcrypt.hash(
            password,
            10
        );

        // Create user
        const userResult = db
            .prepare(`
                INSERT INTO users (
                    email,
                    password,
                    role
                )
                VALUES (?, ?, 'EMPLOYEE')
            `)
            .run(
                email,
                hashedPassword
            );

        const userId = userResult.lastInsertRowid;

        // Create employee profile
        const employeeResult = db
            .prepare(`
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
            `)
            .run(
                userId,
                employeeId,
                firstName,
                lastName,
                phone || null,
                address || null,
                jobTitle || null,
                department || null
            );

        res.status(201).json({
            success: true,
            message: "Employee created successfully",
            employeeId: employeeResult.lastInsertRowid
        });

    } catch (error) {
        console.error("CREATE EMPLOYEE ERROR:", error);

        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
});

module.exports = router;