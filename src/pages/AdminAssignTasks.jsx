import React, { useEffect, useState } from 'react';
import AOS from 'aos';
import 'aos/dist/aos.css';
import { FaTasks, FaUserPlus, FaTimes } from 'react-icons/fa';
import './AdminAssignTasks.css';

export default function AdminAssignTasks({ admin }) {
  const [showAssignFlow, setShowAssignFlow] = useState(false);
  const [employees, setEmployees] = useState([]);
  const [loadingEmployees, setLoadingEmployees] = useState(false);
  const [selectedDepartment, setSelectedDepartment] = useState('');
  const [selectedEmp, setSelectedEmp] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    task_title: '',
    task_description: '',
    task_date: '',
    deadline_date: '',
    task_time: '',
  });

  // Time picker states
  const [hour, setHour] = useState('12');
  const [minute, setMinute] = useState('00');
  const [ampm, setAmpm] = useState('AM');

  useEffect(() => {
    AOS.init({ duration: 600 });
  }, []);

  const loadEmployees = async () => {
    try {
      setLoadingEmployees(true);
      const res = await fetch('http://localhost:5000/api/employees');
      const data = await res.json();
      setEmployees(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to load employees:', err);
      setEmployees([]);
    } finally {
      setLoadingEmployees(false);
    }
  };

  const handleOpenAssign = async () => {
    setShowAssignFlow(true);
    await loadEmployees();
  };

  const openFormFor = (emp) => {
    setSelectedEmp(emp);
    setForm({
      task_title: '',
      task_description: '',
      task_date: '',
      deadline_date: '',
      task_time: '',
    });
  };

  const closeForm = () => {
    setSelectedEmp(null);
    setForm({
      task_title: '',
      task_description: '',
      task_date: '',
      deadline_date: '',
      task_time: '',
    });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  // Initialize time picker state when form.task_time changes
  useEffect(() => {
    if (form.task_time) {
      let [h, m] = form.task_time.split(':');
      h = parseInt(h, 10);
      const isPM = h >= 12;
      const hour12 = h % 12 === 0 ? 12 : h % 12;
      setHour(hour12.toString());
      setMinute(m);
      setAmpm(isPM ? 'PM' : 'AM');
    } else {
      setHour('12');
      setMinute('00');
      setAmpm('AM');
    }
  }, [form.task_time]);

  // Update form.task_time in 24h format whenever hour, minute or ampm changes
  useEffect(() => {
    if (hour && minute && ampm) {
      let h24 = parseInt(hour, 10);
      if (ampm === 'PM' && h24 !== 12) h24 += 12;
      if (ampm === 'AM' && h24 === 12) h24 = 0;
      const hStr = h24.toString().padStart(2, '0');
      const timeStr = `${hStr}:${minute}`;
      setForm((prev) => ({ ...prev, task_time: timeStr }));
    }
  }, [hour, minute, ampm]);

  const submitTask = async () => {
    if (!selectedEmp) return alert('No employee selected');
    if (!form.task_title) return alert('Task title required');
    if (!form.task_date) return alert('Task given date required');
    if (!form.deadline_date) return alert('Deadline date required');
    if (!form.task_time) return alert('Task time required');

    const payload = {
      employee_id: selectedEmp.employee_id,
      employee_name: selectedEmp.name,
      task_title: form.task_title,
      task_description: form.task_description,
      task_date: form.task_date,
      deadline_date: form.deadline_date,
      task_time: form.task_time,
      assigned_by: admin?.name || 'Admin',
    };

    try {
      setSubmitting(true);
      const res = await fetch('http://localhost:5000/api/tasks/assign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      
      const data = await res.json();
      if (data.success) {
        alert('✅ Task assigned successfully');
        setEmployees((prevEmployees) =>
          prevEmployees.map((emp) =>
            emp.employee_id === selectedEmp.employee_id
              ? { ...emp, task_status: 'Assigned' }
              : emp
          )
        );
        closeForm();
      } else {
        alert('❌ ' + (data.error || 'Failed to assign task'));
      }
    } catch (err) {
      console.error('Error assigning task:', err);
      alert('❌ Error assigning task');
    } finally {
      setSubmitting(false);
    }
  };

  // Filter employees based on selected department
  const filteredEmployees = selectedDepartment
    ? employees.filter(
        (emp) => emp.department.toLowerCase() === selectedDepartment.toLowerCase()
      )
    : employees;

  // Helper to format today's date as yyyy-mm-dd
  function formatDateToYYYYMMDD(date) {
    return date.toISOString().split('T')[0];
  }
  const todayStr = formatDateToYYYYMMDD(new Date());

  // Generate time options
  const hourOptions = [];
  for (let i = 1; i <= 12; i++) hourOptions.push(i.toString());
  
  const minuteOptions = [];
  for (let i = 0; i < 60; i += 5) {
    minuteOptions.push(i.toString().padStart(2, '0'));
  }

  return (
    <div className="assign-tasks-container" data-aos="fade-up">
      <div className="assign-tasks-header">
        <h2 className="assign-tasks-title">
          <FaTasks /> Assign Task
        </h2>

        {!showAssignFlow ? (
          <button
            onClick={handleOpenAssign}
            className="assign-button"
          >
            <FaUserPlus /> Assign Task
          </button>
        ) : (
          <div className="department-filters">
            {['Development Team', 'Marketing Team', 'intern Team'].map((dept) => (
              <button
                key={dept}
                onClick={() => setSelectedDepartment(dept)}
                className={`department-filter ${selectedDepartment === dept ? 'active' : 'inactive'}`}
              >
                {dept}
              </button>
            ))}
            {selectedDepartment && (
              <button
                onClick={() => setSelectedDepartment('')}
                className="clear-filter"
                title="Clear Filter"
              >
                Clear Filter
              </button>
            )}
          </div>
        )}
      </div>

      {showAssignFlow && (
        <>
          {/* Employee Table */}
          <div className="table-container">
            <table className="employees-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Department</th>
                  <th>Status</th>
                  <th className="text-center">Action</th>
                </tr>
              </thead>
              <tbody>
                {loadingEmployees ? (
                  <tr>
                    <td colSpan="5" className="loading-state">
                      Loading employees...
                    </td>
                  </tr>
                ) : filteredEmployees.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="empty-state">
                      No employees found
                    </td>
                  </tr>
                ) : (
                  filteredEmployees.map((emp) => {
                    const isAssigned = emp.task_status && emp.task_status !== 'Not Started';
                    return (
                      <tr key={emp.employee_id}>
                        <td>{emp.employee_id}</td>
                        <td>{emp.name}</td>
                        <td>{emp.department}</td>
                        <td>
                          <span className={`status-badge ${isAssigned ? 'status-assigned' : 'status-pending'}`}>
                            {emp.task_status || 'No Task'}
                          </span>
                        </td>
                        <td className="text-center">
                          <button
                            onClick={() => openFormFor(emp)}
                            disabled={isAssigned}
                            className={`action-button ${isAssigned ? 'assigned' : 'assign'}`}
                          >
                            {isAssigned ? 'Assigned' : 'Assign'}
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Task Form */}
          {selectedEmp && (
            <div className="task-form animate-fade-in">
              <div className="task-form-header">
                <h3 className="task-form-title">
                  Assigning to: {selectedEmp.name} (ID: {selectedEmp.employee_id})
                </h3>
                <button onClick={closeForm} className="close-button">
                  <FaTimes />
                </button>
              </div>

              <div className="form-grid">
                <input
                  name="task_title"
                  value={form.task_title}
                  onChange={handleChange}
                  placeholder="Task Title"
                  className="form-input"
                />
                <textarea
                  name="task_description"
                  value={form.task_description}
                  onChange={handleChange}
                  placeholder="Task Description"
                  className="form-textarea"
                />

                <label className="form-label">Task Given Date</label>
                <input
                  name="task_date"
                  type="date"
                  value={form.task_date}
                  min={todayStr}
                  onChange={handleChange}
                  className="form-input"
                />

                <label className="form-label">Deadline Date</label>
                <input
                  name="deadline_date"
                  type="date"
                  value={form.deadline_date}
                  min={todayStr}
                  onChange={handleChange}
                  className="form-input"
                />

                <label className="form-label">Time</label>
                <div className="time-selector">
                  <select
                    value={hour}
                    onChange={(e) => setHour(e.target.value)}
                    className="form-select"
                  >
                    {hourOptions.map((h) => (
                      <option key={h} value={h}>
                        {h}
                      </option>
                    ))}
                  </select>
                  <span>:</span>
                  <select
                    value={minute}
                    onChange={(e) => setMinute(e.target.value)}
                    className="form-select"
                  >
                    {minuteOptions.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                  <select
                    value={ampm}
                    onChange={(e) => setAmpm(e.target.value)}
                    className="form-select"
                  >
                    <option value="AM">AM</option>
                    <option value="PM">PM</option>
                  </select>
                </div>

                <div className="form-actions">
                  <button
                    onClick={submitTask}
                    disabled={submitting}
                    className="save-button"
                  >
                    {submitting ? 'Saving...' : 'Save Task'}
                  </button>
                  <button
                    onClick={closeForm}
                    className="cancel-button"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
