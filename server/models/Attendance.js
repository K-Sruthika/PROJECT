const mongoose = require("mongoose");

const dateRegex = /^\d{4}-\d{2}-\d{2}$/;

const attendanceSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      required: [true, "Student reference is required."]
    },
    date: {
      type: String,
      required: [true, "Attendance date is required."],
      trim: true,
      validate: {
        validator: function (value) {
          return dateRegex.test(value);
        },
        message: "Date must be in YYYY-MM-DD format."
      }
    },
    status: {
      type: String,
      required: [true, "Attendance status is required."],
      enum: {
        values: ["Present", "Absent"],
        message: "Status must be either Present or Absent."
      }
    }
  },
  {
    timestamps: true
  }
);

attendanceSchema.index({ student: 1, date: 1 }, { unique: true });

module.exports = mongoose.model("Attendance", attendanceSchema);
