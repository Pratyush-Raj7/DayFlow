const express = require("express");
const db = require("../database");
const { authenticateToken } = require("../middleware/authMiddleware");

const router = express.Router();


// ==========================================
// HR - GET ALL SALARIES
// ==========================================

router.get("/all", authenticateToken, (req, res) => {
    try {
        if (req.user.role !== "HR") {
            return res.status(403).json({
                success: false,
                message: "Access denied"
            });
        }

        const salaries = db.prepare(`
            SELECT
                e.id,
                e.employee_id,
                e.first_name,
                e.last_name,
                e.job_title,
                e.department,
                u.email,

                COALESCE(s.basic_salary, 0) AS basic_salary,
                COALESCE(s.allowances, 0) AS allowances,
                COALESCE(s.deductions, 0) AS deductions,

                (
                    COALESCE(s.basic_salary, 0)
                    + COALESCE(s.allowances, 0)
                    - COALESCE(s.deductions, 0)
                ) AS net_salary,

                s.effective_from

            FROM employees e

            JOIN users u
                ON e.user_id = u.id

            LEFT JOIN salary_structures s
                ON e.id = s.employee_id

            ORDER BY e.first_name ASC
        `).all();

        res.json({
            success: true,
            salaries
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
// EMPLOYEE - GET MY SALARY
// ==========================================

router.get("/me", authenticateToken, (req, res) => {
    try {
        const salary = db.prepare(`
            SELECT
                e.employee_id,
                e.first_name,
                e.last_name,
                e.job_title,
                e.department,

                COALESCE(s.basic_salary, 0) AS basic_salary,
                COALESCE(s.allowances, 0) AS allowances,
                COALESCE(s.deductions, 0) AS deductions,

                (
                    COALESCE(s.basic_salary, 0)
                    + COALESCE(s.allowances, 0)
                    - COALESCE(s.deductions, 0)
                ) AS net_salary,

                s.effective_from

            FROM employees e

            LEFT JOIN salary_structures s
                ON e.id = s.employee_id

            WHERE e.user_id = ?
        `).get(req.user.userId);

        if (!salary) {
            return res.status(404).json({
                success: false,
                message: "Employee profile not found"
            });
        }

        res.json({
            success: true,
            salary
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
// HR - CREATE / UPDATE SALARY
// ==========================================

router.put("/:employeeId", authenticateToken, (req, res) => {
    try {
        if (req.user.role !== "HR") {
            return res.status(403).json({
                success: false,
                message: "Access denied"
            });
        }

        const {
            basicSalary,
            allowances,
            deductions,
            effectiveFrom
        } = req.body;

        const basic = Number(basicSalary);
        const allowance = Number(allowances || 0);
        const deduction = Number(deductions || 0);

        if (
            Number.isNaN(basic) ||
            Number.isNaN(allowance) ||
            Number.isNaN(deduction)
        ) {
            return res.status(400).json({
                success: false,
                message: "Salary values must be valid numbers"
            });
        }

        if (basic < 0 || allowance < 0 || deduction < 0) {
            return res.status(400).json({
                success: false,
                message: "Salary values cannot be negative"
            });
        }

        const employee = db.prepare(`
            SELECT id
            FROM employees
            WHERE id = ?
        `).get(req.params.employeeId);

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: "Employee not found"
            });
        }

        db.prepare(`
            INSERT INTO salary_structures (
                employee_id,
                basic_salary,
                allowances,
                deductions,
                effective_from
            )
            VALUES (?, ?, ?, ?, ?)

            ON CONFLICT(employee_id)
            DO UPDATE SET
                basic_salary = excluded.basic_salary,
                allowances = excluded.allowances,
                deductions = excluded.deductions,
                effective_from = excluded.effective_from
        `).run(
            employee.id,
            basic,
            allowance,
            deduction,
            effectiveFrom || null
        );

        res.json({
            success: true,
            message: "Salary updated successfully"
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