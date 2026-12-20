import React, { useCallback, useEffect, useState } from "react";
import {
  createStudent,
  deleteStudent,
  fetchAttendanceRecords,
  fetchAttendanceSummary,
  fetchHealth,
  fetchStudents,
  saveAttendance,
  updateStudent
} from "./api/api";
import { getTodayDate } from "./utils/dateUtils";
import DashboardOverview from "./components/DashboardOverview";
import AttendanceMarker from "./components/AttendanceMarker";
import StudentManager from "./components/StudentManager";
import AttendanceRecords from "./components/AttendanceRecords";

const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", shortLabel: "Dashboard" },
  { id: "attendance", label: "Mark Attendance", shortLabel: "Attendance" },
  { id: "students", label: "Students", shortLabel: "Students" },
  { id: "records", label: "Attendance Records", shortLabel: "Records" }
];

export default function App() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [selectedDate, setSelectedDate] = useState(getTodayDate);
  const [recordsFilterDate, setRecordsFilterDate] = useState(getTodayDate);

  const [students, setStudents] = useState([]);
  const [summary, setSummary] = useState(null);
  const [dateRecords, setDateRecords] = useState([]);
  const [filteredRecords, setFilteredRecords] = useState([]);

  const [loadingStudents, setLoadingStudents] = useState(true);
  const [loadingSummary, setLoadingSummary] = useState(true);
  const [loadingRecords, setLoadingRecords] = useState(true);

  const [studentsError, setStudentsError] = useState("");
  const [summaryError, setSummaryError] = useState("");
  const [recordsError, setRecordsError] = useState("");
  const [dbStatus, setDbStatus] = useState("checking");

  const loadHealth = useCallback(async () => {
    try {
      const data = await fetchHealth();
      setDbStatus(data?.database === "connected" ? "connected" : "disconnected");
    } catch {
      setDbStatus("offline");
    }
  }, []);

  const loadStudents = useCallback(async () => {
    setLoadingStudents(true);
    setStudentsError("");
    try {
      const data = await fetchStudents();
      setStudents(data.students || []);
    } catch (err) {
      setStudentsError(err.message || "Failed to load students.");
    } finally {
      setLoadingStudents(false);
    }
  }, []);

  const loadSelectedDateData = useCallback(async (date) => {
    if (!date) return;
    setLoadingSummary(true);
    setSummaryError("");
    try {
      const [summaryData, attendanceData] = await Promise.all([
        fetchAttendanceSummary(date),
        fetchAttendanceRecords(date)
      ]);
      setSummary(summaryData);
      setDateRecords(attendanceData.records || []);
    } catch (err) {
      setSummaryError(err.message || "Failed to load attendance summary.");
    } finally {
      setLoadingSummary(false);
    }
  }, []);

  const loadRecordsTab = useCallback(async (dateFilter) => {
    setLoadingRecords(true);
    setRecordsError("");
    try {
      const data = await fetchAttendanceRecords(dateFilter);
      setFilteredRecords(data.records || []);
    } catch (err) {
      setRecordsError(err.message || "Failed to load attendance records.");
    } finally {
      setLoadingRecords(false);
    }
  }, []);

  useEffect(() => {
    loadHealth();
    loadStudents();
  }, [loadHealth, loadStudents]);

  useEffect(() => {
    loadSelectedDateData(selectedDate);
  }, [selectedDate, loadSelectedDateData]);

  useEffect(() => {
    loadRecordsTab(recordsFilterDate);
  }, [recordsFilterDate, loadRecordsTab]);

  const handleSelectedDateChange = (newDate) => {
    if (!newDate) return;
    setSelectedDate(newDate);
  };

  const handleCreateStudent = async (payload) => {
    await createStudent(payload);
    await Promise.all([
      loadStudents(),
      loadSelectedDateData(selectedDate)
    ]);
  };

  const handleUpdateStudent = async (id, payload) => {
    await updateStudent(id, payload);
    await Promise.all([
      loadStudents(),
      loadSelectedDateData(selectedDate),
      loadRecordsTab(recordsFilterDate)
    ]);
  };

  const handleDeleteStudent = async (id) => {
    await deleteStudent(id);
    await Promise.all([
      loadStudents(),
      loadSelectedDateData(selectedDate),
      loadRecordsTab(recordsFilterDate)
    ]);
  };

  const handleSaveAttendance = async (date, records) => {
    const result = await saveAttendance(date, records);
    await Promise.all([
      loadSelectedDateData(selectedDate),
      loadRecordsTab(recordsFilterDate)
    ]);
    return result;
  };

  return (
    <div className="app-shell">
      <aside className="sidebar" aria-label="Primary navigation">
        <div className="brand">
          <div className="brand-mark" aria-hidden="true">
            SA
          </div>
          <div>
            <h1 className="brand-title">AttendEase</h1>
            <p className="brand-subtitle">Student Attendance</p>
          </div>
        </div>

        <nav className="nav-list">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`nav-item ${activeTab === item.id ? "nav-item-active" : ""}`}
              onClick={() => setActiveTab(item.id)}
              aria-current={activeTab === item.id ? "page" : undefined}
            >
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="status-indicator">
            <span
              className={`status-dot ${
                dbStatus === "connected"
                  ? "dot-online"
                  : dbStatus === "checking"
                    ? "dot-checking"
                    : "dot-offline"
              }`}
              aria-hidden="true"
            />
            <span className="status-text">
              {dbStatus === "connected"
                ? "MongoDB Connected"
                : dbStatus === "checking"
                  ? "Checking API..."
                  : "Backend Unreachable"}
            </span>
          </div>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <span className="topbar-eyebrow">Academic Portal</span>
            <p className="topbar-heading">Student Attendance Management System</p>
          </div>
          <div className="topbar-right">
            <span className="topbar-stat">
              Registered: <strong>{students.length}</strong>
            </span>
            <span className="topbar-stat">
              Date: <strong>{selectedDate}</strong>
            </span>
          </div>
        </header>

        <nav className="mobile-nav" aria-label="Mobile navigation">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`mobile-nav-btn ${
                activeTab === item.id ? "mobile-nav-btn-active" : ""
              }`}
              onClick={() => setActiveTab(item.id)}
              aria-current={activeTab === item.id ? "page" : undefined}
            >
              {item.shortLabel}
            </button>
          ))}
        </nav>

        <main className="main-content">
          {activeTab === "dashboard" && (
            <DashboardOverview
              selectedDate={selectedDate}
              onDateChange={handleSelectedDateChange}
              summary={summary}
              loading={loadingSummary || loadingStudents}
              error={summaryError || studentsError}
              students={students}
              dateRecords={dateRecords}
              onNavigate={setActiveTab}
            />
          )}

          {activeTab === "attendance" && (
            <AttendanceMarker
              selectedDate={selectedDate}
              onDateChange={handleSelectedDateChange}
              students={students}
              dateRecords={dateRecords}
              loading={loadingStudents || loadingSummary}
              error={studentsError || summaryError}
              onSaveAttendance={handleSaveAttendance}
            />
          )}

          {activeTab === "students" && (
            <StudentManager
              students={students}
              loading={loadingStudents}
              error={studentsError}
              onCreateStudent={handleCreateStudent}
              onUpdateStudent={handleUpdateStudent}
              onDeleteStudent={handleDeleteStudent}
            />
          )}

          {activeTab === "records" && (
            <AttendanceRecords
              filterDate={recordsFilterDate}
              onFilterDateChange={setRecordsFilterDate}
              records={filteredRecords}
              loading={loadingRecords}
              error={recordsError}
              onRefresh={() => loadRecordsTab(recordsFilterDate)}
            />
          )}
        </main>
      </div>
    </div>
  );
}
