const express = require("express");
const db = require("./database");
const authRoutes = require("./routes/auth");
const employeeRoutes = require("./routes/employee");
const attendanceRoutes = require("./routes/attendance");

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());

// Health check
app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        message: "DayFlow API is running"
    });
});

// Authentication
app.use("/api/auth", authRoutes);

// Employees
app.use("/api/employees", employeeRoutes);

// Attendance
app.use("/api/attendance", attendanceRoutes);

// Start server
app.listen(PORT, () => {
    console.log(
        `DayFlow API running on http://localhost:${PORT}`
    );
});