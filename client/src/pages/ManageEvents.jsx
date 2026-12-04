import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getEvents, deleteEvent } from '../services/api';
import { PlusCircle, Search, Edit, Users, Trash2, MessageSquare } from 'lucide-react';

const ManageEvents = () => {
  const [events, setEvents] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const fetchEventsData = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await getEvents(search);
      setEvents(res.data);
    } catch (err) {
      setError('Failed to load events.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchEventsData();
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Are you sure you want to delete event "${title}"?`)) {
      return;
    }

    try {
      await deleteEvent(id);
      setMessage(`Event "${title}" deleted successfully.`);
      fetchEventsData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete event');
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2>Manage Events</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>Create, update, or inspect college events</p>
        </div>
        <Link to="/admin/add-event" className="btn btn-primary btn-sm">
          <PlusCircle size={15} /> Add Event
        </Link>
      </div>

      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      {/* Search Input */}
      <div style={{ position: 'relative', marginBottom: '1.25rem', maxWidth: '400px' }}>
        <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
        <input
          type="text"
          placeholder="Search events..."
          className="form-input"
          style={{ paddingLeft: '2.4rem' }}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <div className="spinner-container">
          <div className="spinner"></div>
        </div>
      ) : events.length === 0 ? (
        <div className="empty-state">
          <h3>No events found</h3>
          <p style={{ margin: '0.5rem 0 1rem 0' }}>Get started by adding a new event.</p>
          <Link to="/admin/add-event" className="btn btn-primary btn-sm">
            Add Event
          </Link>
        </div>
      ) : (
        <div className="table-container">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Event Name</th>
                <th>Category</th>
                <th>Date</th>
                <th>Venue</th>
                <th>Capacity</th>
                <th>Registrations</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {events.map((evt) => {
                const isFull = evt.remainingSeats <= 0;
                return (
                  <tr key={evt._id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>
                        <Link to={`/events/${evt._id}`}>{evt.title}</Link>
                      </div>
                    </td>
                    <td><span className="category-badge">{evt.category}</span></td>
                    <td>
                      <div>{new Date(evt.date).toLocaleDateString()}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{evt.time}</div>
                    </td>
                    <td>{evt.venue}</td>
                    <td>{evt.capacity}</td>
                    <td>
                      <strong>{evt.totalRegistrations}</strong>
                    </td>
                    <td>
                      <span className={`status-badge ${(evt.status || 'Upcoming').toLowerCase()}`}>
                        {evt.status || 'Upcoming'}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                        <Link to={`/admin/edit-event/${evt._id}`} className="btn btn-secondary btn-sm">
                          <Edit size={13} /> Edit
                        </Link>
                        <Link to={`/admin/events/${evt._id}/participants`} className="btn btn-secondary btn-sm">
                          <Users size={13} /> Participants
                        </Link>
                        <Link to={`/admin/feedback?eventId=${evt._id}`} className="btn btn-secondary btn-sm" title="View Event Feedback">
                          <MessageSquare size={13} /> Feedback
                        </Link>
                        <button onClick={() => handleDelete(evt._id, evt.title)} className="btn btn-danger btn-sm">
                          <Trash2 size={13} /> Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default ManageEvents;
