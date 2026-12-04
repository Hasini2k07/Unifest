import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getAdminFeedback, getEvents } from '../services/api';
import { Star, MessageSquare, Award, AlertCircle } from 'lucide-react';

const AdminFeedback = () => {
  const [searchParams] = useSearchParams();
  const initialEventId = searchParams.get('eventId') || '';

  const [feedbackData, setFeedbackData] = useState({
    stats: {
      totalFeedback: 0,
      averageRating: 0,
      fiveStarReviews: 0,
      oneStarReviews: 0
    },
    feedback: []
  });
  const [events, setEvents] = useState([]);
  const [selectedEventId, setSelectedEventId] = useState(initialEventId);
  const [selectedRating, setSelectedRating] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchFeedback = async () => {
    try {
      setLoading(true);
      setError('');
      const [fbRes, eventRes] = await Promise.all([
        getAdminFeedback(selectedEventId, selectedRating),
        getEvents()
      ]);
      setFeedbackData(fbRes.data);
      setEvents(eventRes.data);
    } catch (err) {
      setError('Failed to fetch feedback records.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeedback();
  }, [selectedEventId, selectedRating]);

  return (
    <div>
      <div style={{ marginBottom: '1.75rem' }}>
        <h2>Feedback Management</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          Review student ratings, feedback comments, and event performance.
        </p>
      </div>

      {error && (
        <div className="alert alert-error">
          <AlertCircle size={16} /> {error}
        </div>
      )}

      {/* Top Summary Statistics Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">
            <MessageSquare size={22} />
          </div>
          <div>
            <div className="stat-number">{loading ? '...' : feedbackData.stats.totalFeedback}</div>
            <div className="stat-label">Total Feedback</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ color: '#F59E0B' }}>
            <Star size={22} fill="#F59E0B" />
          </div>
          <div>
            <div className="stat-number">
              {loading ? '...' : `${feedbackData.stats.averageRating} / 5`}
            </div>
            <div className="stat-label">Average Rating</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ color: '#22C55E' }}>
            <Award size={22} />
          </div>
          <div>
            <div className="stat-number">{loading ? '...' : feedbackData.stats.fiveStarReviews}</div>
            <div className="stat-label">5-Star Reviews</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ color: '#EF4444' }}>
            <AlertCircle size={22} />
          </div>
          <div>
            <div className="stat-number">{loading ? '...' : feedbackData.stats.oneStarReviews}</div>
            <div className="stat-label">1-Star Reviews</div>
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        <div style={{ minWidth: '220px', flex: 1 }}>
          <select
            className="form-select"
            value={selectedEventId}
            onChange={(e) => setSelectedEventId(e.target.value)}
          >
            <option value="">All Events</option>
            {events.map((evt) => (
              <option key={evt._id} value={evt._id}>
                {evt.title}
              </option>
            ))}
          </select>
        </div>

        <div style={{ width: '180px' }}>
          <select
            className="form-select"
            value={selectedRating}
            onChange={(e) => setSelectedRating(e.target.value)}
          >
            <option value="All">All Ratings</option>
            <option value="5">5 Stars</option>
            <option value="4">4 Stars</option>
            <option value="3">3 Stars</option>
            <option value="2">2 Stars</option>
            <option value="1">1 Star</option>
          </select>
        </div>
      </div>

      {/* Feedback List */}
      {loading ? (
        <div className="spinner-container">
          <div className="spinner"></div>
        </div>
      ) : feedbackData.feedback.length === 0 ? (
        <div className="empty-state">
          <h3>No Feedback Records Found</h3>
          <p style={{ marginTop: '0.4rem', fontSize: '0.88rem' }}>
            Try resetting your event or rating filter.
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {feedbackData.feedback.map((item) => (
            <div key={item._id} className="card" style={{ padding: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.75rem' }}>
                <div>
                  <span className="category-badge">{item.eventId?.category || 'Event'}</span>
                  <h3 style={{ fontSize: '1.1rem', margin: '0.2rem 0' }}>{item.eventId?.title || 'College Event'}</h3>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                    Student: <strong style={{ color: 'var(--text-main)' }}>{item.userId?.name || 'Anonymous Student'}</strong> ({item.userId?.email || 'N/A'})
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <div style={{ display: 'flex', gap: '0.15rem' }}>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        size={16}
                        fill={star <= item.rating ? '#F59E0B' : 'none'}
                        color={star <= item.rating ? '#F59E0B' : 'var(--text-muted)'}
                      />
                    ))}
                  </div>
                  <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>{item.rating} / 5</span>
                </div>
              </div>

              <div style={{ backgroundColor: 'var(--bg-sidebar)', padding: '0.85rem 1rem', borderRadius: '6px', border: '1px solid var(--border)' }}>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-main)', fontStyle: 'italic', margin: 0 }}>
                  "{item.comment}"
                </p>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.4rem' }}>
                  Submitted: {new Date(item.createdAt).toLocaleString()}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminFeedback;
