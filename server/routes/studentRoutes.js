const express = require("express");
const Student = require("../models/Student");
const Attendance = require("../models/Attendance");
const {
  isValidObjectId,
  isValidEmail,
  extractValidationMessage
} = require("../utils/validation");

const router = express.Router();

// GET /api/students - List all registered students (with optional search)
router.get("/", async (req, res, next) => {
  try {
    const search = typeof req.query.search === "string" ? req.query.search.trim() : "";
    const filter = {};

    if (search) {
      const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const regex = new RegExp(escaped, "i");
      filter.$or = [
        { name: regex },
        { rollNumber: regex },
        { department: regex }
      ];
    }

    const students = await Student.find(filter).sort({ createdAt: -1 });
    return res.status(200).json({ students });
  } catch (err) {
    return next(err);
  }
});

// POST /api/students - Register a new student
router.post("/", async (req, res, next) => {
  try {
    const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
    const rollNumber = typeof req.body.rollNumber === "string" ? req.body.rollNumber.trim() : "";
    const department = typeof req.body.department === "string" ? req.body.department.trim() : "";
    const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";

    if (!name || !rollNumber || !department) {
      return res.status(400).json({
        message: "Name, roll number, and class/department are required."
      });
    }

    if (!isValidEmail(email)) {
      return res.status(400).json({
        message: "Please enter a valid email address."
      });
    }

    const existing = await Student.findOne({ rollNumber });
    if (existing) {
      return res.status(409).json({
        message: `A student with roll number "${rollNumber}" already exists.`
      });
    }

    const student = await Student.create({
      name,
      rollNumber,
      department,
      email
    });

    return res.status(201).json({
      message: "Student registered successfully.",
      student
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({
        message: "A student with this roll number already exists."
      });
    }
    if (err.name === "ValidationError") {
      return res.status(400).json({
        message: extractValidationMessage(err)
      });
    }
    return next(err);
  }
});

// PUT /api/students/:id - Update an existing student
router.put("/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid student ID." });
    }

    const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
    const rollNumber = typeof req.body.rollNumber === "string" ? req.body.rollNumber.trim() : "";
    const department = typeof req.body.department === "string" ? req.body.department.trim() : "";
    const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";

    if (!name || !rollNumber || !department) {
      return res.status(400).json({
        message: "Name, roll number, and class/department are required."
      });
    }

    if (!isValidEmail(email)) {
      return res.status(400).json({
        message: "Please enter a valid email address."
      });
    }

    const duplicate = await Student.findOne({ rollNumber, _id: { $ne: id } });
    if (duplicate) {
      return res.status(409).json({
        message: `A student with roll number "${rollNumber}" already exists.`
      });
    }

    const student = await Student.findByIdAndUpdate(
      id,
      { name, rollNumber, department, email },
      { new: true, runValidators: true }
    );

    if (!student) {
      return res.status(404).json({ message: "Student not found." });
    }

    return res.status(200).json({
      message: "Student updated successfully.",
      student
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({
        message: "A student with this roll number already exists."
      });
    }
    if (err.name === "ValidationError") {
      return res.status(400).json({
        message: extractValidationMessage(err)
      });
    }
    return next(err);
  }
});

// DELETE /api/students/:id - Remove a student and their attendance records
router.delete("/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid student ID." });
    }

    const student = await Student.findByIdAndDelete(id);
    if (!student) {
      return res.status(404).json({ message: "Student not found." });
    }

    await Attendance.deleteMany({ student: id });

    return res.status(200).json({
      message: "Student and associated attendance records deleted."
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
