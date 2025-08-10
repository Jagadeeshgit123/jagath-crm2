import React, { useState } from 'react';
import {
  FaIdBadge, FaEnvelope, FaPhone, FaCalendarAlt, FaMapMarkerAlt,
  FaAddressCard, FaGraduationCap, FaTools, FaRupeeSign, FaUserTie
} from 'react-icons/fa';
import './AdminEmployeeDashboard.css';

function AdminEmployeeDashboard({ employee }) {
  const [showStatus, setShowStatus] = useState(false);
  const [taskStatus, setTaskStatus] = useState(''); 

  return (
    <div className="admin-employee-dashboard">
      {/* Top Header */}
      <div className="admin-header">
        <div className="admin-header-content">
          <h2 className="admin-title">Welcome, {employee.name}</h2>
          <p className="admin-subtitle">
            <FaUserTie className="icon-emerald" /> {employee.designation}
          </p>
        </div>
        <img
          src={`http://localhost:5000${employee.photo_url}`}
          alt="Employee"
          className="admin-avatar"
        />
      </div>

      {/* Main Grid */}
      <div className="dashboard-grid">
        {/* Details Card */}
        <div className="details-card">
          <h3 className="details-title">Employee Details</h3>

          <div className="detail-item">
            <FaIdBadge className="detail-icon icon-emerald" />
            <span><strong>Employee ID:</strong> {employee.employee_id}</span>
          </div>

          <div className="detail-item">
            <FaEnvelope className="detail-icon icon-teal" />
            <span><strong>Email:</strong> {employee.email}</span>
          </div>

          <div className="detail-item">
            <FaPhone className="detail-icon icon-blue" />
            <span><strong>Phone:</strong> {employee.phone_no}</span>
          </div>

          <div className="detail-item">
            <FaCalendarAlt className="detail-icon icon-yellow" />
            <span><strong>Joining Date:</strong> {employee.joining_date}</span>
          </div>

          <div className="detail-item">
            <FaMapMarkerAlt className="detail-icon icon-pink" />
            <span><strong>Location:</strong> {employee.location}</span>
          </div>

          <div className="detail-item">
            <FaAddressCard className="detail-icon icon-indigo" />
            <span><strong>Address:</strong> {employee.address}, {employee.pincode}</span>
          </div>

          <div className="detail-item">
            <FaGraduationCap className="detail-icon icon-green" />
            <span><strong>Degree:</strong> {employee.degree}</span>
          </div>

          <div className="detail-item">
            <FaTools className="detail-icon icon-orange" />
            <span><strong>Skills:</strong> {employee.technical_skills}</span>
          </div>

          <div className="detail-item">
            <FaRupeeSign className="detail-icon icon-red" />
            <span><strong>Salary:</strong> ₹{employee.salary}</span>
          </div>
        </div>

        {/* Profile Photo Card */}
        <div className="profile-photo-card">
          <img
            src={`http://localhost:5000${employee.photo_url}`}
            alt="Employee"
            className="profile-photo"
          />
          <p className="profile-photo-label">Profile Photo</p>
        </div>
      </div>
    </div>
  );
}

export default AdminEmployeeDashboard;
