import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getUpcomingEvents, deleteEvent, cancelEvent } from '../services/api';
import { PlusCircle, Search, Edit, Users, Trash2, Eye, Ban, CalendarDays } from 'lucide-react';

const categories = ['All', 'Technical', 'Cultural', 'Workshop', 'Sports', 'Seminar'];

const AdminUpcomingEvents = () => {
  const [events, setEvents] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const fetchEventsData = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await getUpcomingEvents(search, category);
      setEvents(res.data);
    } catch (err) {
      setError('Failed to load upcoming events.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchEventsData();
    }, 300);
    return () => clearTimeout(timer);
  }, [search, category]);

  const handleCancelEvent = async (id, title) => {
    if (!window.confirm(`Are you sure you want to mark event "${title}" as Cancelled?`)) {
      return;
    }

    try {
      await cancelEvent(id);
      setMessage(`Event "${title}" status set to Cancelled.`);
      fetchEventsData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to cancel event');
    }
  };

  const handleDeleteEvent = async (id, title) => {
    if (!window.confirm(`Are you sure you want to permanently delete event "${title}"?`)) {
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

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'Upcoming':
        return 'upcoming';
      case 'Ongoing':
        return 'ongoing';
      case 'Completed':
        return 'completed';
      case 'Cancelled':
        return 'cancelled';
      default:
        return 'upcoming';
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2>Upcoming Events (Admin)</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginTop: '0.2rem' }}>
            Monitor, edit, or cancel active upcoming college events.
          </p>
        </div>
        <Link to="/admin/add-event" className="btn btn-primary btn-sm">
          <PlusCircle size={15} /> Add Event
        </Link>
      </div>

      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      {/* Search & Category Filter */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: '220px' }}>
          <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input
            type="text"
            placeholder="Search upcoming events..."
            className="form-input"
            style={{ paddingLeft: '2.4rem' }}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div style={{ width: '180px' }}>
          <select
            className="form-select"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat === 'All' ? 'All Categories' : cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="spinner-container">
          <div className="spinner"></div>
        </div>
      ) : events.length === 0 ? (
        <div className="empty-state">
          <h3>No upcoming events found</h3>
          <p style={{ margin: '0.5rem 0 1rem 0' }}>Add new events to populate the calendar.</p>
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
                <th>Date & Time</th>
                <th>Venue</th>
                <th>Registrations / Capacity</th>
                <th>Available Seats</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {events.map((evt) => (
                <tr key={evt._id}>
                  <td>
                    <div style={{ fontWeight: 600 }}>
                      <Link to={`/events/${evt._id}`}>{evt.title}</Link>
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Organizer: {evt.organizer}</div>
                  </td>
                  <td><span className="category-badge">{evt.category}</span></td>
                  <td>
                    <div>{new Date(evt.date).toLocaleDateString()}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{evt.time}</div>
                  </td>
                  <td>{evt.venue}</td>
                  <td>
                    <strong>{evt.totalRegistrations}</strong> / {evt.capacity}
                  </td>
                  <td>
                    <span className={`seat-tag ${evt.remainingSeats <= 0 ? 'full' : 'available'}`}>
                      {evt.remainingSeats} Seats
                    </span>
                  </td>
                  <td>
                    <span className={`status-badge ${getStatusBadgeClass(evt.status)}`}>
                      {evt.status}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                      <Link to={`/events/${evt._id}`} className="btn btn-secondary btn-sm" title="View Details">
                        <Eye size={13} /> View
                      </Link>
                      <Link to={`/admin/edit-event/${evt._id}`} className="btn btn-secondary btn-sm" title="Edit Event">
                        <Edit size={13} /> Edit
                      </Link>
                      <Link to={`/admin/events/${evt._id}/participants`} className="btn btn-secondary btn-sm" title="Participants">
                        <Users size={13} /> Participants
                      </Link>
                      {evt.status !== 'Cancelled' && (
                        <button
                          onClick={() => handleCancelEvent(evt._id, evt.title)}
                          className="btn btn-warning btn-sm"
                          style={{ backgroundColor: 'rgba(234, 179, 8, 0.15)', color: '#D97706', borderColor: 'rgba(234, 179, 8, 0.3)' }}
                          title="Cancel Event"
                        >
                          <Ban size={13} /> Cancel
                        </button>
                      )}
                      <button onClick={() => handleDeleteEvent(evt._id, evt.title)} className="btn btn-danger btn-sm" title="Delete Event">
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
  );
};

export default AdminUpcomingEvents;
