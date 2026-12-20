import React, { useEffect, useMemo, useState } from "react";
import { formatDisplayDate } from "../utils/dateUtils";

export default function AttendanceMarker({
  selectedDate,
  onDateChange,
  students,
  dateRecords,
  loading,
  error,
  onSaveAttendance
}) {
  const [statusMap, setStatusMap] = useState({});
  const [searchQuery, setSearchQuery] = useState("");
  const [saving, setSaving] = useState(false);
  const [feedbackError, setFeedbackError] = useState("");
  const [feedbackSuccess, setFeedbackSuccess] = useState("");

  // Sync local draft selections whenever selectedDate, students, or saved records change
  useEffect(() => {
    const nextMap = {};
    for (const record of dateRecords) {
      if (record.student && record.student._id) {
        nextMap[record.student._id] = record.status;
      }
    }
    setStatusMap(nextMap);
    setFeedbackError("");
    setFeedbackSuccess("");
  }, [selectedDate, dateRecords]);

  const savedStatusByStudentId = useMemo(() => {
    const map = new Map();
    for (const record of dateRecords) {
      if (record.student && record.student._id) {
        map.set(record.student._id, record.status);
      }
    }
    return map;
  }, [dateRecords]);

  const handleMarkStudent = (studentId, status) => {
    setStatusMap((prev) => ({
      ...prev,
      [studentId]: status
    }));
    setFeedbackError("");
    setFeedbackSuccess("");
  };

  const handleMarkAll = (status) => {
    const nextMap = { ...statusMap };
    for (const student of filteredStudents) {
      nextMap[student._id] = status;
    }
    setStatusMap(nextMap);
    setFeedbackError("");
    setFeedbackSuccess("");
  };

  const normalizedSearch = searchQuery.trim().toLowerCase();
  const filteredStudents = students.filter((student) => {
    if (!normalizedSearch) return true;
    return (
      student.name.toLowerCase().includes(normalizedSearch) ||
      student.rollNumber.toLowerCase().includes(normalizedSearch) ||
      student.department.toLowerCase().includes(normalizedSearch)
    );
  });

  const markedEntries = students
    .filter((student) => statusMap[student._id] === "Present" || statusMap[student._id] === "Absent")
    .map((student) => ({
      studentId: student._id,
      status: statusMap[student._id]
    }));

  const presentDraftCount = markedEntries.filter((r) => r.status === "Present").length;
  const absentDraftCount = markedEntries.filter((r) => r.status === "Absent").length;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFeedbackError("");
    setFeedbackSuccess("");

    if (!selectedDate) {
      setFeedbackError("Please select a valid attendance date.");
      return;
    }

    if (students.length === 0) {
      setFeedbackError("Please register at least one student before marking attendance.");
      return;
    }

    if (markedEntries.length === 0) {
      setFeedbackError("Please mark at least one student as Present or Absent before saving.");
      return;
    }

    setSaving(true);
    try {
      const result = await onSaveAttendance(selectedDate, markedEntries);
      setFeedbackSuccess(
        result?.message || `Attendance saved for ${formatDisplayDate(selectedDate)}.`
      );
    } catch (err) {
      setFeedbackError(err.message || "Failed to save attendance.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section aria-labelledby="attendance-heading" className="page-section">
      <div className="section-header">
        <div>
          <h2 id="attendance-heading" className="section-title">
            Mark Attendance
          </h2>
          <p className="section-subtitle">
            Select a date and mark each registered student as Present or Absent.
          </p>
        </div>

        <div className="date-picker-group">
          <label htmlFor="attendance-date" className="field-label">
            Attendance Date
          </label>
          <input
            id="attendance-date"
            type="date"
            className="input-control"
            value={selectedDate}
            onChange={(e) => onDateChange(e.target.value)}
            required
          />
        </div>
      </div>

      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      {feedbackError && (
        <div className="alert alert-error" role="alert">
          {feedbackError}
        </div>
      )}

      {feedbackSuccess && (
        <div className="alert alert-success" role="status">
          {feedbackSuccess}
        </div>
      )}

      <form onSubmit={handleSubmit} className="card">
        <div className="card-header toolbar-header">
          <div className="toolbar-info">
            <h3 className="card-title">
              Roster for {formatDisplayDate(selectedDate)}
            </h3>
            <p className="card-subtitle">
              {dateRecords.length > 0
                ? `${dateRecords.length} saved record(s) loaded for this date. Saving again will update them.`
                : "No records saved yet for this date."}
            </p>
          </div>

          <div className="toolbar-controls">
            <div className="search-box">
              <label htmlFor="attendance-search" className="sr-only">
                Filter students
              </label>
              <input
                id="attendance-search"
                type="search"
                className="input-control"
                placeholder="Filter by name, roll no, class..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="bulk-buttons">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => handleMarkAll("Present")}
                disabled={filteredStudents.length === 0 || saving}
              >
                Mark All Present
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => handleMarkAll("Absent")}
                disabled={filteredStudents.length === 0 || saving}
              >
                Mark All Absent
              </button>
            </div>
          </div>
        </div>

        <div className="draft-summary-bar">
          <span>
            Total Students: <strong>{students.length}</strong>
          </span>
          <span className="pill pill-present">
            Present: <strong>{presentDraftCount}</strong>
          </span>
          <span className="pill pill-absent">
            Absent: <strong>{absentDraftCount}</strong>
          </span>
          <span className="pill pill-neutral">
            Unmarked: <strong>{Math.max(0, students.length - markedEntries.length)}</strong>
          </span>
        </div>

        {loading ? (
          <div className="state-box" role="status">
            Loading students and attendance...
          </div>
        ) : students.length === 0 ? (
          <div className="state-box">
            No registered students found. Add students in the Students tab first.
          </div>
        ) : filteredStudents.length === 0 ? (
          <div className="state-box">
            No students match &ldquo;{searchQuery}&rdquo;.
          </div>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Roll Number</th>
                  <th>Student Name</th>
                  <th>Class / Department</th>
                  <th>Saved Status</th>
                  <th>Mark Attendance</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents.map((student) => {
                  const selectedStatus = statusMap[student._id] || "";
                  const savedStatus = savedStatusByStudentId.get(student._id);

                  return (
                    <tr key={student._id}>
                      <td>
                        <span className="roll-badge">{student.rollNumber}</span>
                      </td>
                      <td className="cell-strong">{student.name}</td>
                      <td>{student.department}</td>
                      <td>
                        {savedStatus ? (
                          <span
                            className={`status-badge ${
                              savedStatus === "Present"
                                ? "status-present"
                                : "status-absent"
                            }`}
                          >
                            {savedStatus}
                          </span>
                        ) : (
                          <span className="status-badge status-unmarked">
                            Not Saved
                          </span>
                        )}
                      </td>
                      <td>
                        <div
                          className="toggle-group"
                          role="group"
                          aria-label={`Attendance for ${student.name}`}
                        >
                          <button
                            type="button"
                            className={`toggle-btn ${
                              selectedStatus === "Present" ? "toggle-present-active" : ""
                            }`}
                            aria-pressed={selectedStatus === "Present"}
                            onClick={() => handleMarkStudent(student._id, "Present")}
                          >
                            Present
                          </button>
                          <button
                            type="button"
                            className={`toggle-btn ${
                              selectedStatus === "Absent" ? "toggle-absent-active" : ""
                            }`}
                            aria-pressed={selectedStatus === "Absent"}
                            onClick={() => handleMarkStudent(student._id, "Absent")}
                          >
                            Absent
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <div className="card-footer">
          <p className="footer-note">
            Marked {markedEntries.length} of {students.length} student(s) for{" "}
            <strong>{selectedDate}</strong>
          </p>
          <button
            type="submit"
            className="btn btn-primary btn-lg"
            disabled={saving || loading || students.length === 0}
          >
            {saving ? "Saving Attendance..." : "Save Attendance"}
          </button>
        </div>
      </form>
    </section>
  );
}
