import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { GraduationCap, LogOut, User } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="nav-container">
        <Link to="/" className="nav-brand">
          <GraduationCap size={24} className="nav-brand-accent" />
          <span>College Events</span>
        </Link>

        <ul className="nav-links">
          <li>
            <NavLink to="/" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
              Home
            </NavLink>
          </li>
          <li>
            <NavLink to="/events" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
              Events
            </NavLink>
          </li>

          {user && user.role === 'student' && (
            <>
              <li>
                <NavLink to="/student-dashboard" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
                  Dashboard
                </NavLink>
              </li>
              <li>
                <NavLink to="/my-registrations" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
                  My Registrations
                </NavLink>
              </li>
            </>
          )}

          {user && user.role === 'admin' && (
            <>
              <li>
                <NavLink to="/admin-dashboard" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
                  Dashboard
                </NavLink>
              </li>
              <li>
                <NavLink to="/admin/manage-events" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
                  Manage Events
                </NavLink>
              </li>
            </>
          )}

          {!user ? (
            <>
              <li>
                <Link to="/login" className="btn btn-secondary btn-sm">
                  Login
                </Link>
              </li>
              <li>
                <Link to="/register" className="btn btn-primary btn-sm">
                  Register
                </Link>
              </li>
            </>
          ) : (
            <li style={{ display: 'flex', items: 'center', gap: '0.75rem' }}>
              <div className="user-badge">
                <User size={14} />
                <span>{user.name}</span>
                <span className={`role-pill ${user.role}`}>{user.role}</span>
              </div>
              <button onClick={handleLogout} className="btn btn-secondary btn-sm" title="Logout">
                <LogOut size={14} />
                Logout
              </button>
            </li>
          )}
        </ul>
      </div>
    </nav>
  );
};

export default Navbar;
