import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getEvents } from '../services/api';
import EventCard from '../components/EventCard';
import { ArrowRight } from 'lucide-react';

const Home = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchEvents = async () => {
    try {
      const res = await getEvents();
      setEvents(res.data.slice(0, 3)); // Display top upcoming events
    } catch (err) {
      console.error('Error loading home events:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  return (
    <div>
      {/* Simple Hero Section */}
      <div className="hero-banner">
        <h1>College Event Registration System</h1>
        <p>Discover and register for upcoming college events.</p>
        <Link to="/events" className="btn btn-primary">
          View Events <ArrowRight size={16} />
        </Link>
      </div>

      {/* Upcoming Events Section */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
          <h2>Upcoming Events</h2>
          <Link to="/events" className="btn btn-secondary btn-sm">
            View All Events
          </Link>
        </div>

        {loading ? (
          <div className="spinner-container">
            <div className="spinner"></div>
          </div>
        ) : events.length === 0 ? (
          <div className="empty-state">
            <h3>No upcoming events scheduled</h3>
            <p>Check back later for new college event announcements.</p>
          </div>
        ) : (
          <div className="event-grid">
            {events.map((evt) => (
              <EventCard key={evt._id} event={evt} onRegisterSuccess={fetchEvents} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;
