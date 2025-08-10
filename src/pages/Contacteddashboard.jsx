import React, { useEffect, useState } from 'react';
import axios from 'axios';
import {
  FaUser,
  FaMapMarkerAlt,
  FaPhoneAlt,
  FaEnvelope,
  FaRegStickyNote,
  FaSearch,
  FaFire,
  FaCloudSun,
  FaSnowflake,
  FaChevronLeft,
  FaChevronRight
} from 'react-icons/fa';
import './Contacteddashboard.css';

export default function Contacteddashboard() {
  const [customers, setCustomers] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [reportMode, setReportMode] = useState(false);
  const [reportType, setReportType] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;
  const [sentCustomers, setSentCustomers] = useState([]);

  // Fetch customers
  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/customers');
        const withDefaults = res.data.map((c) => ({
          ...c,
          contacted: c.contacted || 'No',
          demo_waiting: c.demo_waiting || 'No',
          final_status: c.final_status || '',
        }));
        setCustomers(withDefaults);
      } catch (err) {
        console.error('Error fetching customers:', err);
      }
    };

    fetchCustomers();
  }, []);

  // Handle updates
  const handleToggle = async (id, field, value) => {
    const updatedCustomers = customers.map((c) => {
      if (c.id === id) {
        let updated = { ...c, [field]: value };
        if (updated.contacted === 'Yes' && updated.demo_waiting === 'Yes') {
          updated.status = 'Completed';
        } else if (updated.contacted === 'Yes') {
          updated.status = 'Working Progress';
        } else {
          updated.status = '';
        }
        return updated;
      }
      return c;
    });

    setCustomers(updatedCustomers);
    const updatedCustomer = updatedCustomers.find((c) => c.id === id);

    try {
      await axios.put(`http://localhost:5000/api/customers/${id}`, {
        contacted: updatedCustomer.contacted,
        demo_waiting: updatedCustomer.demo_waiting,
        status: updatedCustomer.status,
        final_status: updatedCustomer.final_status || '',
      });
    } catch (err) {
      console.error('Error updating customer:', err);
      alert('Failed to update customer');
    }
  };

  // Send Alert
  const sendAlert = async (customer) => {
    try {
      const res = await axios.post('http://localhost:5000/api/send-alert', {
        name: customer.name,
        email: customer.email,
        contact_no: customer.contact_no,
      });
      if (res.data.success) {
        alert(`✅ WhatsApp: ${res.data.whatsapp} | Email: ${res.data.email}`);
        setSentCustomers((prev) => [...prev, customer.id]);
      } else {
        alert('❌ Failed to send alert');
      }
    } catch (err) {
      console.error('Error sending alert:', err);
      alert('❌ Failed to send alert');
    }
  };

  // Status Badge
  const getStatusBadge = (status) => {
    if (!status) return <span className="status-badge status-default">—</span>;
    if (status === 'Completed') return <span className="status-badge status-completed">{status}</span>;
    if (status === 'Working Progress') return <span className="status-badge status-working">{status}</span>;
    return <span className="status-badge status-default">{status}</span>;
  };

  // Get final status class
  const getFinalStatusClass = (value) => {
    switch (value) {
      case 'Accepted':
        return 'final-status final-status-accepted';
      case 'Modification':
        return 'final-status final-status-modification';
      case 'Not Interested':
        return 'final-status final-status-rejected';
      default:
        return 'final-status final-status-default';
    }
  };

  // Filtering + Search
  const filteredCustomers = customers
    .filter((c) => {
      if (reportMode) {
        if (!c.final_status) return false;
        if (reportType === 'hot') return c.final_status === 'Accepted';
        if (reportType === 'warm') return c.final_status === 'Modification';
        if (reportType === 'cold') return c.final_status === 'Not Interested';
        return true;
      }
      if (statusFilter === 'All') return true;
      return (c.status || '').toLowerCase() === statusFilter.toLowerCase();
    })
    .filter((c) =>
      [c.name, c.location, c.email, c.contact_no, c.message]
        .join(' ')
        .toLowerCase()
        .includes(searchTerm.toLowerCase())
    );

  // Pagination
  const totalPages = Math.ceil(filteredCustomers.length / itemsPerPage);
  const paginatedCustomers = filteredCustomers.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <div className="contacted-dashboard">
      <h1 className="dashboard-title">
        Marketing Team - Customers Contacts
      </h1>

      {/* Filters & Search */}
      <div className="filters-container">
        <select
          className="filter-select"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          disabled={reportMode}
        >
          <option>All</option>
          <option>Working Progress</option>
          <option>Completed</option>
        </select>

        <div className="search-container">
          <FaSearch className="search-icon" />
          <input
            type="text"
            placeholder="Search..."
            className="search-input"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
          />
        </div>

        <button
          onClick={() => {
            setReportMode(!reportMode);
            setReportType('');
          }}
          className="report-button"
        >
          {reportMode ? 'Back to Dashboard' : 'Reports'}
        </button>
      </div>

      {/* Report Type Buttons */}
      {reportMode && (
        <div className="report-types">
          <button
            onClick={() => setReportType('hot')}
            className={`report-type-button hot ${reportType === 'hot' ? 'active' : ''}`}
          >
            <FaFire /> Hot Leads
          </button>
          <button
            onClick={() => setReportType('warm')}
            className={`report-type-button warm ${reportType === 'warm' ? 'active' : ''}`}
          >
            <FaCloudSun /> Warm Leads
          </button>
          <button
            onClick={() => setReportType('cold')}
            className={`report-type-button cold ${reportType === 'cold' ? 'active' : ''}`}
          >
            <FaSnowflake /> Cold Leads
          </button>
        </div>
      )}

      {/* Table */}
      <div className="table-container">
        <table className="contacts-table">
          <thead>
            <tr>
              <th><FaUser className="icon" /> Name</th>
              <th><FaMapMarkerAlt className="icon" /> Location</th>
              <th><FaEnvelope className="icon" /> Email</th>
              <th><FaPhoneAlt className="icon" /> Phone</th>
              <th><FaRegStickyNote className="icon" /> Message</th>
              <th>Contacted</th>
              <th>Send Alert</th>
              <th>Demo Waiting</th>
              <th>Status</th>
              <th>Final Status</th>
            </tr>
          </thead>

          <tbody>
            {paginatedCustomers.length === 0 ? (
              <tr>
                <td colSpan="10" className="empty-state">
                  🚫 No customers found.
                </td>
              </tr>
            ) : (
              paginatedCustomers.map((c, index) => (
                <tr key={c.id} className={index % 2 === 0 ? 'even-row' : 'odd-row'}>
                  <td>{c.name}</td>
                  <td>{c.location}</td>
                  <td>{c.email}</td>
                  <td>{c.contact_no}</td>
                  <td>{c.message}</td>

                  {/* Contacted */}
                  <td>
                    <select
                      value={c.contacted}
                      onChange={(e) => handleToggle(c.id, 'contacted', e.target.value)}
                      className="filter-select"
                    >
                      <option>No</option>
                      <option>Yes</option>
                    </select>
                  </td>

                  {/* Send Alert */}
                  <td>
                    {c.contacted === 'Yes' && c.demo_waiting !== 'Yes' && c.status !== 'Completed' && (
                      sentCustomers.includes(c.id) ? (
                        <span className="sent-indicator">Sent ✅</span>
                      ) : (
                        <button
                          onClick={() => sendAlert(c)}
                          className="action-button send-button"
                        >
                          Send
                        </button>
                      )
                    )}
                  </td>

                  {/* Demo Waiting */}
                  <td>
                    <select
                      value={c.demo_waiting}
                      onChange={(e) => handleToggle(c.id, 'demo_waiting', e.target.value)}
                      disabled={c.contacted !== 'Yes'}
                      className={`demo-waiting-select ${c.contacted !== 'Yes' ? 'disabled' : ''}`}
                    >
                      <option>No</option>
                      <option>Yes</option>
                    </select>
                  </td>

                  {/* Status */}
                  <td>{getStatusBadge(c.status)}</td>

                  {/* Final Status */}
                  <td>
                    <select
                      value={c.final_status}
                      onChange={(e) => handleToggle(c.id, 'final_status', e.target.value)}
                      disabled={c.demo_waiting !== 'Yes'}
                      className={`final-status-select ${getFinalStatusClass(c.final_status)} ${c.demo_waiting !== 'Yes' ? 'disabled' : ''}`}
                    >
                      <option value="">—</option>
                      <option>Accepted</option>
                      <option>Modification</option>
                      <option>Not Interested</option>
                    </select>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="pagination">
        <button
          disabled={currentPage === 1}
          onClick={() => setCurrentPage((p) => p - 1)}
          className="pagination-button"
          aria-label="Previous page"
        >
          <FaChevronLeft />
        </button>
        <span className="pagination-info">
          Page {currentPage} of {totalPages || 1}
        </span>
        <button
          disabled={currentPage === totalPages || totalPages === 0}
          onClick={() => setCurrentPage((p) => p + 1)}
          className="pagination-button"
          aria-label="Next page"
        >
          <FaChevronRight />
        </button>
      </div>
    </div>
  );
}
