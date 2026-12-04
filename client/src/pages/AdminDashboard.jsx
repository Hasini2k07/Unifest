import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getAdminDashboard, deleteEvent } from '../services/api';
import { Users, CalendarDays, ClipboardList, Eye, Edit, Trash2, PlusCircle } from 'lucide-react';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalEvents: 0,
    totalRegistrations: 0,
    upcomingEvents: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMessage, setActionMessage] = useState('');

  const fetchStats = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await getAdminDashboard();
      setStats(res.data);
    } catch (err) {
      setError('Failed to load admin dashboard.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Are you sure you want to delete event "${title}"?`)) {
      return;
    }

    try {
      await deleteEvent(id);
      setActionMessage(`Event "${title}" deleted successfully.`);
      fetchStats();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete event');
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.75rem' }}>
        <div>
          <h1 style={{ fontSize: '1.6rem' }}>Welcome, Admin</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginTop: '0.2rem' }}>
            System overview and recent event management
          </p>
        </div>
        <Link to="/admin/add-event" className="btn btn-primary btn-sm">
          <PlusCircle size={15} /> Add Event
        </Link>
      </div>

      {actionMessage && <div className="alert alert-success">{actionMessage}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      {/* Summary Statistics Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">
            <CalendarDays size={22} />
          </div>
          <div>
            <div className="stat-number">{loading ? '...' : stats.totalEvents}</div>
            <div className="stat-label">Total Events</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ color: '#60A5FA' }}>
            <Users size={22} />
          </div>
          <div>
            <div className="stat-number">{loading ? '...' : stats.totalStudents}</div>
            <div className="stat-label">Total Students</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ color: '#34D399' }}>
            <ClipboardList size={22} />
          </div>
          <div>
            <div className="stat-number">{loading ? '...' : stats.totalRegistrations}</div>
            <div className="stat-label">Total Registrations</div>
          </div>
        </div>
      </div>

      {/* Recent Events Table */}
      <div style={{ marginTop: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h2>Recent Events</h2>
          <Link to="/admin/manage-events" className="btn btn-secondary btn-sm">
            Manage All Events
          </Link>
        </div>

        {loading ? (
          <div className="spinner-container">
            <div className="spinner"></div>
          </div>
        ) : stats.upcomingEvents.length === 0 ? (
          <div className="empty-state">
            <h3>No events found</h3>
            <Link to="/admin/add-event" className="btn btn-primary btn-sm" style={{ marginTop: '0.75rem' }}>
              Create Event
            </Link>
          </div>
        ) : (
          <div className="table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Event</th>
                  <th>Date</th>
                  <th>Venue</th>
                  <th>Registrations</th>
                  <th>Capacity</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {stats.upcomingEvents.map((evt) => (
                  <tr key={evt._id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{evt.title}</div>
                      <span className="category-badge" style={{ marginTop: '0.2rem' }}>{evt.category}</span>
                    </td>
                    <td>
                      <div>{new Date(evt.date).toLocaleDateString()}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{evt.time}</div>
                    </td>
                    <td>{evt.venue}</td>
                    <td>
                      <strong>{evt.totalRegistrations}</strong>
                    </td>
                    <td>{evt.capacity}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                        <Link to={`/events/${evt._id}`} className="btn btn-secondary btn-sm">
                          <Eye size={13} /> View
                        </Link>
                        <Link to={`/admin/edit-event/${evt._id}`} className="btn btn-secondary btn-sm">
                          <Edit size={13} /> Edit
                        </Link>
                        <button onClick={() => handleDelete(evt._id, evt.title)} className="btn btn-danger btn-sm">
                          <Trash2 size={13} /> Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
