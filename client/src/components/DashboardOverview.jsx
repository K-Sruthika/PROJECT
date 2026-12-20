import React from "react";
import { formatDisplayDate } from "../utils/dateUtils";

export default function DashboardOverview({
  selectedDate,
  onDateChange,
  summary,
  loading,
  error,
  students,
  dateRecords,
  onNavigate
}) {
  const totalStudents = summary?.totalStudents ?? 0;
  const presentCount = summary?.presentCount ?? 0;
  const absentCount = summary?.absentCount ?? 0;
  const unmarkedCount = summary?.unmarkedCount ?? Math.max(0, totalStudents - presentCount - absentCount);
  const attendancePercentage = summary?.attendancePercentage ?? 0;

  const statusByStudentId = new Map();
  for (const record of dateRecords) {
    if (record.student && record.student._id) {
      statusByStudentId.set(record.student._id, record.status);
    }
  }

  return (
    <section aria-labelledby="dashboard-heading" className="page-section">
      <div className="section-header">
        <div>
          <h2 id="dashboard-heading" className="section-title">
            Attendance Dashboard
          </h2>
          <p className="section-subtitle">
            Summary for <strong>{formatDisplayDate(selectedDate)}</strong>
          </p>
        </div>

        <div className="date-picker-group">
          <label htmlFor="dashboard-date" className="field-label">
            Selected Date
          </label>
          <input
            id="dashboard-date"
            type="date"
            className="input-control"
            value={selectedDate}
            onChange={(e) => onDateChange(e.target.value)}
          />
        </div>
      </div>

      {error && (
        <div className="alert alert-error" role="alert">
          <span>{error}</span>
        </div>
      )}

      <div className="stats-grid" aria-busy={loading}>
        <article className="stat-card stat-card-total">
          <div className="stat-header">
            <span className="stat-label">Total Students</span>
            <span className="stat-icon" aria-hidden="true">👥</span>
          </div>
          <p className="stat-value">{loading ? "—" : totalStudents}</p>
          <p className="stat-caption">Registered in system</p>
        </article>

        <article className="stat-card stat-card-present">
          <div className="stat-header">
            <span className="stat-label">Present</span>
            <span className="stat-icon" aria-hidden="true">✓</span>
          </div>
          <p className="stat-value">{loading ? "—" : presentCount}</p>
          <p className="stat-caption">Marked present on {selectedDate}</p>
        </article>

        <article className="stat-card stat-card-absent">
          <div className="stat-header">
            <span className="stat-label">Absent</span>
            <span className="stat-icon" aria-hidden="true">✕</span>
          </div>
          <p className="stat-value">{loading ? "—" : absentCount}</p>
          <p className="stat-caption">Marked absent on {selectedDate}</p>
        </article>

        <article className="stat-card stat-card-rate">
          <div className="stat-header">
            <span className="stat-label">Attendance Rate</span>
            <span className="stat-icon" aria-hidden="true">%</span>
          </div>
          <p className="stat-value">
            {loading ? "—" : `${attendancePercentage}%`}
          </p>
          <div className="progress-track" aria-hidden="true">
            <div
              className="progress-fill"
              style={{ width: `${Math.min(100, Math.max(0, attendancePercentage))}%` }}
            />
          </div>
          <p className="stat-caption">
            {unmarkedCount > 0
              ? `${unmarkedCount} student${unmarkedCount === 1 ? "" : "s"} unmarked`
              : totalStudents > 0
                ? "All students marked"
                : "No students registered yet"}
          </p>
        </article>
      </div>

      <div className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">Daily Roster Snapshot</h3>
            <p className="card-subtitle">
              Quick view of each student&apos;s status on {selectedDate}
            </p>
          </div>
          <div className="action-row">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => onNavigate("students")}
            >
              Add / Manage Students
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onNavigate("attendance")}
            >
              Mark Attendance
            </button>
          </div>
        </div>

        {loading ? (
          <div className="state-box" role="status">
            Loading dashboard data...
          </div>
        ) : students.length === 0 ? (
          <div className="state-box">
            <p>No students have been registered yet.</p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onNavigate("students")}
            >
              Register Your First Student
            </button>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Roll Number</th>
                  <th>Student Name</th>
                  <th>Class / Department</th>
                  <th>Status ({selectedDate})</th>
                </tr>
              </thead>
              <tbody>
                {students.map((student) => {
                  const status = statusByStudentId.get(student._id);
                  return (
                    <tr key={student._id}>
                      <td>
                        <span className="roll-badge">{student.rollNumber}</span>
                      </td>
                      <td className="cell-strong">{student.name}</td>
                      <td>{student.department}</td>
                      <td>
                        {status === "Present" && (
                          <span className="status-badge status-present">Present</span>
                        )}
                        {status === "Absent" && (
                          <span className="status-badge status-absent">Absent</span>
                        )}
                        {!status && (
                          <span className="status-badge status-unmarked">Not Marked</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
