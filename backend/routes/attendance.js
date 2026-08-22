const express = require("express");

const db = require("../database");
const { authenticateToken } = require("../middleware/authMiddleware");

const router = express.Router();


// Check in
router.post("/check-in", authenticateToken, (req, res) => {
    try {
        // Find employee belonging to logged-in user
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

        // Get today's date
        const today = new Date().toISOString().split("T")[0];

        // Check whether attendance already exists
        const existingAttendance = db
            .prepare(`
                SELECT id, check_in, check_out, status
                FROM attendance
                WHERE employee_id = ? AND date = ?
            `)
            .get(employee.id, today);

        if (existingAttendance) {
            return res.status(409).json({
                success: false,
                message: "Attendance already recorded for today",
                attendance: existingAttendance
            });
        }

        // Current time
        const now = new Date().toISOString();

        // Create attendance record
        const result = db
            .prepare(`
                INSERT INTO attendance (
                    employee_id,
                    date,
                    check_in,
                    status
                )
                VALUES (?, ?, ?, ?)
            `)
            .run(
                employee.id,
                today,
                now,
                "PRESENT"
            );

        res.status(201).json({
            success: true,
            message: "Checked in successfully",
            attendanceId: result.lastInsertRowid,
            date: today,
            checkIn: now,
            status: "PRESENT"
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
});


// Check out
router.post("/check-out", authenticateToken, (req, res) => {
    try {
        // Find employee belonging to logged-in user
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

        // Get today's date
        const today = new Date().toISOString().split("T")[0];

        // Find today's attendance
        const attendance = db
            .prepare(`
                SELECT id, check_in, check_out, status
                FROM attendance
                WHERE employee_id = ? AND date = ?
            `)
            .get(employee.id, today);

        if (!attendance) {
            return res.status(404).json({
                success: false,
                message: "You have not checked in today"
            });
        }

        if (!attendance.check_in) {
            return res.status(400).json({
                success: false,
                message: "Check-in time is missing"
            });
        }

        if (attendance.check_out) {
            return res.status(409).json({
                success: false,
                message: "You have already checked out today"
            });
        }

        // Current time
        const now = new Date().toISOString();

        // Update checkout time
        db.prepare(`
            UPDATE attendance
            SET check_out = ?
            WHERE id = ?
        `).run(now, attendance.id);

        res.json({
            success: true,
            message: "Checked out successfully",
            attendanceId: attendance.id,
            date: today,
            checkIn: attendance.check_in,
            checkOut: now,
            status: attendance.status
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
});


// Get my attendance
router.get("/me", authenticateToken, (req, res) => {
    try {
        // Find employee belonging to logged-in user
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


module.exports = router;