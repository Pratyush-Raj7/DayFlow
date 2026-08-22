const express = require("express");

const db = require("../database");

const {
    authenticateToken,
    requireRole
} = require("../middleware/authMiddleware");

const router = express.Router();


// Get my employee profile
router.get("/me", authenticateToken, (req, res) => {
    try {
        const employee = db
            .prepare(`
                SELECT
                    id,
                    employee_id,
                    first_name,
                    last_name,
                    phone,
                    address,
                    job_title,
                    department,
                    profile_picture
                FROM employees
                WHERE user_id = ?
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


// Create my employee profile
router.post("/me", authenticateToken, (req, res) => {
    try {
        const {
            employee_id,
            first_name,
            last_name,
            phone,
            address,
            job_title,
            department,
            profile_picture
        } = req.body;

        if (!employee_id || !first_name || !last_name) {
            return res.status(400).json({
                success: false,
                message: "Employee ID, first name and last name are required"
            });
        }

        // Check if this user already has a profile
        const existingEmployee = db
            .prepare(`
                SELECT id
                FROM employees
                WHERE user_id = ?
            `)
            .get(req.user.userId);

        if (existingEmployee) {
            return res.status(409).json({
                success: false,
                message: "Employee profile already exists"
            });
        }

        // Check employee ID
        const existingEmployeeId = db
            .prepare(`
                SELECT id
                FROM employees
                WHERE employee_id = ?
            `)
            .get(employee_id);

        if (existingEmployeeId) {
            return res.status(409).json({
                success: false,
                message: "Employee ID already exists"
            });
        }

        const result = db
            .prepare(`
                INSERT INTO employees (
                    user_id,
                    employee_id,
                    first_name,
                    last_name,
                    phone,
                    address,
                    job_title,
                    department,
                    profile_picture
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            `)
            .run(
                req.user.userId,
                employee_id,
                first_name,
                last_name,
                phone || null,
                address || null,
                job_title || null,
                department || null,
                profile_picture || null
            );

        res.status(201).json({
            success: true,
            message: "Employee profile created successfully",
            employeeId: result.lastInsertRowid
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
});


// Update my employee profile
router.put("/me", authenticateToken, (req, res) => {
    try {
        const {
            first_name,
            last_name,
            phone,
            address,
            job_title,
            department,
            profile_picture
        } = req.body;

        const existingEmployee = db
            .prepare(`
                SELECT id
                FROM employees
                WHERE user_id = ?
            `)
            .get(req.user.userId);

        if (!existingEmployee) {
            return res.status(404).json({
                success: false,
                message: "Employee profile not found"
            });
        }

        db.prepare(`
            UPDATE employees
            SET
                first_name = COALESCE(?, first_name),
                last_name = COALESCE(?, last_name),
                phone = COALESCE(?, phone),
                address = COALESCE(?, address),
                job_title = COALESCE(?, job_title),
                department = COALESCE(?, department),
                profile_picture = COALESCE(?, profile_picture)
            WHERE user_id = ?
        `).run(
            first_name,
            last_name,
            phone,
            address,
            job_title,
            department,
            profile_picture,
            req.user.userId
        );

        res.json({
            success: true,
            message: "Employee profile updated successfully"
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
});


// HR: Get all employees
router.get(
    "/",
    authenticateToken,
    requireRole("HR"),
    (req, res) => {
        try {
            const employees = db
                .prepare(`
                    SELECT
                        id,
                        employee_id,
                        first_name,
                        last_name,
                        phone,
                        address,
                        job_title,
                        department,
                        profile_picture
                    FROM employees
                    ORDER BY id DESC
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
    }
);


module.exports = router;