import React, { useEffect, useState } from 'react';
import AOS from 'aos';
import 'aos/dist/aos.css';
import {
  FaCode,
  FaBullhorn,
  FaUserGraduate,
  FaUsers,
  FaTasks,
} from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import AdminAssignTasks from './AdminAssignTasks';
import './AdminDashboard.css';

const getInitialMeetingDetails = () => ({
  title: '',
  date: '',
  hour: '',
  minute: '',
  ampm: '',
  duration: '',
  meetLink: ''
});

export default function AdminDashboard({ admin }) {
  const navigate = useNavigate();
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [selectedTeam, setSelectedTeam] = useState('');
  const [meetingDetails, setMeetingDetails] = useState(getInitialMeetingDetails());
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [employees, setEmployees] = useState([]);
  const [showTeamButtons, setShowTeamButtons] = useState(false);
  const [activeTeam, setActiveTeam] = useState('');

  useEffect(() => {
    AOS.init({ duration: 800 });
    fetchEmployees();
    const interval = setInterval(fetchEmployees, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchEmployees = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/admin/employees-tasks');
      const data = await res.json();
      setEmployees(data || []);
    } catch (err) {
      console.error('Failed to fetch employees:', err);
    }
  };

  const fetchDepartmentData = async (dept) => {
    try {
      const res = await fetch(`http://localhost:5000/api/employees/department/${encodeURIComponent(dept)}`);
      const data = await res.json();
      setEmployees(Array.isArray(data) ? data : []);
      setActiveTeam(dept);
    } catch (err) {
      console.error('Error fetching department employees:', err);
      setEmployees([]);
    }
  };

  const departmentCards = [
    { 
      name: "development team",
      label: "DEVELOPMENT TEAM", 
      icon: <FaCode size={32} className="department-icon" />, 
      bg: "/src/images/development.webp", 
      description: "Builds and maintains core applications." 
    },
    { 
      name: "marketing team",
      label: "MARKETING TEAM", 
      icon: <FaBullhorn size={32} className="department-icon" />, 
      bg: "/src/images/marketing.jpg", 
      description: "Manages brand, social media and outreach." 
    },
    {  
      name: "intern team",
      label: "INTERNS", 
      icon: <FaUserGraduate size={32} className="department-icon" />, 
      bg: "/src/images/internship.jpg", 
      description: "Fresh minds contributing & learning new skills." 
    },
  ];

  const handleDepartmentClick = (depName) => {
    navigate(`/department/${encodeURIComponent(depName)}`);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setMeetingDetails(prev => ({ ...prev, [name]: value }));
    setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const validateForm = () => {
    let newErrors = {};
    const { title, date, hour, minute, ampm, meetLink } = meetingDetails;

    if (!title) newErrors.title = "Title is required";
    if (!date) newErrors.date = "Select a date";
    if (!hour) newErrors.hour = "Hour required";
    if (!minute) newErrors.minute = "Minute required";
    if (!ampm) newErrors.ampm = "Select AM/PM";
    if (!meetLink) newErrors.meetLink = "Meeting link required";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const sendInvite = async () => {
    if (!selectedTeam) {
      alert('⚠ Please select a team first');
      return;
    }
    if (!validateForm()) return;

    try {
      const statusRes = await fetch('http://localhost:5000/api/whatsapp-status');
      const statusData = await statusRes.json();
      if (!statusData.ready) {
        alert('❌ WhatsApp is not ready. Please scan the QR code in the backend terminal.');
        return;
      }
    } catch (err) {
      alert('❌ Failed to check WhatsApp status.');
      return;
    }

    const { title, date, hour, minute, ampm, duration, meetLink } = meetingDetails;
    const formattedTime = `${hour}:${minute} ${ampm}`;

    try {
      setLoading(true);
      const res = await fetch('http://localhost:5000/api/send-meeting-invite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          team: selectedTeam,
          title,
          date,
          time: formattedTime,
          duration,
          meetLink
        }),
      });

      const data = await res.json();
      if (data.success) {
        alert(`✅ Meeting invitations sent to ${data.sent || data.details?.length || 0} employees!`);
        closeModal();
      } else {
        alert('❌ Error: ' + (data.error || 'Failed to send'));
      }
    } catch (err) {
      alert('❌ Error sending invite: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const closeModal = () => {
    setShowInviteModal(false);
    setSelectedTeam('');
    setMeetingDetails(getInitialMeetingDetails());
    setErrors({});
  };

  const handleBack = () => {
    setSelectedTeam('');
    setMeetingDetails(getInitialMeetingDetails());
    setErrors({});
  };

  return (
    <div className="admin-dashboard">
      {/* Admin Header */}
      <div className="admin-header" data-aos="fade-down">
        <div>
          <h1>Welcome, {admin?.name}</h1>
          <p>{admin?.role}</p>
        </div>
        <img 
          src={`http://localhost:5000${admin?.photo_url}`} 
          alt="Admin"
          className="admin-avatar" 
        />
      </div>

      {/* Department Cards */}
      <div className="department-grid" data-aos="zoom-in">
        {departmentCards.map(dep => (
          <div 
            key={dep.name} 
            onClick={() => handleDepartmentClick(dep.name)}
            className="department-card"
          >
            <img 
              src={dep.bg} 
              alt={dep.label}
              className="department-bg" 
            />
            <div className="department-overlay"></div>
            <div className="department-content">
              {dep.icon}
              <h3 className="department-title">{dep.label}</h3>
              <p className="department-description">{dep.description}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Customer Reached Out */}
      <div 
        onClick={() => navigate('/marketing')}
        className="customer-card"
        data-aos="fade-right"
      >
        <div className="customer-icon">
          <FaUsers size={30} />
        </div>
        <div className="customer-text">
          <h3>Customers Reached Out</h3>
          <p>View inquiries, assign demos, and track response status.</p>
        </div>
      </div>

      {/* Meeting Invite Button */}
      <button
        onClick={() => setShowInviteModal(true)}
        className="meeting-button"
      >
        <span className="meeting-button-text">📅 Meeting Invitation</span>
      </button>

      <AdminAssignTasks />

      {/* Meeting Invite Modal */}
      {showInviteModal && (
        <div className="modal-overlay">
          <div className="modal-container">
            <button
              onClick={() => setShowInviteModal(false)}
              className="modal-close"
              aria-label="Close Modal"
              title="Close"
            >
              &times;
            </button>

            <div className="modal-header">
              <h2>
                📅 {selectedTeam ? 'Meeting Details' : 'Select Department'}
              </h2>
            </div>

            <div className="modal-body">
              {!selectedTeam ? (
                <div className="modal-buttons">
                  <button 
                    onClick={() => setSelectedTeam('development')} 
                    className="modal-button development"
                  >
                    💻 Development Team
                  </button>
                  <button 
                    onClick={() => setSelectedTeam('marketing')} 
                    className="modal-button marketing"
                  >
                    📢 Marketing Team
                  </button>
                  <button 
                    onClick={() => setSelectedTeam('interns')} 
                    className="modal-button interns"
                  >
                    🎓 Interns Team
                  </button>
                </div>
              ) : (
                <>
                  <div className="form-group">
                    <input 
                      type="text" 
                      name="title" 
                      placeholder="Meeting Title"
                      value={meetingDetails.title} 
                      onChange={handleInputChange}
                      className={`form-input ${errors.title ? 'error' : ''}`} 
                    />
                    {errors.title && <p className="error-message">{errors.title}</p>}
                  </div>

                  <div className="form-group">
                    <input 
                      type="date" 
                      name="date"
                      min={new Date().toISOString().split('T')[0]}
                      value={meetingDetails.date} 
                      onChange={handleInputChange}
                      className={`form-input ${errors.date ? 'error' : ''}`} 
                    />
                    {errors.date && <p className="error-message">{errors.date}</p>}
                  </div>

                  <div className="time-selector">
                    <select 
                      name="hour" 
                      value={meetingDetails.hour} 
                      onChange={handleInputChange}
                      className={errors.hour ? 'error' : ''}
                    >
                      <option value="">Hour</option>
                      {Array.from({ length: 12 }, (_, i) => i + 1).map(h => (
                        <option key={h} value={h}>{h}</option>
                      ))}
                    </select>
                    <select 
                      name="minute" 
                      value={meetingDetails.minute} 
                      onChange={handleInputChange}
                      className={errors.minute ? 'error' : ''}
                    >
                      <option value="">Minute</option>
                      {['00', '15', '30', '45'].map(m => (
                        <option key={m} value={m}>{m}</option>
                      ))}
                    </select>
                    <select 
                      name="ampm" 
                      value={meetingDetails.ampm} 
                      onChange={handleInputChange}
                      className={errors.ampm ? 'error' : ''}
                    >
                      <option value="">AM/PM</option>
                      <option value="AM">AM</option>
                      <option value="PM">PM</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <input 
                      type="text" 
                      name="duration" 
                      placeholder="Duration (e.g. 1 hour)"
                      value={meetingDetails.duration} 
                      onChange={handleInputChange}
                      className="form-input" 
                    />
                  </div>

                  <div className="form-group">
                    <input 
                      type="text" 
                      name="meetLink" 
                      placeholder="Meeting Link"
                      value={meetingDetails.meetLink} 
                      onChange={handleInputChange}
                      className={`form-input ${errors.meetLink ? 'error' : ''}`} 
                    />
                    {errors.meetLink && <p className="error-message">{errors.meetLink}</p>}
                  </div>

                  <div className="form-actions">
                    <button 
                      onClick={handleBack}
                      className="form-button back"
                    >
                      ⬅ Back
                    </button>
                    <button 
                      onClick={sendInvite} 
                      disabled={loading}
                      className="form-button submit"
                    >
                      {loading ? 'Sending...' : 'Send Invite'}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
