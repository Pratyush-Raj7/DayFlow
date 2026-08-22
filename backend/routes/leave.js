const express = require("express");

const db = require("../database");
const { authenticateToken } = require("../middleware/authMiddleware");

const router = express.Router();


// =====================================================
// Employee - Get My Leave Requests
// =====================================================

router.get("/me", authenticateToken, (req, res) => {
    try {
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

        const leaves = db
            .prepare(`
                SELECT
                    id,
                    leave_type,
                    start_date,
                    end_date,
                    remarks,
                    status,
                    review_comment,
                    created_at
                FROM leave_requests
                WHERE employee_id = ?
                ORDER BY start_date DESC
            `)
            .all(employee.id);

        res.json({
            success: true,
            leaves
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
});


// =====================================================
// Employee - Submit Leave Request
// =====================================================

router.post("/", authenticateToken, (req, res) => {
    try {
        const {
            leaveType,
            startDate,
            endDate,
            remarks
        } = req.body;

        if (!leaveType || !startDate || !endDate) {
            return res.status(400).json({
                success: false,
                message: "Leave type, start date and end date are required"
            });
        }

        if (!["PAID", "SICK", "UNPAID"].includes(leaveType)) {
            return res.status(400).json({
                success: false,
                message: "Invalid leave type"
            });
        }

        if (startDate > endDate) {
            return res.status(400).json({
                success: false,
                message: "Start date cannot be after end date"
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

        const result = db
            .prepare(`
                INSERT INTO leave_requests (
                    employee_id,
                    leave_type,
                    start_date,
                    end_date,
                    remarks
                )
                VALUES (?, ?, ?, ?, ?)
            `)
            .run(
                employee.id,
                leaveType,
                startDate,
                endDate,
                remarks || null
            );

        res.status(201).json({
            success: true,
            message: "Leave request submitted successfully",
            leaveId: result.lastInsertRowid
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
});


// =====================================================
// HR - Get All Leave Requests
// =====================================================

router.get("/", authenticateToken, (req, res) => {
    try {
        if (req.user.role !== "HR") {
            return res.status(403).json({
                success: false,
                message: "Access denied"
            });
        }

        const leaves = db
            .prepare(`
                SELECT
                    leave_requests.id,
                    leave_requests.leave_type,
                    leave_requests.start_date,
                    leave_requests.end_date,
                    leave_requests.remarks,
                    leave_requests.status,
                    leave_requests.review_comment,
                    leave_requests.created_at,
                    employees.employee_id,
                    employees.first_name,
                    employees.last_name,
                    users.email
                FROM leave_requests
                JOIN employees
                    ON leave_requests.employee_id = employees.id
                JOIN users
                    ON employees.user_id = users.id
                ORDER BY leave_requests.created_at DESC
            `)
            .all();

        res.json({
            success: true,
            leaves
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
});


// =====================================================
// HR - Approve / Reject Leave
// =====================================================

router.put("/:id/review", authenticateToken, (req, res) => {
    try {
        if (req.user.role !== "HR") {
            return res.status(403).json({
                success: false,
                message: "Access denied"
            });
        }

        const {
            status,
            reviewComment
        } = req.body;

        if (!["APPROVED", "REJECTED"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Status must be APPROVED or REJECTED"
            });
        }

        const leave = db
            .prepare(`
                SELECT id
                FROM leave_requests
                WHERE id = ?
            `)
            .get(req.params.id);

        if (!leave) {
            return res.status(404).json({
                success: false,
                message: "Leave request not found"
            });
        }

        db.prepare(`
            UPDATE leave_requests
            SET
                status = ?,
                reviewed_by = ?,
                review_comment = ?
            WHERE id = ?
        `).run(
            status,
            req.user.userId,
            reviewComment || null,
            req.params.id
        );

        res.json({
            success: true,
            message: `Leave request ${status.toLowerCase()} successfully`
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