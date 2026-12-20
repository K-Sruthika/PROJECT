const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const studentRoutes = require("./routes/studentRoutes");
const attendanceRoutes = require("./routes/attendanceRoutes");

dotenv.config();

const app = express();

const corsOptions = {
  origin: process.env.CLIENT_ORIGIN
    ? process.env.CLIENT_ORIGIN.split(",").map((origin) => origin.trim())
    : true
};

app.use(cors(corsOptions));
app.use(express.json());

app.get("/", (req, res) => {
  res.status(200).json({
    message: "Student Attendance Management System API is running"
  });
});

app.get("/api/health", (req, res) => {
  const readyState = mongoose.connection.readyState;
  const dbStatus = readyState === 1 ? "connected" : "disconnected";
  res.status(200).json({
    status: "ok",
    database: dbStatus
  });
});

app.use("/api/students", studentRoutes);
app.use("/api/attendance", attendanceRoutes);

app.use("/api", (req, res) => {
  res.status(404).json({ message: "API endpoint not found." });
});

// Centralized error handler - never expose stack traces or secrets
app.use((err, req, res, next) => {
  if (err && err.type === "entity.parse.failed") {
    return res.status(400).json({ message: "Malformed JSON request body." });
  }

  if (err && err.code === 11000) {
    return res.status(409).json({ message: "A duplicate record already exists." });
  }

  if (err && err.name === "CastError") {
    return res.status(400).json({ message: "Invalid identifier format." });
  }

  console.error("Unhandled server error:", err && err.message ? err.message : "Unknown error");
  return res.status(500).json({
    message: "An unexpected server error occurred. Please try again later."
  });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("Failed to start server:", err && err.message ? err.message : "Database connection error");
    process.exit(1);
  }
};

if (require.main === module) {
  startServer();
}

module.exports = { app, startServer };
