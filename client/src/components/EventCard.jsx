import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Calendar, Clock, MapPin, Users, UserCheck, Check } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import RegistrationModal from './RegistrationModal';

const EventCard = ({ event, isRegistered = false, onRegisterSuccess }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [showModal, setShowModal] = useState(false);
  const [successBanner, setSuccessBanner] = useState('');

  const formattedDate = new Date(event.date).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric'
  });

  const isFull = event.remainingSeats <= 0;

  const handleRegisterClick = () => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (user.role !== 'student') {
      alert('Only students can register for events.');
      return;
    }
    if (isRegistered) {
      return;
    }
    setShowModal(true);
  };

  const handleModalSuccess = (msg) => {
    setSuccessBanner(msg || 'Successfully registered for this event!');
    if (onRegisterSuccess) {
      onRegisterSuccess();
    }
  };

  return (
    <>
      <div className="card event-card">
        <img
          src={event.image || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&q=80'}
          alt={event.title}
          className="event-card-img"
          onError={(e) => {
            e.target.src = 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&q=80';
          }}
        />
        <div className="event-card-body">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
            <span className="category-badge">{event.category}</span>
            {user?.role === 'student' && (
              <span className={`status-badge ${isRegistered ? 'completed' : 'upcoming'}`} style={{ fontSize: '0.72rem' }}>
                {isRegistered ? 'Registered ✓' : 'Available'}
              </span>
            )}
          </div>
          
          <h3 style={{ fontSize: '1.1rem', marginBottom: '0.4rem' }}>{event.title}</h3>

          {event.description && (
            <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginBottom: '0.75rem', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
              {event.description}
            </p>
          )}

          <div className="event-meta">
            <div className="event-meta-item">
              <Calendar size={14} />
              <span>{formattedDate}</span>
            </div>
            <div className="event-meta-item">
              <Clock size={14} />
              <span>{event.time}</span>
            </div>
            <div className="event-meta-item">
              <MapPin size={14} />
              <span>{event.venue}</span>
            </div>
            {event.organizer && (
              <div className="event-meta-item">
                <UserCheck size={14} />
                <span>Org: {event.organizer}</span>
              </div>
            )}
            <div className="event-meta-item">
              <Users size={14} />
              <span className={`seat-tag ${isFull ? 'full' : 'available'}`}>
                {isFull ? 'Seats Full' : `${event.remainingSeats} Seats Available`}
              </span>
            </div>
          </div>

          {successBanner && (
            <div className="alert alert-success" style={{ fontSize: '0.78rem', padding: '0.4rem 0.6rem', marginBottom: '0.5rem' }}>
              <Check size={13} /> {successBanner}
            </div>
          )}

          <div className="event-card-footer">
            <Link to={`/events/${event._id}`} className="btn btn-secondary btn-sm">
              View Details
            </Link>
            
            {user?.role !== 'admin' && (
              isRegistered ? (
                <button
                  disabled
                  className="btn btn-secondary btn-sm"
                  style={{
                    backgroundColor: 'var(--success-bg)',
                    color: 'var(--success)',
                    borderColor: 'rgba(63, 143, 95, 0.3)',
                    fontWeight: 600,
                    cursor: 'default'
                  }}
                >
                  Registered ✓
                </button>
              ) : (
                <button
                  onClick={handleRegisterClick}
                  disabled={isFull}
                  className="btn btn-primary btn-sm"
                >
                  {isFull ? 'Full' : 'Register'}
                </button>
              )
            )}
          </div>
        </div>
      </div>

      {showModal && (
        <RegistrationModal
          event={event}
          onClose={() => setShowModal(false)}
          onSuccess={handleModalSuccess}
        />
      )}
    </>
  );
};

export default EventCard;
