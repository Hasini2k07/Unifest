import React, { useState, useRef, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Menu, ChevronDown, User, LogOut } from 'lucide-react';

const TopHeader = ({ toggleMobileSidebar }) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Compute Page Title based on route
  const getPageTitle = () => {
    const path = location.pathname;
    if (path === '/') return 'Home';
    if (path === '/events') return 'Upcoming Events';
    if (path.startsWith('/events/')) return 'Event Details';
    if (path === '/student-dashboard') return 'Dashboard';
    if (path === '/my-registrations') return 'My Registrations';
    if (path === '/feedback') return 'Feedback';
    if (path === '/admin-dashboard') return 'Admin Dashboard';
    if (path === '/admin/manage-events') return 'Manage Events';
    if (path === '/admin/add-event') return 'Add Event';
    if (path.startsWith('/admin/edit-event/')) return 'Edit Event';
    if (path.includes('/participants')) return 'Event Participants';
    if (path === '/admin/feedback') return 'Feedback Management';
    if (path === '/profile') return 'My Profile';
    if (path === '/login') return 'Login';
    if (path === '/register') return 'Register';
    return 'College Events';
  };

  const getInitials = (name) => {
    if (!name) return 'U';
    return name
      .split(' ')
      .map((part) => part[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const handleLogout = () => {
    setDropdownOpen(false);
    logout();
    navigate('/login');
  };

  return (
    <header className="top-header">
      <div className="header-left">
        <button onClick={toggleMobileSidebar} className="mobile-menu-btn" title="Toggle Sidebar">
          <Menu size={20} />
        </button>
        <h1 className="header-page-title">{getPageTitle()}</h1>
      </div>

      <div className="header-right">
        {user ? (
          <div className="profile-dropdown-container" ref={dropdownRef}>
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="header-profile-trigger"
            >
              <div className="user-avatar" style={{ width: 28, height: 28, fontSize: '0.78rem' }}>
                {getInitials(user.name)}
              </div>
              <span>{user.name}</span>
              <ChevronDown size={14} style={{ color: 'var(--text-muted)' }} />
            </button>

            {dropdownOpen && (
              <div className="profile-menu">
                <Link
                  to="/profile"
                  onClick={() => setDropdownOpen(false)}
                  className="profile-menu-item"
                >
                  <User size={15} />
                  <span>My Profile</span>
                </Link>
                <button onClick={handleLogout} className="profile-menu-item logout">
                  <LogOut size={15} />
                  <span>Logout</span>
                </button>
              </div>
            )}
          </div>
        ) : (
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <Link to="/login" className="btn btn-secondary btn-sm">
              Login
            </Link>
            <Link to="/register" className="btn btn-primary btn-sm">
              Register
            </Link>
          </div>
        )}
      </div>
    </header>
  );
};

export default TopHeader;
