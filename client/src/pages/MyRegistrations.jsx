import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getMyRegistrations, cancelRegistration } from '../services/api';
import { Eye, Trash2, CalendarDays, MapPin, CheckCircle2 } from 'lucide-react';

const MyRegistrations = () => {
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const fetchRegistrations = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await getMyRegistrations();
      setRegistrations(res.data);
    } catch (err) {
      setError('Failed to load registrations.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRegistrations();
  }, []);

  const handleCancel = async (eventId, title) => {
    if (!window.confirm(`Are you sure you want to cancel registration for "${title}"?`)) {
      return;
    }

    try {
      await cancelRegistration(eventId);
      setMessage(`Cancelled registration for "${title}".`);
      fetchRegistrations();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to cancel registration');
    }
  };

  return (
    <div>
      <div style={{ marginBottom: '1.5rem' }}>
        <h2>My Registrations</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginTop: '0.2rem' }}>
          View and manage your registered college events and participant details
        </p>
      </div>

      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="spinner-container">
          <div className="spinner"></div>
        </div>
      ) : registrations.length === 0 ? (
        <div className="empty-state">
          <h3>No Event Registrations Found</h3>
          <p style={{ margin: '0.5rem 0 1rem 0' }}>You have not registered for any events yet.</p>
          <Link to="/events" className="btn btn-primary btn-sm">
            Browse Events
          </Link>
        </div>
      ) : (
        <div className="table-container">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Event</th>
                <th>Event Date & Venue</th>
                <th>Participant Details</th>
                <th>Registration Date</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {registrations.map((reg) => (
                <tr key={reg.registrationId}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{reg.event.title}</div>
                    <span className="category-badge" style={{ marginTop: '0.25rem' }}>{reg.event.category}</span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.84rem' }}>
                      <CalendarDays size={13} style={{ color: 'var(--primary)' }} />
                      <span>{new Date(reg.event.date).toLocaleDateString()} ({reg.event.time})</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                      <MapPin size={13} />
                      <span>{reg.event.venue}</span>
                    </div>
                  </td>
                  <td>
                    {reg.participant ? (
                      <div style={{ fontSize: '0.8rem', lineHeight: '1.4' }}>
                        <div><strong>{reg.participant.fullName}</strong></div>
                        <div style={{ color: 'var(--text-muted)' }}>ID: {reg.participant.studentId} • {reg.participant.department} ({reg.participant.year})</div>
                        <div style={{ color: 'var(--text-muted)' }}>{reg.participant.phone}</div>
                      </div>
                    ) : (
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Verified Account</span>
                    )}
                  </td>
                  <td>{new Date(reg.registeredAt).toLocaleDateString()}</td>
                  <td>
                    <span className="status-badge completed">
                      Registered ✓
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                      <Link to={`/events/${reg.event.id}`} className="btn btn-secondary btn-sm">
                        <Eye size={13} /> View
                      </Link>
                      {reg.status === 'Upcoming' && (
                        <button
                          onClick={() => handleCancel(reg.event.id, reg.event.title)}
                          className="btn btn-danger btn-sm"
                        >
                          <Trash2 size={13} /> Cancel
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default MyRegistrations;
