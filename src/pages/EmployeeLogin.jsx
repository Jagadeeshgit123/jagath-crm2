import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FaUserAlt, FaLock } from 'react-icons/fa';
import AOS from 'aos';
import 'aos/dist/aos.css';
import { useNavigate, Link } from 'react-router-dom';
import './EmployeeLogin.css';

export default function EmployeeLogin({ setEmployee }) {
  const [employeeId, setEmployeeId] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [showChange, setShowChange] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    AOS.init({ duration: 800 });
  }, []);

  // Employee Login
  const handleLogin = async () => {
    if (!employeeId || !password) {
      setError("Please enter Employee ID and password");
      return;
    }

    try {
      const res = await axios.post('http://localhost:5000/api/employee/login', {
        employee_id: employeeId,
        password,
      });

      setEmployee(res.data);
      localStorage.setItem('employee', JSON.stringify(res.data));
      localStorage.setItem('employeeId', res.data.employee_id);
      navigate('/employee/dashboard');
    } catch (err) {
      setError('Invalid Employee ID or Password!');
    }
  };

  // Employee Password Reset
  const handleResetPassword = async () => {
    if (!employeeId || !newPassword || !confirmPassword) {
      setError("Please fill all fields");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("New password and confirm password do not match");
      return;
    }

    try {
      const res = await axios.put('http://localhost:5000/api/employee/reset-password', {
        employee_id: employeeId,
        newPassword,
      });

      setSuccessMsg(res.data.message || 'Password updated successfully!');
      setError('');
      setShowChange(false);
      setPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setError('Failed to reset password! Please try again.');
    }
  };

  return (
    <div className="employee-login-container">
      {/* Top Navigation Back Button */}
      <div className="employee-login-nav" data-aos="fade-down">
        <Link to="/" className="back-button">
          ⬅ Back to Home
        </Link>
      </div>

      {/* Main Card */}
      <div className="login-content">
        <div className="login-card" data-aos="zoom-in">
          {/* Header */}
          <div className="login-header">
            <img src="/src/images/logo.png" alt="Logo" className="login-logo" />
            <h1 className="login-title">Tagsol Nova Llp</h1>
            <p className="login-subtitle">CRM Employee Login</p>
          </div>

          {/* Welcome Section */}
          <div className="user-welcome">
            <FaUserAlt className="user-icon" />
            <h2 className="welcome-text">Welcome, Employee</h2>
            <p className="welcome-subtext">
              {showChange ? 'Change your password' : 'Sign in to your dashboard'}
            </p>
          </div>

          {/* Messages */}
          {error && (
            <div className="alert alert-error">
              {error}
            </div>
          )}
          {successMsg && (
            <div className="alert alert-success">
              {successMsg}
            </div>
          )}

          {/* Input Fields */}
          <div className="space-y-4">
            {/* Employee ID */}
            <div className="input-group">
              <FaUserAlt className="input-icon" />
              <input
                type="text"
                placeholder="Employee ID"
                value={employeeId}
                onChange={(e) => setEmployeeId(e.target.value)}
                className="input-field"
              />
            </div>

            {/* Password */}
            {!showChange && (
              <div className="input-group">
                <FaLock className="input-icon" />
                <input
                  type="password"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input-field"
                />
              </div>
            )}

            {/* Change Password Fields */}
            {showChange && (
              <>
                <input
                  type="password"
                  placeholder="New Password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="input-field"
                  style={{ paddingLeft: '1rem' }}
                />
                <input
                  type="password"
                  placeholder="Confirm New Password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="input-field"
                  style={{ paddingLeft: '1rem' }}
                />
                <button
                  onClick={handleResetPassword}
                  className="btn btn-primary mt-2"
                >
                  Update Password
                </button>
                <p
                  className="link-text"
                  onClick={() => {
                    setShowChange(false);
                    setError('');
                    setSuccessMsg('');
                    setPassword('');
                    setNewPassword('');
                    setConfirmPassword('');
                  }}
                >
                  ← Back to Login
                </p>
              </>
            )}
          </div>

          {/* Login Button */}
          {!showChange && (
            <>
              <button
                onClick={handleLogin}
                className="btn btn-primary mt-6"
              >
                Sign In
              </button>
              <p
                className="link-text"
                onClick={() => setShowChange(true)}
              >
                Forgot / Change Password?
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
