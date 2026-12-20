const mongoose = require("mongoose");

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const isValidDateString = (value) => {
  if (typeof value !== "string" || !DATE_REGEX.test(value)) {
    return false;
  }

  const [year, month, day] = value.split("-").map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));

  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day
  );
};

const isValidEmail = (value) => {
  if (!value) return true;
  return EMAIL_REGEX.test(value);
};

const getTodayDateString = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const extractValidationMessage = (err) => {
  if (err && err.name === "ValidationError" && err.errors) {
    const messages = Object.values(err.errors).map((item) => item.message);
    return messages[0] || "Validation failed.";
  }
  return "Invalid request data.";
};

module.exports = {
  isValidObjectId,
  isValidDateString,
  isValidEmail,
  getTodayDateString,
  extractValidationMessage
};
