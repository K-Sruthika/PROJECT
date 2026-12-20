# Antigravity Project Instructions

## Project
Build and maintain a **Student Attendance Management System** as a full-stack web application.

## Mandatory technology constraints
- Frontend: React with Vite.
- Backend: Node.js with Express.
- Database: MongoDB using Mongoose.
- Language: JavaScript only. Do not introduce TypeScript or `.ts` / `.tsx` files.
- Node.js modules: **CommonJS** (`require` and `module.exports`) throughout the backend.
- Frontend may use standard ES module imports required by Vite/React.
- Keep the code beginner-friendly, readable, and separated into logical files.

## Main application requirements
1. Dashboard:
   - Show total registered students.
   - Show present, absent, and attendance percentage for the selected date.
2. Student management:
   - Add a student with name, roll number, class/department, and optional email.
   - Display the student list.
   - Roll numbers must be unique.
3. Attendance:
   - Select an attendance date.
   - Display registered students.
   - Mark each student Present or Absent.
   - Save attendance to MongoDB.
   - A student can have only one attendance record per date. Saving again should update the existing record, not create a duplicate.
4. Attendance records:
   - Display attendance records.
   - Filter records by date.
5. User experience:
   - Responsive, clean dashboard layout.
   - Show loading and error states.
   - Validate required fields and show useful feedback.
   - Use semantic HTML and accessible labels.

## Data models
### Student
- `name`: String, required, trimmed.
- `rollNumber`: String, required, unique, trimmed.
- `department`: String, required, trimmed.
- `email`: String, optional, trimmed, lowercase.
- `createdAt`, `updatedAt`: timestamps.

### Attendance
- `student`: ObjectId reference to Student, required.
- `date`: String in `YYYY-MM-DD` format, required.
- `status`: `Present` or `Absent`, required.
- `createdAt`, `updatedAt`: timestamps.
- Add a compound unique index on `{ student: 1, date: 1 }`.

## Backend conventions
- Use CommonJS only: `const express = require("express")`, `module.exports = router`.
- Keep database connection in `config/db.js`.
- Keep Mongoose schemas in `models/`.
- Keep API routes in `routes/`.
- Load environment variables with `dotenv`.
- Use `express.json()` and CORS.
- Validate incoming data and return suitable HTTP status codes.
- Never hardcode database credentials. Use `MONGODB_URI` in `.env`.
- Do not expose stack traces or secrets in API responses.

## Frontend conventions
- Use React functional components and hooks.
- Use `fetch` for API calls unless there is a clear reason to add a dependency.
- Keep API base URL configurable with `VITE_API_URL`.
- Do not use TypeScript.
- Keep components and styling readable; avoid unnecessary libraries.

## Commands
- Backend development: `npm run dev` inside `server/`.
- Backend start: `npm start` inside `server/`.
- Frontend development: `npm run dev` inside `client/`.

## Acceptance criteria
- `npm install` succeeds in both `server/` and `client/`.
- The server connects to MongoDB using the `.env` value.
- A student can be created and appears in the student list.
- Attendance can be saved for a selected date.
- Re-saving attendance updates the existing student/date record.
- Dashboard summary reflects the selected date.
- Attendance records can be filtered by date.
- No TypeScript files or backend ES module syntax are introduced.

## Development workflow
Before changing code:
1. Inspect the existing project structure.
2. Preserve working features.
3. Make the smallest clear change that satisfies the request.
4. Explain files changed and how to run/test the result.
5. If a requirement is ambiguous, choose a simple beginner-friendly default and state the assumption.
