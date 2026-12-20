# Student Attendance Management System

A full-stack **Student Attendance Management System** built with **React (Vite)**, **Node.js + Express (CommonJS)**, and **MongoDB (Mongoose)** in pure JavaScript.

## Project Structure

```
.
├── antigravity.md
├── docker-compose.yml       # MongoDB Docker service (attendance-mongo)
├── client/                  # React + Vite frontend
│   ├── src/
│   │   ├── api/api.js
│   │   ├── components/
│   │   │   ├── AttendanceMarker.jsx
│   │   │   ├── AttendanceRecords.jsx
│   │   │   ├── DashboardOverview.jsx
│   │   │   └── StudentManager.jsx
│   │   ├── utils/dateUtils.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
└── server/                  # Node.js + Express backend (CommonJS)
    ├── config/db.js
    ├── models/
    │   ├── Attendance.js
    │   └── Student.js
    ├── routes/
    │   ├── attendanceRoutes.js
    │   └── studentRoutes.js
    ├── utils/validation.js
    ├── .env.example
    ├── package.json
    └── server.js
```

## Setup & Running

### 1. Start MongoDB with Docker
From the project root directory:

- **Start the MongoDB container** (`attendance-mongo` on port `27017` using persistent volume `attendance-data`):
  ```bash
  docker compose up -d
  ```
- **Check container status or logs**:
  ```bash
  docker compose ps
  docker compose logs -f mongodb
  ```
- **Stop the container (keeps your saved attendance data)**:
  ```bash
  docker compose stop
  ```
  Or remove the container while keeping the persistent `attendance-data` volume:
  ```bash
  docker compose down
  ```
  > **Note:** Make sure no other service or container (such as another MongoDB instance) is already using port `27017` before running `docker compose up -d`.

### 2. Backend (`server/`)
1. Copy `server/.env.example` to `server/.env` and ensure `MONGODB_URI` matches:
   ```env
   MONGODB_URI=mongodb://127.0.0.1:27017/student_attendance
   ```
2. Install dependencies and start the server:
   ```bash
   cd server
   npm install
   npm run dev
   ```
   Or for production:
   ```bash
   npm start
   ```

### 3. Frontend (`client/`)
1. Copy `client/.env.example` to `client/.env` and verify `VITE_API_URL` (defaults to `http://localhost:5000`).
2. Install dependencies and start the Vite dev server:
   ```bash
   cd client
   npm install
   npm run dev
   ```

## API Endpoints
- `GET /api/health` — Server and MongoDB connection status
- `GET /api/students` — List registered students (optional `?search=`)
- `POST /api/students` — Register a new student (unique `rollNumber`)
- `PUT /api/students/:id` — Update a student
- `DELETE /api/students/:id` — Delete a student and their attendance records
- `GET /api/attendance/summary?date=YYYY-MM-DD` — Dashboard totals and attendance percentage
- `GET /api/attendance?date=YYYY-MM-DD` — Fetch attendance records (filtered by `date` if provided)
- `POST /api/attendance` — Save or update attendance for a date (enforces one record per student per date)
"# PROJECT" 
