const express = require("express");
const db = require("../database");
const { authenticateToken } = require("../middleware/authMiddleware");

const router = express.Router();


// ==========================================
// GET MY TIME OFF REQUESTS
// ==========================================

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

        const requests = db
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
                ORDER BY created_at DESC
            `)
            .all(employee.id);

        res.json({
            success: true,
            requests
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
// CREATE TIME OFF REQUEST
// ==========================================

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

        if (endDate < startDate) {
            return res.status(400).json({
                success: false,
                message: "End date cannot be before start date"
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
                    remarks,
                    status
                )
                VALUES (?, ?, ?, ?, ?, 'PENDING')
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
            message: "Time off request submitted successfully",
            requestId: result.lastInsertRowid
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
// HR - GET ALL REQUESTS
// ==========================================

router.get("/all", authenticateToken, (req, res) => {
    try {

        if (req.user.role !== "HR") {
            return res.status(403).json({
                success: false,
                message: "Access denied"
            });
        }

        const requests = db
            .prepare(`
                SELECT
                    lr.id,
                    lr.leave_type,
                    lr.start_date,
                    lr.end_date,
                    lr.remarks,
                    lr.status,
                    lr.review_comment,
                    lr.created_at,

                    e.employee_id,
                    e.first_name,
                    e.last_name,
                    u.email

                FROM leave_requests lr

                JOIN employees e
                    ON lr.employee_id = e.id

                JOIN users u
                    ON e.user_id = u.id

                ORDER BY lr.created_at DESC
            `)
            .all();

        res.json({
            success: true,
            requests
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
// HR - APPROVE REQUEST
// ==========================================

router.put("/:id/approve", authenticateToken, (req, res) => {
    try {

        if (req.user.role !== "HR") {
            return res.status(403).json({
                success: false,
                message: "Access denied"
            });
        }

        const request = db
            .prepare(`
                SELECT id
                FROM leave_requests
                WHERE id = ?
            `)
            .get(req.params.id);

        if (!request) {
            return res.status(404).json({
                success: false,
                message: "Time off request not found"
            });
        }

        db.prepare(`
            UPDATE leave_requests
            SET
                status = 'APPROVED',
                reviewed_by = ?,
                review_comment = ?
            WHERE id = ?
        `).run(
            req.user.userId,
            req.body.comment || null,
            req.params.id
        );

        res.json({
            success: true,
            message: "Time off request approved"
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
// HR - REJECT REQUEST
// ==========================================

router.put("/:id/reject", authenticateToken, (req, res) => {
    try {

        if (req.user.role !== "HR") {
            return res.status(403).json({
                success: false,
                message: "Access denied"
            });
        }

        const request = db
            .prepare(`
                SELECT id
                FROM leave_requests
                WHERE id = ?
            `)
            .get(req.params.id);

        if (!request) {
            return res.status(404).json({
                success: false,
                message: "Time off request not found"
            });
        }

        db.prepare(`
            UPDATE leave_requests
            SET
                status = 'REJECTED',
                reviewed_by = ?,
                review_comment = ?
            WHERE id = ?
        `).run(
            req.user.userId,
            req.body.comment || null,
            req.params.id
        );

        res.json({
            success: true,
            message: "Time off request rejected"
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