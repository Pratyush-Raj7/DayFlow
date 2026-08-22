const express = require("express");
const cors = require("cors");
const db = require("./database");

const authRoutes = require("./routes/auth");
const attendanceRoutes = require("./routes/attendance");
const timeoffRoutes = require("./routes/timeoff");
const employeeRoutes = require("./routes/employee");
const salaryRoutes = require("./routes/salary");
const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        message: "DayFlow API is running"
    });
});

app.use("/api/auth", authRoutes);
app.use("/api/attendance", attendanceRoutes);
app.use("/api/timeoff", timeoffRoutes);
app.use("/api/employees", employeeRoutes);
app.use("/api/salary", salaryRoutes);

app.listen(PORT, () => {
    console.log(
        `DayFlow API running on http://localhost:${PORT}`
    );
});