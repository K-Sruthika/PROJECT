const rawBaseUrl = import.meta.env.VITE_API_URL || "http://localhost:5000";
const API_BASE_URL = rawBaseUrl.replace(/\/+$/, "");

async function request(path, options = {}) {
  const url = `${API_BASE_URL}${path}`;
  const config = {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {})
    },
    ...options
  };

  let response;
  try {
    response = await fetch(url, config);
  } catch (err) {
    throw new Error(
      "Unable to connect to the server. Please make sure the backend is running."
    );
  }

  let data = null;
  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    data = await response.json();
  }

  if (!response.ok) {
    const message =
      (data && data.message) ||
      `Request failed with status ${response.status}.`;
    throw new Error(message);
  }

  return data;
}

export function fetchHealth() {
  return request("/api/health");
}

export function fetchStudents(search = "") {
  const query = search.trim()
    ? `?search=${encodeURIComponent(search.trim())}`
    : "";
  return request(`/api/students${query}`);
}

export function createStudent(studentData) {
  return request("/api/students", {
    method: "POST",
    body: JSON.stringify(studentData)
  });
}

export function updateStudent(id, studentData) {
  return request(`/api/students/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: JSON.stringify(studentData)
  });
}

export function deleteStudent(id) {
  return request(`/api/students/${encodeURIComponent(id)}`, {
    method: "DELETE"
  });
}

export function fetchAttendanceSummary(date) {
  const query = date ? `?date=${encodeURIComponent(date)}` : "";
  return request(`/api/attendance/summary${query}`);
}

export function fetchAttendanceRecords(date = "") {
  const query = date ? `?date=${encodeURIComponent(date)}` : "";
  return request(`/api/attendance${query}`);
}

export function saveAttendance(date, records) {
  return request("/api/attendance", {
    method: "POST",
    body: JSON.stringify({ date, records })
  });
}
