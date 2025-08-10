import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import AOS from 'aos';
import 'aos/dist/aos.css';
import './DepartmentEmployees.css';
import AdminEmployeeDashboard from './AdminEmployeeDashboard';

export default function DepartmentEmployees() {
  const { name } = useParams();
  const navigate = useNavigate();
  const [employees, setEmployees] = useState([]);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    AOS.init({ duration: 800 });
  }, []);

  // Fetch employees by department
  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        setLoading(true);
        const response = await axios.get(`http://localhost:5000/api/employees/department/${name}`);
        setEmployees(response.data);
        setError(null);
      } catch (err) {
        console.error('Error fetching employees:', err);
        setError('Failed to load employees. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchEmployees();
  }, [name]);

  // If employee is selected, show AdminEmployeeDashboard
  if (selectedEmployee) {
    return (
      <div className="dashboard-container">
        <button
          onClick={() => setSelectedEmployee(null)}
          className="back-to-list-button"
        >
          ← Back to Employee List
        </button>
        <AdminEmployeeDashboard employee={selectedEmployee} />
      </div>
    );
  }

  return (
    <div className="department-container animate-fade-in">
      <div className="department-header">
        <h1 className="department-title">
          Employees in {name?.toUpperCase() || 'Department'}
        </h1>
        <button
          onClick={() => navigate(-1)}
          className="back-button"
        >
          ← Back
        </button>
      </div>

      <div className="employee-table-container">
        {loading ? (
          <div className="empty-state">Loading employees...</div>
        ) : error ? (
          <div className="empty-state">{error}</div>
        ) : (
          <table className="employee-table">
            <thead>
              <tr>
                <th>Photo</th>
                <th>Name</th>
                <th>Designation</th>
                <th>Email</th>
                <th>Phone</th>
              </tr>
            </thead>
            <tbody>
              {employees.length === 0 ? (
                <tr>
                  <td colSpan="5" className="empty-state">
                    No employees found in this department.
                  </td>
                </tr>
              ) : (
                employees.map((emp) => (
                  <tr
                    key={emp.employee_id}
                    onClick={() => setSelectedEmployee(emp)}
                  >
                    <td>
                      <img
                        src={`http://localhost:5000${emp.photo_url}`}
                        alt={emp.name}
                        className="employee-avatar"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = 'https://via.placeholder.com/40';
                        }}
                      />
                    </td>
                    <td>{emp.name}</td>
                    <td>{emp.designation || 'N/A'}</td>
                    <td>{emp.email || 'N/A'}</td>
                    <td>{emp.phone_no || 'N/A'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
