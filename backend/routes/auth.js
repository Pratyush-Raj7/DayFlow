const express = require("express");
const bcrypt = require("bcryptjs");

const db = require("../database");

const router = express.Router();

// Register a new user
router.post("/register", async (req, res) => {
    try {
        const { email, password, role } = req.body;

        // Validate input
        if (!email || !password || !role) {
            return res.status(400).json({
                success: false,
                message: "Email, password and role are required"
            });
        }

        // Validate role
        if (!["EMPLOYEE", "HR"].includes(role)) {
            return res.status(400).json({
                success: false,
                message: "Invalid role"
            });
        }

        // Check if email already exists
        const existingUser = db
            .prepare("SELECT id FROM users WHERE email = ?")
            .get(email);

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Email already registered"
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create user
        const result = db
            .prepare(`
                INSERT INTO users (email, password, role)
                VALUES (?, ?, ?)
            `)
            .run(email, hashedPassword, role);

        res.status(201).json({
            success: true,
            message: "User registered successfully",
            userId: result.lastInsertRowid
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