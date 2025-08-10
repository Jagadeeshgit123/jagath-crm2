import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  FaIdBadge,
  FaEnvelope,
  FaPhone,
  FaCalendarAlt,
  FaMapMarkerAlt,
  FaAddressCard,
  FaGraduationCap,
  FaTools,
  FaRupeeSign,
  FaUserTie,
  FaTasks
} from "react-icons/fa";
import EmployeeTasks from "./EmployeeTasks";
import "./EmployeeDashboard.css";

export default function EmployeeDashboard({ employee }) {
  const [showStatus, setShowStatus] = useState(false);
  const [taskStatus, setTaskStatus] = useState(employee.task_status || "");
  const [message, setMessage] = useState("");
  const [employeeId, setEmployeeId] = useState(employee?.employee_id || "");

  // Ensure employeeId is always set
  useEffect(() => {
    if (!employeeId) {
      const storedId = localStorage.getItem("employeeId");
      if (storedId) setEmployeeId(storedId);
    }
  }, [employeeId]);

  const handleTaskStatusUpdate = async () => {
    if (!taskStatus) {
      setMessage("⚠️ Please select a status first.");
      return;
    }

    try {
      await axios.put("http://localhost:5000/api/employee/update-task-status", {
        employee_id: employeeId,
        task_status: taskStatus
      });
      setMessage("✅ Task status updated successfully!");
    } catch (err) {
      console.error(err);
      setMessage("❌ Failed to update task status.");
    }
  };

  return (
    <div className="employee-dashboard">
      {/* Header */}
      <div className="employee-header">
        <div className="employee-header-content">
          <h2 className="employee-title">
            Welcome, {employee.name}
          </h2>
          <p className="employee-subtitle">
            <FaUserTie className="detail-icon" /> {employee.designation}
          </p>
        </div>
        <img
          src={`http://localhost:5000${employee.photo_url}`}
          alt="Employee"
          className="employee-avatar"
        />
      </div>

      {/* Details Grid */}
      <div className="details-grid">
        {/* Left: Employee Info */}
        <div className="employee-card">
          <h3 className="card-title">
            Employee Details
          </h3>
          <div className="space-y-3">
            {[
              { icon: <FaIdBadge />, label: "Employee ID", value: employee.employee_id },
              { icon: <FaEnvelope />, label: "Email", value: employee.email },
              { icon: <FaPhone />, label: "Phone", value: employee.phone_no },
              { icon: <FaCalendarAlt />, label: "Joining Date", value: employee.joining_date },
              { icon: <FaMapMarkerAlt />, label: "Location", value: employee.location },
              { icon: <FaAddressCard />, label: "Address", value: `${employee.address}, ${employee.pincode}` },
              { icon: <FaGraduationCap />, label: "Degree", value: employee.degree },
              { icon: <FaTools />, label: "Skills", value: employee.technical_skills },
              { icon: <FaRupeeSign />, label: "Salary", value: `₹${employee.salary}` }
            ].map((item, i) => (
              <div key={i} className="detail-item">
                <span className="detail-icon">{item.icon}</span>
                <span>
                  <strong>{item.label}:</strong> {item.value}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Profile Photo */}
        <div className="profile-photo-card">
          <img
            src={`http://localhost:5000${employee.photo_url}`}
            alt="Employee"
            className="profile-photo"
          />
          <p className="profile-photo-label">Profile Photo</p>
        </div>
      </div>

      {/* Task List */}
      {employeeId && (
        <div className="tasks-section">
          <EmployeeTasks employeeId={employeeId} />
        </div>
      )}

      {/* Task Status Update */}
      <div className="task-status">
        <button
          onClick={() => setShowStatus(!showStatus)}
          className="toggle-button"
        >
          <FaTasks /> {showStatus ? "Hide Status Update" : "Update Task Status"}
        </button>

        {showStatus && (
          <div className="status-form">
            <label className="form-label">
              Select Task Status:
            </label>
            <select
              value={taskStatus}
              onChange={(e) => setTaskStatus(e.target.value)}
              className="status-select"
            >
              <option value="">-- Select Status --</option>
              <option value="Not Started">Not Started</option>
              <option value="Working Progress">Working Progress</option>
              <option value="Completed">Completed</option>
            </select>

            <button
              onClick={handleTaskStatusUpdate}
              className="save-button"
            >
              Save Task Status
            </button>

            {message && (
              <p className="message">{message}</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
