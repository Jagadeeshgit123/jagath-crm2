import { useEffect, useState } from 'react';
import { FaTasks } from 'react-icons/fa';
import './EmployeeTaskTable.css';

export default function EmployeeTaskTable({ team }) {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/employee-tasks?team=${team}`)
      .then(res => {
        if (!res.ok) throw new Error('Failed to fetch');
        return res.json();
      })
      .then(data => {
        setEmployees(data || []);
        setLoading(false);
      })
      .catch(err => {
        console.error('Fetch error:', err);
        setEmployees([]);
        setLoading(false);
      });
  }, [team]);

  const getStatusClass = (status) => {
    if (status === 'Completed') return 'status-completed';
    if (status === 'Working Progress') return 'status-in-progress';
    return 'status-not-started';
  };

  return (
    <div className="task-table-container">
      <h2 className="task-table-header">
        <FaTasks /> {team} Task Status
      </h2>
      
      {loading ? (
        <p className="loading-text">Loading...</p>
      ) : (
        <div className="table-wrapper">
          <table className="task-table">
            <thead className="table-header">
              <tr>
                <th>Employee ID</th>
                <th>Name</th>
                <th>Designation</th>
                <th>Task Status</th>
              </tr>
            </thead>
            <tbody>
              {employees.length > 0 ? (
                employees.map(emp => (
                  <tr key={emp.employee_id} className="table-row">
                    <td className="table-cell">{emp.employee_id}</td>
                    <td className="table-cell">{emp.name}</td>
                    <td className="table-cell">{emp.designation}</td>
                    <td className={`table-cell ${getStatusClass(emp.task_status)}`}>
                      {emp.task_status || 'Not Started'}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="no-tasks">No tasks found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
