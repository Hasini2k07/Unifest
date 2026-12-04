import React, { useState, useEffect } from 'react';
import { getMyRegistrations, submitFeedback, getMyFeedback } from '../services/api';
import { Star, CheckCircle2, AlertCircle, Calendar, MapPin } from 'lucide-react';

const StudentFeedback = () => {
  const [completedEvents, setCompletedEvents] = useState([]);
  const [submittedFeedbackMap, setSubmittedFeedbackMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Form states per event
  const [ratings, setRatings] = useState({});
  const [comments, setComments] = useState({});
  const [submittingMap, setSubmittingMap] = useState({});

  const fetchData = async () => {
    try {
      setLoading(true);
      setError('');
      const [regRes, feedbackRes] = await Promise.all([
        getMyRegistrations(),
        getMyFeedback()
      ]);

      // Map submitted feedback by eventId
      const fbMap = {};
      feedbackRes.data.forEach((fb) => {
        const evtId = fb.eventId?._id || fb.eventId;
        fbMap[evtId] = fb;
      });
      setSubmittedFeedbackMap(fbMap);

      // Filter registrations to completed events only (date in the past)
      const todayStart = new Date(new Date().setHours(0, 0, 0, 0));
      const eligible = regRes.data.filter((reg) => {
        const eventDate = new Date(reg.event.date);
        return eventDate < todayStart;
      });

      setCompletedEvents(eligible);
    } catch (err) {
      setError('Failed to load completed events for feedback.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleRatingChange = (eventId, starValue) => {
    setRatings((prev) => ({
      ...prev,
      [eventId]: starValue
    }));
  };

  const handleCommentChange = (eventId, text) => {
    setComments((prev) => ({
      ...prev,
      [eventId]: text
    }));
  };

  const handleSubmit = async (eventId) => {
    setSuccessMessage('');
    setError('');

    const rating = ratings[eventId];
    const comment = comments[eventId];

    if (!rating || rating < 1 || rating > 5) {
      setError('Please select a star rating between 1 and 5.');
      return;
    }

    if (!comment || comment.trim().length === 0) {
      setError('Please enter your feedback comment.');
      return;
    }

    try {
      setSubmittingMap((prev) => ({ ...prev, [eventId]: true }));
      const res = await submitFeedback({
        eventId,
        rating,
        comment: comment.trim()
      });

      setSuccessMessage(res.data.message || 'Feedback submitted successfully.');
      fetchData(); // Refresh feedback list
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit feedback.');
    } finally {
      setSubmittingMap((prev) => ({ ...prev, [eventId]: false }));
    }
  };

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <div style={{ marginBottom: '1.75rem' }}>
        <h2>Feedback</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          Share your experience about events you attended.
        </p>
      </div>

      {successMessage && (
        <div className="alert alert-success">
          <CheckCircle2 size={18} /> {successMessage}
        </div>
      )}

      {error && (
        <div className="alert alert-error">
          <AlertCircle size={18} /> {error}
        </div>
      )}

      {loading ? (
        <div className="spinner-container">
          <div className="spinner"></div>
        </div>
      ) : completedEvents.length === 0 ? (
        <div className="empty-state">
          <h3>No Completed Events Eligible for Feedback</h3>
          <p style={{ marginTop: '0.4rem', fontSize: '0.88rem' }}>
            You can submit feedback after attending a completed event that you registered for.
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {completedEvents.map((reg) => {
            const event = reg.event;
            const existingFeedback = submittedFeedbackMap[event.id];
            const currentRating = ratings[event.id] || 0;
            const currentComment = comments[event.id] || '';
            const isSubmitting = submittingMap[event.id] || false;

            return (
              <div key={reg.registrationId} className="card" style={{ padding: '1.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.75rem' }}>
                  <div>
                    <span className="category-badge">{event.category}</span>
                    <h3 style={{ fontSize: '1.2rem', margin: '0.3rem 0' }}>{event.title}</h3>
                    <div style={{ display: 'flex', gap: '1rem', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                        <Calendar size={14} /> {new Date(event.date).toLocaleDateString()}
                      </span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                        <MapPin size={14} /> {event.venue}
                      </span>
                    </div>
                  </div>

                  {existingFeedback && (
                    <span className="status-badge completed" style={{ fontSize: '0.85rem', padding: '0.3rem 0.75rem' }}>
                      <CheckCircle2 size={14} /> Feedback Submitted
                    </span>
                  )}
                </div>

                <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--border)' }}>
                  {existingFeedback ? (
                    /* Display Submitted Feedback View */
                    <div style={{ backgroundColor: 'var(--bg-sidebar)', padding: '1rem', borderRadius: '6px', border: '1px solid var(--border)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                        <strong style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>Your Rating:</strong>
                        <div style={{ display: 'flex', gap: '0.2rem' }}>
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star
                              key={star}
                              size={18}
                              fill={star <= existingFeedback.rating ? '#F59E0B' : 'none'}
                              color={star <= existingFeedback.rating ? '#F59E0B' : 'var(--text-muted)'}
                            />
                          ))}
                        </div>
                        <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-main)', marginLeft: '0.25rem' }}>
                          {existingFeedback.rating} / 5
                        </span>
                      </div>
                      <div>
                        <strong style={{ fontSize: '0.88rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.2rem' }}>Your Feedback:</strong>
                        <p style={{ fontSize: '0.92rem', color: 'var(--text-main)', fontStyle: 'italic' }}>
                          "{existingFeedback.comment}"
                        </p>
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                        Submitted on {new Date(existingFeedback.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                  ) : (
                    /* Interactive Feedback Form */
                    <div>
                      <div className="form-group" style={{ marginBottom: '1rem' }}>
                        <label className="form-label">Your Rating (1 to 5 Stars) *</label>
                        <div style={{ display: 'flex', gap: '0.35rem', cursor: 'pointer' }}>
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              type="button"
                              onClick={() => handleRatingChange(event.id, star)}
                              style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
                            >
                              <Star
                                size={24}
                                fill={star <= currentRating ? '#F59E0B' : 'none'}
                                color={star <= currentRating ? '#F59E0B' : 'var(--text-muted)'}
                              />
                            </button>
                          ))}
                          <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginLeft: '0.5rem', alignSelf: 'center' }}>
                            {currentRating > 0 ? `${currentRating} Star${currentRating > 1 ? 's' : ''}` : 'Select rating'}
                          </span>
                        </div>
                      </div>

                      <div className="form-group" style={{ marginBottom: '1rem' }}>
                        <label className="form-label">Your Feedback / Review *</label>
                        <textarea
                          rows={3}
                          className="form-textarea"
                          placeholder="Share details about your experience, what you liked, or areas for improvement..."
                          value={currentComment}
                          onChange={(e) => handleCommentChange(event.id, e.target.value)}
                        />
                      </div>

                      <button
                        type="button"
                        onClick={() => handleSubmit(event.id)}
                        disabled={isSubmitting}
                        className="btn btn-primary btn-sm"
                      >
                        {isSubmitting ? 'Submitting...' : 'Submit Feedback'}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default StudentFeedback;
