import React, { useState, useEffect } from 'react';
import { getMyRegistrations } from '../services/api';
import { Award, Download, CalendarDays, CheckCircle2 } from 'lucide-react';

const Certificates = () => {
  const [completedEvents, setCompletedEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchCertificates = async () => {
      try {
        setLoading(true);
        const res = await getMyRegistrations();
        const completed = res.data.filter((reg) => reg.status === 'Completed');
        setCompletedEvents(completed);
      } catch (err) {
        setError('Failed to load certificates.');
      } finally {
        setLoading(false);
      }
    };

    fetchCertificates();
  }, []);

  const handleDownloadCertificate = (eventTitle) => {
    alert(`Downloading Participation Certificate for "${eventTitle}"...`);
  };

  return (
    <div>
      <div style={{ marginBottom: '1.75rem' }}>
        <h2>My Event Certificates</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginTop: '0.2rem' }}>
          View and download your official college event participation certificates.
        </p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="spinner-container">
          <div className="spinner"></div>
        </div>
      ) : completedEvents.length === 0 ? (
        <div className="empty-state">
          <Award size={40} color="var(--primary)" style={{ marginBottom: '0.75rem' }} />
          <h3>No Certificates Earned Yet</h3>
          <p style={{ marginTop: '0.4rem', fontSize: '0.88rem' }}>
            Certificates are issued automatically upon attending completed college events.
          </p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.25rem' }}>
          {completedEvents.map((reg) => (
            <div key={reg.registrationId} className="card" style={{ padding: '1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
                <div style={{ padding: '0.5rem', backgroundColor: '#E7F1EB', borderRadius: '6px', color: 'var(--primary)' }}>
                  <Award size={24} />
                </div>
                <div>
                  <span className="category-badge">{reg.event.category}</span>
                  <h3 style={{ fontSize: '1rem', margin: '0.2rem 0' }}>{reg.event.title}</h3>
                </div>
              </div>

              <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: '1rem', display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <CalendarDays size={14} />
                  <span>Date: {new Date(reg.event.date).toLocaleDateString()}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <CheckCircle2 size={14} color="var(--success)" />
                  <span>Status: Certificate Verified</span>
                </div>
              </div>

              <button
                onClick={() => handleDownloadCertificate(reg.event.title)}
                className="btn btn-primary btn-sm"
                style={{ width: '100%' }}
              >
                <Download size={14} /> Download Certificate (PDF)
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Certificates;
