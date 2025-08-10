import React, { useEffect, useState } from "react";
import "./EmployeeTasks.css";

export default function EmployeeTasks({ employeeId }) {
  const [tasks, setTasks] = useState([]);

  useEffect(() => {
    if (!employeeId) return;

    const loadTasks = async () => {
      try {
        const res = await fetch(
          `http://localhost:5000/api/employee/${encodeURIComponent(employeeId)}/tasks`
        );
        const data = await res.json();
        setTasks(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Failed to fetch tasks", err);
      }
    };

    loadTasks();
  }, [employeeId]);

  const getStatusClass = (status) => {
    if (status === "Completed") return "status-completed";
    if (status === "In Progress") return "status-in-progress";
    return "status-pending";
  };

  return (
    <div className="tasks-container">
      <h3 className="tasks-title">
        📋 My Tasks
      </h3>

      {tasks.length === 0 ? (
        <p className="no-tasks">No tasks assigned yet.</p>
      ) : (
        <div className="tasks-list">
          {tasks.map((t) => (
            <div key={t.id} className="task-item">
              <div className="task-header">
                <span className="task-name">
                  {t.task_title}
                </span>
                <span className={`task-status ${getStatusClass(t.status)}`}>
                  {t.status}
                </span>
              </div>

              <p className="task-description">
                {t.task_description}
              </p>

              <div className="task-meta">
                <span>📅 {t.task_date || "—"}</span>
                <span>⏰ {t.task_time || "—"}</span>
              </div>

              <div className="task-assigned">
                Assigned by: {t.assigned_by || "—"}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
