import React, { useState } from "react";
import { formatDisplayDate, formatTimestamp } from "../utils/dateUtils";

export default function AttendanceRecords({
  filterDate,
  onFilterDateChange,
  records,
  loading,
  error,
  onRefresh
}) {
  const [statusFilter, setStatusFilter] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  const normalizedSearch = searchQuery.trim().toLowerCase();

  const filteredRecords = records.filter((record) => {
    if (statusFilter !== "All" && record.status !== statusFilter) {
      return false;
    }
    if (!normalizedSearch) return true;

    const student = record.student || {};
    return (
      (student.name && student.name.toLowerCase().includes(normalizedSearch)) ||
      (student.rollNumber && student.rollNumber.toLowerCase().includes(normalizedSearch)) ||
      (student.department && student.department.toLowerCase().includes(normalizedSearch))
    );
  });

  const presentTotal = filteredRecords.filter((r) => r.status === "Present").length;
  const absentTotal = filteredRecords.filter((r) => r.status === "Absent").length;

  return (
    <section aria-labelledby="records-heading" className="page-section">
      <div className="section-header">
        <div>
          <h2 id="records-heading" className="section-title">
            Attendance Records
          </h2>
          <p className="section-subtitle">
            {filterDate
              ? `Showing attendance records for ${formatDisplayDate(filterDate)}`
              : "Showing all saved attendance records across all dates"}
          </p>
        </div>

        <div className="records-filter-controls">
          <div className="date-picker-group">
            <label htmlFor="records-date-filter" className="field-label">
              Filter by Date
            </label>
            <input
              id="records-date-filter"
              type="date"
              className="input-control"
              value={filterDate}
              onChange={(e) => onFilterDateChange(e.target.value)}
            />
          </div>

          {filterDate && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => onFilterDateChange("")}
            >
              Show All Dates
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      <div className="card">
        <div className="card-header toolbar-header">
          <div className="draft-summary-bar" style={{ margin: 0, padding: 0, border: "none" }}>
            <span>
              Records: <strong>{filteredRecords.length}</strong>
            </span>
            <span className="pill pill-present">
              Present: <strong>{presentTotal}</strong>
            </span>
            <span className="pill pill-absent">
              Absent: <strong>{absentTotal}</strong>
            </span>
          </div>

          <div className="toolbar-controls">
            <div className="search-box">
              <label htmlFor="records-search" className="sr-only">
                Search records
              </label>
              <input
                id="records-search"
                type="search"
                className="input-control"
                placeholder="Search student or roll no..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div>
              <label htmlFor="records-status-filter" className="sr-only">
                Filter by status
              </label>
              <select
                id="records-status-filter"
                className="input-control"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="All">All Statuses</option>
                <option value="Present">Present Only</option>
                <option value="Absent">Absent Only</option>
              </select>
            </div>

            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={onRefresh}
              disabled={loading}
            >
              Refresh
            </button>
          </div>
        </div>

        {loading ? (
          <div className="state-box" role="status">
            Loading attendance records...
          </div>
        ) : filteredRecords.length === 0 ? (
          <div className="state-box">
            {filterDate
              ? `No attendance records found for ${filterDate}.`
              : "No attendance records have been saved yet."}
          </div>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Roll Number</th>
                  <th>Student Name</th>
                  <th>Class / Department</th>
                  <th>Status</th>
                  <th>Last Updated</th>
                </tr>
              </thead>
              <tbody>
                {filteredRecords.map((record) => (
                  <tr key={record._id}>
                    <td className="cell-nowrap">{record.date}</td>
                    <td>
                      <span className="roll-badge">
                        {record.student?.rollNumber || "N/A"}
                      </span>
                    </td>
                    <td className="cell-strong">
                      {record.student?.name || "Unknown Student"}
                    </td>
                    <td>{record.student?.department || "—"}</td>
                    <td>
                      <span
                        className={`status-badge ${
                          record.status === "Present"
                            ? "status-present"
                            : "status-absent"
                        }`}
                      >
                        {record.status}
                      </span>
                    </td>
                    <td className="cell-muted cell-nowrap">
                      {formatTimestamp(record.updatedAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
