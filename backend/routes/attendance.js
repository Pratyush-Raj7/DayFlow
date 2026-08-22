const express = require("express");
const db = require("../database");
const { authenticateToken } = require("../middleware/authMiddleware");

const router = express.Router();


// ==========================================
// EMPLOYEE - CHECK IN
// ==========================================

router.post("/check-in", authenticateToken, (req, res) => {
    try {

        if (req.user.role === "HR") {
            return res.status(403).json({
                success: false,
                message: "HR users do not check in"
            });
        }

        const employee = db
            .prepare(`
                SELECT id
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

        const today = new Date()
            .toISOString()
            .split("T")[0];

        const existing = db
            .prepare(`
                SELECT *
                FROM attendance
                WHERE employee_id = ?
                AND date = ?
            `)
            .get(employee.id, today);

        if (existing) {
            return res.status(409).json({
                success: false,
                message: "Attendance already recorded for today"
            });
        }

        const now = new Date().toISOString();

        const result = db
            .prepare(`
                INSERT INTO attendance (
                    employee_id,
                    date,
                    check_in,
                    status
                )
                VALUES (?, ?, ?, 'PRESENT')
            `)
            .run(
                employee.id,
                today,
                now
            );

        res.status(201).json({
            success: true,
            message: "Checked in successfully",
            attendanceId: result.lastInsertRowid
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
// EMPLOYEE - CHECK OUT
// ==========================================

router.post("/check-out", authenticateToken, (req, res) => {
    try {

        if (req.user.role === "HR") {
            return res.status(403).json({
                success: false,
                message: "HR users do not check out"
            });
        }

        const employee = db
            .prepare(`
                SELECT id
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

        const today = new Date()
            .toISOString()
            .split("T")[0];

        const attendance = db
            .prepare(`
                SELECT *
                FROM attendance
                WHERE employee_id = ?
                AND date = ?
            `)
            .get(employee.id, today);

        if (!attendance) {
            return res.status(404).json({
                success: false,
                message: "You have not checked in today"
            });
        }

        if (attendance.check_out) {
            return res.status(409).json({
                success: false,
                message: "You have already checked out today"
            });
        }

        const now = new Date().toISOString();

        db.prepare(`
            UPDATE attendance
            SET check_out = ?
            WHERE id = ?
        `).run(
            now,
            attendance.id
        );

        res.json({
            success: true,
            message: "Checked out successfully"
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
// EMPLOYEE - GET MY ATTENDANCE
// ==========================================

router.get("/me", authenticateToken, (req, res) => {
    try {

        if (req.user.role === "HR") {
            return res.status(403).json({
                success: false,
                message: "HR should use the attendance history endpoint"
            });
        }

        const employee = db
            .prepare(`
                SELECT id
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

        const attendance = db
            .prepare(`
                SELECT
                    id,
                    date,
                    check_in,
                    check_out,
                    status
                FROM attendance
                WHERE employee_id = ?
                ORDER BY date DESC
            `)
            .all(employee.id);

        res.json({
            success: true,
            attendance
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
// HR - GET ALL ATTENDANCE
// ==========================================

router.get("/all", authenticateToken, (req, res) => {
    try {

        if (req.user.role !== "HR") {
            return res.status(403).json({
                success: false,
                message: "Access denied"
            });
        }

        const attendance = db
            .prepare(`
                SELECT
                    a.id,
                    a.date,
                    a.check_in,
                    a.check_out,
                    a.status,

                    e.employee_id,
                    e.first_name,
                    e.last_name,

                    u.email

                FROM attendance a

                JOIN employees e
                    ON a.employee_id = e.id

                JOIN users u
                    ON e.user_id = u.id

                ORDER BY a.date DESC, a.check_in DESC
            `)
            .all();

        res.json({
            success: true,
            attendance
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
});


module.exports = router;