import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { createEvent } from '../services/api';
import { AlertCircle } from 'lucide-react';

const AddEvent = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    date: '',
    time: '',
    venue: '',
    organizer: '',
    category: 'Technical',
    capacity: 50,
    image: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { title, description, date, time, venue, organizer, category, capacity } = formData;

    if (!title || !description || !date || !time || !venue || !organizer || !category || !capacity) {
      setError('Please fill in all required fields.');
      return;
    }

    if (Number(capacity) <= 0) {
      setError('Capacity must be a positive number.');
      return;
    }

    try {
      setLoading(true);
      setError('');
      await createEvent(formData);
      navigate('/admin/manage-events');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create event.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '580px', margin: '0 auto' }}>
      <div className="card form-card" style={{ maxWidth: '100%', margin: '0' }}>
        <h2 style={{ marginBottom: '1.25rem' }}>Add Event</h2>

        {error && (
          <div className="alert alert-error">
            <AlertCircle size={16} /> {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Event Title</label>
            <input
              type="text"
              name="title"
              required
              className="form-input"
              placeholder="e.g. Annual Technical Hackathon 2026"
              value={formData.title}
              onChange={handleChange}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Category</label>
              <select name="category" className="form-select" value={formData.category} onChange={handleChange}>
                <option value="Technical">Technical</option>
                <option value="Cultural">Cultural</option>
                <option value="Workshop">Workshop</option>
                <option value="Sports">Sports</option>
                <option value="Seminar">Seminar</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Capacity</label>
              <input
                type="number"
                name="capacity"
                required
                min="1"
                className="form-input"
                value={formData.capacity}
                onChange={handleChange}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Date</label>
              <input
                type="date"
                name="date"
                required
                className="form-input"
                value={formData.date}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Time</label>
              <input
                type="text"
                name="time"
                required
                className="form-input"
                placeholder="e.g. 10:00 AM - 02:00 PM"
                value={formData.time}
                onChange={handleChange}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Venue</label>
              <input
                type="text"
                name="venue"
                required
                className="form-input"
                placeholder="e.g. Main Auditorium"
                value={formData.venue}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Organizer</label>
              <input
                type="text"
                name="organizer"
                required
                className="form-input"
                placeholder="e.g. CSE Department"
                value={formData.organizer}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Image URL</label>
            <input
              type="url"
              name="image"
              className="form-input"
              placeholder="https://images.unsplash.com/..."
              value={formData.image}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea
              name="description"
              required
              rows={4}
              className="form-textarea"
              placeholder="Enter event overview, rules, and details..."
              value={formData.description}
              onChange={handleChange}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.25rem' }}>
            <Link to="/admin/manage-events" className="btn btn-secondary">
              Cancel
            </Link>
            <button type="submit" disabled={loading} className="btn btn-primary">
              {loading ? 'Saving...' : 'Save Event'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddEvent;
