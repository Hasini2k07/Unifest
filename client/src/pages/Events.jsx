import React, { useState, useEffect } from 'react';
import { getEvents } from '../services/api';
import EventCard from '../components/EventCard';
import { Search } from 'lucide-react';

const categories = ['All', 'Technical', 'Cultural', 'Workshop', 'Sports', 'Seminar'];

const Events = () => {
  const [events, setEvents] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchEventsData = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await getEvents(search, category);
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
  }, [search, category]);

  return (
    <div>
      <div style={{ marginBottom: '1.5rem' }}>
        <h2>Upcoming Events</h2>
      </div>

      {/* Search & Category Dropdown */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: '220px' }}>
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
          <h3>No events found</h3>
          <p style={{ marginTop: '0.4rem', fontSize: '0.88rem' }}>Try clearing your search or category filter.</p>
        </div>
      ) : (
        <div className="event-grid">
          {events.map((evt) => (
            <EventCard key={evt._id} event={evt} onRegisterSuccess={fetchEventsData} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Events;
