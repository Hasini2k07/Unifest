import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getMyRegistrations, getEvents, cancelRegistration } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { ClipboardList, CalendarDays, CheckCircle2, ArrowRight, Trash2 } from 'lucide-react';
import EventCard from '../components/EventCard';

const StudentDashboard = () => {
  const { user } = useAuth();
  const [registrations, setRegistrations] = useState([]);
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMessage, setActionMessage] = useState('');

  const fetchData = async () => {
    try {
      setLoading(true);
      setError('');
      const [regRes, eventRes] = await Promise.all([
        getMyRegistrations(),
        getEvents()
      ]);
      setRegistrations(regRes.data);
      setUpcomingEvents(eventRes.data.slice(0, 3));
    } catch (err) {
      setError('Failed to fetch dashboard data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCancel = async (eventId, title) => {
    if (!window.confirm(`Are you sure you want to cancel your registration for "${title}"?`)) {
      return;
    }

    try {
      await cancelRegistration(eventId);
      setActionMessage(`Registration for "${title}" cancelled successfully.`);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to cancel registration');
    }
  };

  const totalRegistered = registrations.length;
  const upcomingCount = registrations.filter((r) => r.status === 'Upcoming').length;
  const completedCount = registrations.filter((r) => r.status === 'Completed').length;

  return (
    <div>
      {/* Welcome Banner */}
      <div style={{ marginBottom: '1.75rem' }}>
        <h1 style={{ fontSize: '1.6rem' }}>Welcome back, {user?.name}</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.2rem' }}>
          Here's an overview of your event registrations.
        </p>
      </div>

      {actionMessage && <div className="alert alert-success">{actionMessage}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      {/* 3 Summary Statistics Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">
            <ClipboardList size={22} />
          </div>
          <div>
            <div className="stat-number">{loading ? '...' : totalRegistered}</div>
            <div className="stat-label">Registered Events</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ color: '#60A5FA' }}>
            <CalendarDays size={22} />
          </div>
          <div>
            <div className="stat-number">{loading ? '...' : upcomingCount}</div>
            <div className="stat-label">Upcoming Events</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ color: '#34D399' }}>
            <CheckCircle2 size={22} />
          </div>
          <div>
            <div className="stat-number">{loading ? '...' : completedCount}</div>
            <div className="stat-label">Completed Events</div>
          </div>
        </div>
      </div>

      {/* Upcoming Events Section */}
      <div style={{ marginBottom: '2.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h2>Upcoming Events</h2>
          <Link to="/events" className="btn btn-secondary btn-sm">
            View All <ArrowRight size={14} />
          </Link>
        </div>

        {loading ? (
          <div className="spinner-container">
            <div className="spinner"></div>
          </div>
        ) : upcomingEvents.length === 0 ? (
          <div className="empty-state">
            <h3>No upcoming events</h3>
          </div>
        ) : (
          <div className="event-grid">
            {upcomingEvents.map((evt) => (
              <EventCard key={evt._id} event={evt} onRegisterSuccess={fetchData} />
            ))}
          </div>
        )}
      </div>

      {/* Recent Registrations Table */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h2>Recent Registrations</h2>
          <Link to="/my-registrations" className="btn btn-secondary btn-sm">
            Manage Registrations
          </Link>
        </div>

        {loading ? (
          <div className="spinner-container">
            <div className="spinner"></div>
          </div>
        ) : registrations.length === 0 ? (
          <div className="empty-state">
            <h3>No event registrations yet</h3>
            <p style={{ marginTop: '0.4rem', fontSize: '0.88rem' }}>Browse upcoming college events to sign up.</p>
          </div>
        ) : (
          <div className="table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Event</th>
                  <th>Date</th>
                  <th>Venue</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {registrations.map((reg) => (
                  <tr key={reg.registrationId}>
                    <td>
                      <div style={{ fontWeight: 600 }}>
                        <Link to={`/events/${reg.event.id}`}>{reg.event.title}</Link>
                      </div>
                      <span className="category-badge" style={{ marginTop: '0.2rem' }}>{reg.event.category}</span>
                    </td>
                    <td>
                      <div>{new Date(reg.event.date).toLocaleDateString()}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{reg.event.time}</div>
                    </td>
                    <td>{reg.event.venue}</td>
                    <td>
                      <span className={`status-badge ${reg.status.toLowerCase()}`}>
                        {reg.status}
                      </span>
                    </td>
                    <td>
                      {reg.status === 'Upcoming' ? (
                        <button
                          onClick={() => handleCancel(reg.event.id, reg.event.title)}
                          className="btn btn-danger btn-sm"
                        >
                          <Trash2 size={13} /> Cancel
                        </button>
                      ) : (
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Completed</span>
                      )}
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

export default StudentDashboard;
