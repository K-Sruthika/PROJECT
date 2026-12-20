const mongoose = require("mongoose");

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const studentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Student name is required."],
      trim: true,
      minlength: [2, "Name must be at least 2 characters long."],
      maxlength: [100, "Name cannot exceed 100 characters."]
    },
    rollNumber: {
      type: String,
      required: [true, "Roll number is required."],
      unique: true,
      trim: true,
      maxlength: [50, "Roll number cannot exceed 50 characters."]
    },
    department: {
      type: String,
      required: [true, "Class or department is required."],
      trim: true,
      maxlength: [100, "Department cannot exceed 100 characters."]
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: "",
      validate: {
        validator: function (value) {
          if (!value) return true;
          return emailRegex.test(value);
        },
        message: "Please enter a valid email address."
      }
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Student", studentSchema);
