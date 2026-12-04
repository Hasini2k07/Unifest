import React, { useState, useEffect } from 'react';
import { getAdminDashboard, getEvents } from '../services/api';
import { BarChart3, Users, CalendarDays, ClipboardList, Download } from 'lucide-react';

const Reports = () => {
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalEvents: 0,
    totalRegistrations: 0,
    upcomingEvents: []
  });
  const [allEvents, setAllEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchReportsData = async () => {
      try {
        setLoading(true);
        const [dashRes, eventsRes] = await Promise.all([
          getAdminDashboard(),
          getEvents()
        ]);
        setStats(dashRes.data);
        setAllEvents(eventsRes.data);
      } catch (err) {
        setError('Failed to load system reports data.');
      } finally {
        setLoading(false);
      }
    };

    fetchReportsData();
  }, []);

  const handleExportCSV = () => {
    alert('Generating & Downloading Institutional Summary Report (CSV)...');
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.75rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2>System Reports & Analytics</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginTop: '0.2rem' }}>
            Comprehensive institutional stats on events, registrations, and engagement.
          </p>
        </div>
        <button onClick={handleExportCSV} className="btn btn-primary btn-sm">
          <Download size={14} /> Export Report (CSV)
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="spinner-container">
          <div className="spinner"></div>
        </div>
      ) : (
        <>
          {/* Summary Cards */}
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon">
                <CalendarDays size={20} />
              </div>
              <div>
                <div className="stat-number">{stats.totalEvents}</div>
                <div className="stat-label">Total Events</div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon">
                <Users size={20} />
              </div>
              <div>
                <div className="stat-number">{stats.totalStudents}</div>
                <div className="stat-label">Registered Students</div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon">
                <ClipboardList size={20} />
              </div>
              <div>
                <div className="stat-number">{stats.totalRegistrations}</div>
                <div className="stat-label">Total Registrations</div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon">
                <BarChart3 size={20} />
              </div>
              <div>
                <div className="stat-number">
                  {stats.totalEvents > 0 ? (stats.totalRegistrations / stats.totalEvents).toFixed(1) : 0}
                </div>
                <div className="stat-label">Avg Reg / Event</div>
              </div>
            </div>
          </div>

          {/* Detailed Event Analytics Table */}
          <div style={{ marginTop: '1.5rem' }}>
            <h3>Event Engagement Breakdown</h3>
            <div className="table-container" style={{ marginTop: '0.75rem' }}>
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Event Title</th>
                    <th>Category</th>
                    <th>Date</th>
                    <th>Capacity</th>
                    <th>Total Registrations</th>
                    <th>Fill Rate</th>
                  </tr>
                </thead>
                <tbody>
                  {allEvents.map((evt) => {
                    const fillPercentage = Math.min(100, Math.round(((evt.totalRegistrations || 0) / (evt.capacity || 1)) * 100));
                    return (
                      <tr key={evt._id}>
                        <td style={{ fontWeight: 600 }}>{evt.title}</td>
                        <td><span className="category-badge">{evt.category}</span></td>
                        <td>{new Date(evt.date).toLocaleDateString()}</td>
                        <td>{evt.capacity}</td>
                        <td><strong>{evt.totalRegistrations}</strong></td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <div style={{ flex: 1, height: '6px', backgroundColor: '#D9DEDA', borderRadius: '3px', overflow: 'hidden', minWidth: '60px' }}>
                              <div style={{ width: `${fillPercentage}%`, height: '100%', backgroundColor: 'var(--primary)' }}></div>
                            </div>
                            <span style={{ fontSize: '0.78rem', fontWeight: 600 }}>{fillPercentage}%</span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Reports;
