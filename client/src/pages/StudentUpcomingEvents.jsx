import React, { useState, useEffect } from 'react';
import { getUpcomingEvents, getMyRegistrations } from '../services/api';
import EventCard from '../components/EventCard';
import { Search } from 'lucide-react';

const categories = ['All', 'Technical', 'Cultural', 'Workshop', 'Sports', 'Seminar'];

const StudentUpcomingEvents = () => {
  const [events, setEvents] = useState([]);
  const [userRegistrations, setUserRegistrations] = useState(new Set());
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchData = async () => {
    try {
      setLoading(true);
      setError('');
      const [eventsRes, regsRes] = await Promise.all([
        getUpcomingEvents(search, category),
        getMyRegistrations().catch(() => ({ data: [] }))
      ]);

      const registeredEventIds = new Set(regsRes.data.map((reg) => reg.event?.id || reg.eventId?._id || reg.eventId));
      setUserRegistrations(registeredEventIds);

      // Filter out completed or cancelled events
      const validUpcomingEvents = eventsRes.data.filter((evt) => evt.status !== 'Completed' && evt.status !== 'Cancelled');
      setEvents(validUpcomingEvents);
    } catch (err) {
      setError('Failed to load upcoming events.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchData();
    }, 300);

    return () => clearTimeout(timer);
  }, [search, category]);

  return (
    <div>
      <div style={{ marginBottom: '1.5rem' }}>
        <h2>Upcoming Events</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginTop: '0.2rem' }}>
          Explore current and upcoming college events open for registration.
        </p>
      </div>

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

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="spinner-container">
          <div className="spinner"></div>
        </div>
      ) : events.length === 0 ? (
        <div className="empty-state">
          <h3>No upcoming events found</h3>
          <p style={{ marginTop: '0.4rem', fontSize: '0.88rem' }}>Check back later or try clearing your filters.</p>
        </div>
      ) : (
        <div className="event-grid">
          {events.map((evt) => (
            <EventCard
              key={evt._id}
              event={evt}
              isRegistered={userRegistrations.has(evt._id)}
              onRegisterSuccess={fetchData}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default StudentUpcomingEvents;
