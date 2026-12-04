import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { getEventDetails, getMyRegistrations } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { CalendarDays, Clock, MapPin, UserCheck, Users, Check, ArrowLeft } from 'lucide-react';
import RegistrationModal from '../components/RegistrationModal';

const EventDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [event, setEvent] = useState(null);
  const [isRegistered, setIsRegistered] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const fetchDetails = async () => {
    try {
      setLoading(true);
      const res = await getEventDetails(id);
      setEvent(res.data);

      if (user && user.role === 'student') {
        const myRegs = await getMyRegistrations();
        const found = myRegs.data.some((reg) => reg.event?.id === id || reg.event?._id === id);
        setIsRegistered(found);
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to load event details.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetails();
  }, [id, user]);

  const handleRegisterClick = () => {
    if (!user) {
      navigate('/login');
      return;
    }

    if (user.role !== 'student') {
      setMessage({ type: 'error', text: 'Admins cannot register as event participants.' });
      return;
    }

    if (isRegistered) {
      return;
    }

    setShowModal(true);
  };

  const handleModalSuccess = (successText) => {
    setMessage({ type: 'success', text: successText || 'Successfully registered for this event!' });
    setIsRegistered(true);
    fetchDetails();
  };

  if (loading) {
    return (
      <div className="spinner-container">
        <div className="spinner"></div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="empty-state">
        <h3>Event Not Found</h3>
        <Link to="/events" className="btn btn-secondary btn-sm" style={{ marginTop: '1rem' }}>
          Back to Events List
        </Link>
      </div>
    );
  }

  const formattedDate = new Date(event.date).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });

  const isFull = event.remainingSeats <= 0;

  return (
    <div>
      <Link to="/events" className="btn btn-secondary btn-sm" style={{ marginBottom: '1.25rem' }}>
        <ArrowLeft size={16} /> Back to Events
      </Link>

      {message.text && (
        <div className={`alert alert-${message.type}`}>
          {message.type === 'success' && <Check size={16} />}
          <span>{message.text}</span>
        </div>
      )}

      {/* Event Details Grid */}
      <div className="event-details-grid">
        {/* Left Column: Event Image */}
        <div>
          <div className="card" style={{ padding: '0.5rem' }}>
            <img
              src={event.image || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&q=80'}
              alt={event.title}
              style={{ width: '100%', height: '260px', objectFit: 'cover', borderRadius: '6px' }}
              onError={(e) => {
                e.target.src = 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&q=80';
              }}
            />
          </div>
        </div>

        {/* Right Column: Title, Metadata & Action Button */}
        <div>
          <div className="card" style={{ padding: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="category-badge">{event.category}</span>
              {user?.role === 'student' && isRegistered && (
                <span className="status-badge completed">Registered ✓</span>
              )}
            </div>

            <h1 style={{ fontSize: '1.6rem', margin: '0.4rem 0 1rem 0' }}>{event.title}</h1>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <CalendarDays size={16} style={{ color: 'var(--primary)' }} />
                <span>Date: <strong>{formattedDate}</strong></span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Clock size={16} style={{ color: 'var(--primary)' }} />
                <span>Time: <strong>{event.time}</strong></span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <MapPin size={16} style={{ color: 'var(--primary)' }} />
                <span>Venue: <strong>{event.venue}</strong></span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <UserCheck size={16} style={{ color: 'var(--primary)' }} />
                <span>Organizer: <strong>{event.organizer}</strong></span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Users size={16} style={{ color: 'var(--primary)' }} />
                <span>Available Seats: <strong style={{ color: isFull ? 'var(--danger)' : 'var(--success)' }}>{event.remainingSeats} / {event.capacity}</strong></span>
              </div>
            </div>

            {/* Registration Action Buttons */}
            <div>
              {!user ? (
                <button onClick={() => navigate('/login')} className="btn btn-primary" style={{ width: '100%' }}>
                  Login to Register
                </button>
              ) : user.role === 'admin' ? (
                <Link to={`/admin/edit-event/${event._id}`} className="btn btn-secondary" style={{ width: '100%' }}>
                  Edit Event (Admin)
                </Link>
              ) : isRegistered ? (
                <button
                  disabled
                  className="btn btn-secondary"
                  style={{
                    width: '100%',
                    backgroundColor: 'var(--success-bg)',
                    color: 'var(--success)',
                    borderColor: 'rgba(63, 143, 95, 0.3)',
                    fontWeight: 700,
                    cursor: 'default'
                  }}
                >
                  Registered <Check size={16} />
                </button>
              ) : isFull ? (
                <button disabled className="btn btn-secondary" style={{ width: '100%', opacity: 0.6 }}>
                  Event Full
                </button>
              ) : (
                <button
                  onClick={handleRegisterClick}
                  className="btn btn-primary"
                  style={{ width: '100%' }}
                >
                  Register for Event
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Description Below */}
      <div className="card" style={{ padding: '1.5rem', marginTop: '1.5rem' }}>
        <h3 style={{ marginBottom: '0.6rem' }}>Event Description</h3>
        <p style={{ color: 'var(--text-secondary)', whiteSpace: 'pre-line', fontSize: '0.92rem', lineHeight: '1.6' }}>
          {event.description}
        </p>
      </div>

      {/* Registration Modal Popup */}
      {showModal && (
        <RegistrationModal
          event={event}
          onClose={() => setShowModal(false)}
          onSuccess={handleModalSuccess}
        />
      )}
    </div>
  );
};

export default EventDetails;
