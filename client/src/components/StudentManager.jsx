import React, { useState } from "react";

const INITIAL_FORM = {
  name: "",
  rollNumber: "",
  department: "",
  email: ""
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function StudentManager({
  students,
  loading,
  error,
  onCreateStudent,
  onUpdateStudent,
  onDeleteStudent
}) {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [submitSuccess, setSubmitSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [editingId, setEditingId] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  const validateForm = (values) => {
    const errors = {};
    if (!values.name.trim()) {
      errors.name = "Student name is required.";
    } else if (values.name.trim().length < 2) {
      errors.name = "Name must be at least 2 characters.";
    }

    if (!values.rollNumber.trim()) {
      errors.rollNumber = "Roll number is required.";
    }

    if (!values.department.trim()) {
      errors.department = "Class or department is required.";
    }

    if (values.email.trim() && !EMAIL_REGEX.test(values.email.trim())) {
      errors.email = "Please enter a valid email address.";
    }

    return errors;
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: "" }));
    }
    setSubmitError("");
    setSubmitSuccess("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitError("");
    setSubmitSuccess("");

    const errors = validateForm(formData);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    const payload = {
      name: formData.name.trim(),
      rollNumber: formData.rollNumber.trim(),
      department: formData.department.trim(),
      email: formData.email.trim()
    };

    setSubmitting(true);
    try {
      if (editingId) {
        await onUpdateStudent(editingId, payload);
        setSubmitSuccess(`Updated student "${payload.name}" successfully.`);
        setEditingId(null);
      } else {
        await onCreateStudent(payload);
        setSubmitSuccess(`Added student "${payload.name}" successfully.`);
      }
      setFormData(INITIAL_FORM);
      setFieldErrors({});
    } catch (err) {
      setSubmitError(err.message || "Failed to save student.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleStartEdit = (student) => {
    setEditingId(student._id);
    setFormData({
      name: student.name || "",
      rollNumber: student.rollNumber || "",
      department: student.department || "",
      email: student.email || ""
    });
    setFieldErrors({});
    setSubmitError("");
    setSubmitSuccess("");
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setFormData(INITIAL_FORM);
    setFieldErrors({});
    setSubmitError("");
  };

  const handleDelete = async (student) => {
    const confirmed = window.confirm(
      `Delete ${student.name} (${student.rollNumber})? This will also remove their attendance history.`
    );
    if (!confirmed) return;

    setDeletingId(student._id);
    setSubmitError("");
    setSubmitSuccess("");
    try {
      await onDeleteStudent(student._id);
      if (editingId === student._id) {
        handleCancelEdit();
      }
      setSubmitSuccess(`Removed "${student.name}" from the student list.`);
    } catch (err) {
      setSubmitError(err.message || "Failed to delete student.");
    } finally {
      setDeletingId(null);
    }
  };

  const normalizedSearch = searchQuery.trim().toLowerCase();
  const filteredStudents = students.filter((student) => {
    if (!normalizedSearch) return true;
    return (
      student.name.toLowerCase().includes(normalizedSearch) ||
      student.rollNumber.toLowerCase().includes(normalizedSearch) ||
      student.department.toLowerCase().includes(normalizedSearch) ||
      (student.email && student.email.toLowerCase().includes(normalizedSearch))
    );
  });

  return (
    <section aria-labelledby="students-heading" className="page-section">
      <div className="section-header">
        <div>
          <h2 id="students-heading" className="section-title">
            Student Management
          </h2>
          <p className="section-subtitle">
            Register students with unique roll numbers and manage the class roster.
          </p>
        </div>
      </div>

      <div className="split-grid">
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">
                {editingId ? "Edit Student" : "Add New Student"}
              </h3>
              <p className="card-subtitle">
                Fields marked with * are required.
              </p>
            </div>
          </div>

          {submitError && (
            <div className="alert alert-error" role="alert">
              {submitError}
            </div>
          )}

          {submitSuccess && (
            <div className="alert alert-success" role="status">
              {submitSuccess}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="student-form">
            <div className="form-group">
              <label htmlFor="student-name" className="field-label">
                Full Name <span className="required-mark">*</span>
              </label>
              <input
                id="student-name"
                name="name"
                type="text"
                className={`input-control ${fieldErrors.name ? "input-error" : ""}`}
                placeholder="e.g., Aarav Sharma"
                value={formData.name}
                onChange={handleChange}
                aria-invalid={Boolean(fieldErrors.name)}
                aria-describedby={fieldErrors.name ? "name-error" : undefined}
                required
              />
              {fieldErrors.name && (
                <p id="name-error" className="field-error">
                  {fieldErrors.name}
                </p>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="student-roll" className="field-label">
                Roll Number <span className="required-mark">*</span>
              </label>
              <input
                id="student-roll"
                name="rollNumber"
                type="text"
                className={`input-control ${fieldErrors.rollNumber ? "input-error" : ""}`}
                placeholder="e.g., CS-2026-01"
                value={formData.rollNumber}
                onChange={handleChange}
                aria-invalid={Boolean(fieldErrors.rollNumber)}
                aria-describedby={fieldErrors.rollNumber ? "roll-error" : undefined}
                required
              />
              {fieldErrors.rollNumber && (
                <p id="roll-error" className="field-error">
                  {fieldErrors.rollNumber}
                </p>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="student-dept" className="field-label">
                Class / Department <span className="required-mark">*</span>
              </label>
              <input
                id="student-dept"
                name="department"
                type="text"
                className={`input-control ${fieldErrors.department ? "input-error" : ""}`}
                placeholder="e.g., Computer Science - A"
                value={formData.department}
                onChange={handleChange}
                aria-invalid={Boolean(fieldErrors.department)}
                aria-describedby={fieldErrors.department ? "dept-error" : undefined}
                required
              />
              {fieldErrors.department && (
                <p id="dept-error" className="field-error">
                  {fieldErrors.department}
                </p>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="student-email" className="field-label">
                Email Address <span className="optional-label">(Optional)</span>
              </label>
              <input
                id="student-email"
                name="email"
                type="email"
                className={`input-control ${fieldErrors.email ? "input-error" : ""}`}
                placeholder="e.g., aarav@college.edu"
                value={formData.email}
                onChange={handleChange}
                aria-invalid={Boolean(fieldErrors.email)}
                aria-describedby={fieldErrors.email ? "email-error" : undefined}
              />
              {fieldErrors.email && (
                <p id="email-error" className="field-error">
                  {fieldErrors.email}
                </p>
              )}
            </div>

            <div className="form-actions">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={submitting}
              >
                {submitting
                  ? editingId
                    ? "Updating..."
                    : "Adding Student..."
                  : editingId
                    ? "Save Changes"
                    : "Add Student"}
              </button>
              {editingId && (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleCancelEdit}
                  disabled={submitting}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">
                Registered Students ({filteredStudents.length})
              </h3>
              <p className="card-subtitle">
                All students currently stored in MongoDB
              </p>
            </div>
            <div className="search-box">
              <label htmlFor="student-search" className="sr-only">
                Search students
              </label>
              <input
                id="student-search"
                type="search"
                className="input-control"
                placeholder="Search name, roll no, class..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          {error && (
            <div className="alert alert-error" role="alert">
              {error}
            </div>
          )}

          {loading ? (
            <div className="state-box" role="status">
              Loading students...
            </div>
          ) : filteredStudents.length === 0 ? (
            <div className="state-box">
              {students.length === 0
                ? "No students registered yet. Add a student using the form."
                : "No students match your search."}
            </div>
          ) : (
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Roll No</th>
                    <th>Name</th>
                    <th>Class / Department</th>
                    <th>Email</th>
                    <th className="col-actions">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStudents.map((student) => (
                    <tr key={student._id}>
                      <td>
                        <span className="roll-badge">{student.rollNumber}</span>
                      </td>
                      <td className="cell-strong">{student.name}</td>
                      <td>{student.department}</td>
                      <td className="cell-muted">{student.email || "—"}</td>
                      <td className="col-actions">
                        <div className="row-actions">
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            onClick={() => handleStartEdit(student)}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="btn btn-danger-ghost btn-sm"
                            onClick={() => handleDelete(student)}
                            disabled={deletingId === student._id}
                          >
                            {deletingId === student._id ? "Deleting..." : "Delete"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
