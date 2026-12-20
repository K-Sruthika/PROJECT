const express = require("express");
const Attendance = require("../models/Attendance");
const Student = require("../models/Student");
const {
  isValidObjectId,
  isValidDateString,
  getTodayDateString,
  extractValidationMessage
} = require("../utils/validation");

const router = express.Router();

const VALID_STATUSES = new Set(["Present", "Absent"]);

// GET /api/attendance/summary?date=YYYY-MM-DD - Dashboard summary for a selected date
router.get("/summary", async (req, res, next) => {
  try {
    const date = typeof req.query.date === "string" && req.query.date.trim()
      ? req.query.date.trim()
      : getTodayDateString();

    if (!isValidDateString(date)) {
      return res.status(400).json({
        message: "Invalid date format. Please use YYYY-MM-DD."
      });
    }

    const [totalStudents, dateRecords] = await Promise.all([
      Student.countDocuments(),
      Attendance.find({ date }).select("status student").lean()
    ]);

    let presentCount = 0;
    let absentCount = 0;

    for (const record of dateRecords) {
      if (record.status === "Present") {
        presentCount += 1;
      } else if (record.status === "Absent") {
        absentCount += 1;
      }
    }

    const markedCount = presentCount + absentCount;
    const unmarkedCount = Math.max(0, totalStudents - markedCount);
    const attendancePercentage =
      totalStudents > 0
        ? Number(((presentCount / totalStudents) * 100).toFixed(1))
        : 0;

    return res.status(200).json({
      date,
      totalStudents,
      presentCount,
      absentCount,
      markedCount,
      unmarkedCount,
      attendancePercentage
    });
  } catch (err) {
    return next(err);
  }
});

// GET /api/attendance?date=YYYY-MM-DD - Get attendance records (optionally filtered by date)
router.get("/", async (req, res, next) => {
  try {
    const dateParam = typeof req.query.date === "string" ? req.query.date.trim() : "";
    const filter = {};

    if (dateParam) {
      if (!isValidDateString(dateParam)) {
        return res.status(400).json({
          message: "Invalid date format. Please use YYYY-MM-DD."
        });
      }
      filter.date = dateParam;
    }

    const records = await Attendance.find(filter)
      .populate("student", "name rollNumber department email")
      .sort({ date: -1, updatedAt: -1 })
      .lean();

    const validRecords = records.filter((record) => record.student !== null);

    return res.status(200).json({
      records: validRecords
    });
  } catch (err) {
    return next(err);
  }
});

// POST /api/attendance - Save or update attendance records for a date (no duplicates)
router.post("/", async (req, res, next) => {
  try {
    const date = typeof req.body.date === "string" ? req.body.date.trim() : "";

    if (!isValidDateString(date)) {
      return res.status(400).json({
        message: "A valid attendance date in YYYY-MM-DD format is required."
      });
    }

    // Support both batch ({ date, records: [{ studentId, status }] })
    // and single ({ date, studentId, status }) payloads.
    let rawRecords = Array.isArray(req.body.records) ? req.body.records : null;
    if (!rawRecords && req.body.studentId && req.body.status) {
      rawRecords = [{ studentId: req.body.studentId, status: req.body.status }];
    }

    if (!rawRecords || rawRecords.length === 0) {
      return res.status(400).json({
        message: "Please provide at least one student attendance record to save."
      });
    }

    // Deduplicate within the same request payload (last entry wins) while validating each item.
    const normalizedMap = new Map();

    for (const item of rawRecords) {
      const studentId = item && typeof item.studentId === "string" ? item.studentId.trim() : "";
      const status = item && typeof item.status === "string" ? item.status.trim() : "";

      if (!isValidObjectId(studentId)) {
        return res.status(400).json({
          message: "One or more student IDs are invalid."
        });
      }

      if (!VALID_STATUSES.has(status)) {
        return res.status(400).json({
          message: "Attendance status must be either Present or Absent."
        });
      }

      normalizedMap.set(studentId, status);
    }

    const studentIds = Array.from(normalizedMap.keys());
    const existingStudents = await Student.find({ _id: { $in: studentIds } })
      .select("_id")
      .lean();

    if (existingStudents.length !== studentIds.length) {
      return res.status(404).json({
        message: "One or more selected students were not found."
      });
    }

    const bulkOperations = studentIds.map((studentId) => ({
      updateOne: {
        filter: { student: studentId, date },
        update: {
          $set: {
            student: studentId,
            date,
            status: normalizedMap.get(studentId)
          }
        },
        upsert: true
      }
    }));

    await Attendance.bulkWrite(bulkOperations, { ordered: false });

    const savedRecords = await Attendance.find({ date })
      .populate("student", "name rollNumber department email")
      .sort({ updatedAt: -1 })
      .lean();

    return res.status(200).json({
      message: `Attendance saved successfully for ${date}.`,
      date,
      savedCount: bulkOperations.length,
      records: savedRecords.filter((record) => record.student !== null)
    });
  } catch (err) {
    if (err.name === "ValidationError") {
      return res.status(400).json({
        message: extractValidationMessage(err)
      });
    }
    return next(err);
  }
});

module.exports = router;
