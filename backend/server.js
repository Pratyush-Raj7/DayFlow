const express = require("express");
const db = require("./database");
const authRoutes = require("./routes/auth");

const app = express();
const PORT = 3000;

app.use(express.json());

// Health check
app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        message: "DayFlow API is running"
    });
});

// Authentication routes
app.use("/api/auth", authRoutes);

app.listen(PORT, () => {
    console.log(`DayFlow API running on http://localhost:${PORT}`);
});