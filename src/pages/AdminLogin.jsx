import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import { FaUserShield, FaLock } from 'react-icons/fa';
import AOS from 'aos';
import 'aos/dist/aos.css';
import './AdminLogin.css';

export default function AdminLogin({ setAdmin }) {
  const [adminId, setAdminId] = useState('');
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

  const handleLogin = async () => {
    if (!adminId || !password) {
      setError("Please enter both ID and password");
      return;
    }

    try {
      const res = await axios.post('http://localhost:5000/api/login', {
        userId: adminId,
        password,
        userType: 'admin',
      });

      setAdmin(res.data);
      setError('');
      navigate('/admin');
    } catch (err) {
      setError('Invalid admin ID or password');
    }
  };

  const handleChangePassword = async () => {
    if (!adminId || !newPassword || !confirmPassword) {
      setError("Please fill all fields");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("New password and confirm password do not match");
      return;
    }

    try {
      await axios.post('http://localhost:5000/api/change-password', {
        userId: adminId,
        newPassword
      });

      setSuccessMsg('Password updated successfully!');
      setError('');
      setShowChange(false);
      setAdminId('');
      setPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setError("Failed to update password. Please try again.");
    }
  };

  return (
    <div className="admin-login-container">
      {/* Top Navigation */}
      <div className="admin-login-nav">
        <Link to="/" className="back-button">
          ⬅ Back to Home
        </Link>
      </div>

      <div className="login-content">
        <div className="login-card" data-aos="zoom-in">
          {/* Header */}
          <div className="login-header">
            <img src="/src/images/logo.png" alt="Logo" className="login-logo" />
            <h1 className="login-title">Tagsol Nova LLP</h1>
            <p className="login-subtitle">CRM Admin Login</p>
          </div>

          {/* Error / Success */}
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

          {/* Login & Change Password */}
          <div className="space-y-4">
            {!showChange ? (
              <>
                {/* Admin ID */}
                <div className="input-group">
                  <FaUserShield className="input-icon" />
                  <input
                    type="text"
                    placeholder="Admin ID"
                    value={adminId}
                    onChange={(e) => setAdminId(e.target.value)}
                    className="input-field"
                  />
                </div>

                {/* Password */}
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

                <button
                  onClick={handleLogin}
                  className="btn btn-primary mt-6"
                >
                  Sign In
                </button>
                <p
                  className="link-text mt-4"
                  onClick={() => setShowChange(true)}
                >
                  Forgot / Change Password?
                </p>
              </>
            ) : (
              <>
                <div className="input-group">
                  <input
                    type="password"
                    placeholder="New Password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="input-field"
                    style={{ paddingLeft: '1rem' }}
                  />
                </div>
                <div className="input-group">
                  <input
                    type="password"
                    placeholder="Confirm New Password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="input-field"
                    style={{ paddingLeft: '1rem' }}
                  />
                </div>
                <button
                  onClick={handleChangePassword}
                  className="btn btn-primary mt-2"
                >
                  Update Password
                </button>
                <p
                  className="link-text mt-3"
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
        </div>
      </div>
    </div>
  );
}
