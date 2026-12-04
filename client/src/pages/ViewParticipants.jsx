import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getEventParticipants } from '../services/api';
import { ArrowLeft, Users, Download } from 'lucide-react';

const ViewParticipants = () => {
  const { eventId } = useParams();
  const [data, setData] = useState({
    event: null,
    totalParticipants: 0,
    participants: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchParticipants = async () => {
      try {
        setLoading(true);
        setError('');
        const res = await getEventParticipants(eventId);
        setData(res.data);
      } catch (err) {
        setError('Failed to fetch participant list.');
      } finally {
        setLoading(false);
      }
    };

    fetchParticipants();
  }, [eventId]);

  const handleExportCSV = () => {
    if (!data.participants || data.participants.length === 0) return;
    alert(`Exporting ${data.participants.length} participant records to CSV...`);
  };

  if (loading) {
    return (
      <div className="spinner-container">
        <div className="spinner"></div>
      </div>
    );
  }

  if (!data.event) {
    return (
      <div className="empty-state">
        <h3>Event Not Found</h3>
        <Link to="/admin/manage-events" className="btn btn-secondary btn-sm" style={{ marginTop: '1rem' }}>
          Back to Manage Events
        </Link>
      </div>
    );
  }

  return (
    <div>
      <Link to="/admin/manage-events" className="btn btn-secondary btn-sm" style={{ marginBottom: '1.25rem' }}>
        <ArrowLeft size={16} /> Back to Manage Events
      </Link>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card" style={{ padding: '1.25rem', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h2>{data.event.title}</h2>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
              Venue: {data.event.venue} • Date: {new Date(data.event.date).toLocaleDateString()}
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div className="status-badge upcoming" style={{ fontSize: '0.88rem', padding: '0.35rem 0.75rem' }}>
              <Users size={14} /> Registered: <strong>{data.totalParticipants} / {data.event.capacity}</strong>
            </div>
            <button onClick={handleExportCSV} className="btn btn-primary btn-sm">
              <Download size={14} /> Export CSV
            </button>
          </div>
        </div>
      </div>

      <h3 style={{ marginBottom: '1rem' }}>Registered Participant List</h3>

      {data.participants.length === 0 ? (
        <div className="empty-state">
          <h3>No registrations for this event yet</h3>
        </div>
      ) : (
        <div className="table-container">
          <table className="custom-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Full Name</th>
                <th>Email Address</th>
                <th>Phone</th>
                <th>College / University</th>
                <th>Dept & Year</th>
                <th>Student ID</th>
                <th>Registration Date</th>
              </tr>
            </thead>
            <tbody>
              {data.participants.map((item, index) => (
                <tr key={item.registrationId}>
                  <td>{index + 1}</td>
                  <td style={{ fontWeight: 600 }}>{item.fullName || item.student?.name}</td>
                  <td>{item.email || item.student?.email}</td>
                  <td>{item.phone || 'N/A'}</td>
                  <td>{item.college || 'N/A'}</td>
                  <td>{item.department ? `${item.department} (${item.year})` : 'N/A'}</td>
                  <td><code>{item.studentId || 'N/A'}</code></td>
                  <td>{new Date(item.registeredAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default ViewParticipants;
