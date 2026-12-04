import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  GraduationCap,
  LayoutDashboard,
  CalendarDays,
  CalendarCheck,
  ClipboardList,
  MessageSquare,
  User,
  Settings,
  LogOut,
  PlusCircle,
  Users,
  Home,
  LogIn,
  UserPlus
} from 'lucide-react';

const Sidebar = ({ isMobileOpen, closeMobileSidebar }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    if (closeMobileSidebar) closeMobileSidebar();
    navigate('/login');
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

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {isMobileOpen && (
        <div className="sidebar-overlay" onClick={closeMobileSidebar}></div>
      )}

      <aside className={`sidebar ${isMobileOpen ? 'mobile-open' : ''}`}>
        {/* Top Branding */}
        <div className="sidebar-header">
          <GraduationCap size={26} color="#4CAF50" />
          <span className="sidebar-brand-title">College Events</span>
        </div>

        {/* Logged In User Info Badge */}
        {user && (
          <div className="sidebar-user-card">
            <div className="user-avatar">{getInitials(user.name)}</div>
            <div className="user-info">
              <span className="user-name">{user.name}</span>
              <span className="user-role-tag">
                {user.role === 'admin' ? 'Administrator' : 'Student'}
              </span>
            </div>
          </div>
        )}

        {/* Navigation Items */}
        <nav className="sidebar-nav">
          {!user ? (
            /* Public / Guest Navigation */
            <>
              <NavLink
                to="/"
                onClick={closeMobileSidebar}
                className={({ isActive }) => (isActive ? 'sidebar-link active' : 'sidebar-link')}
              >
                <Home size={18} />
                <span>Home</span>
              </NavLink>
              <NavLink
                to="/events"
                onClick={closeMobileSidebar}
                className={({ isActive }) => (isActive ? 'sidebar-link active' : 'sidebar-link')}
              >
                <CalendarDays size={18} />
                <span>Upcoming Events</span>
              </NavLink>
              <NavLink
                to="/login"
                onClick={closeMobileSidebar}
                className={({ isActive }) => (isActive ? 'sidebar-link active' : 'sidebar-link')}
              >
                <LogIn size={18} />
                <span>Login</span>
              </NavLink>
              <NavLink
                to="/register"
                onClick={closeMobileSidebar}
                className={({ isActive }) => (isActive ? 'sidebar-link active' : 'sidebar-link')}
              >
                <UserPlus size={18} />
                <span>Register</span>
              </NavLink>
            </>
          ) : user.role === 'student' ? (
            /* Student Navigation */
            <>
              <NavLink
                to="/student-dashboard"
                onClick={closeMobileSidebar}
                className={({ isActive }) => (isActive ? 'sidebar-link active' : 'sidebar-link')}
              >
                <LayoutDashboard size={18} />
                <span>Dashboard</span>
              </NavLink>
              <NavLink
                to="/events"
                onClick={closeMobileSidebar}
                className={({ isActive }) => (isActive ? 'sidebar-link active' : 'sidebar-link')}
              >
                <CalendarCheck size={18} />
                <span>Upcoming Events</span>
              </NavLink>
              <NavLink
                to="/my-registrations"
                onClick={closeMobileSidebar}
                className={({ isActive }) => (isActive ? 'sidebar-link active' : 'sidebar-link')}
              >
                <ClipboardList size={18} />
                <span>My Registrations</span>
              </NavLink>
              <NavLink
                to="/feedback"
                onClick={closeMobileSidebar}
                className={({ isActive }) => (isActive ? 'sidebar-link active' : 'sidebar-link')}
              >
                <MessageSquare size={18} />
                <span>Feedback</span>
              </NavLink>
              <NavLink
                to="/profile"
                onClick={closeMobileSidebar}
                className={({ isActive }) => (isActive ? 'sidebar-link active' : 'sidebar-link')}
              >
                <User size={18} />
                <span>Profile</span>
              </NavLink>
              <NavLink
                to="/profile"
                onClick={closeMobileSidebar}
                className={({ isActive }) => (isActive ? 'sidebar-link active' : 'sidebar-link')}
              >
                <Settings size={18} />
                <span>Settings</span>
              </NavLink>
            </>
          ) : (
            /* Admin Navigation */
            <>
              <NavLink
                to="/admin-dashboard"
                onClick={closeMobileSidebar}
                className={({ isActive }) => (isActive ? 'sidebar-link active' : 'sidebar-link')}
              >
                <LayoutDashboard size={18} />
                <span>Dashboard</span>
              </NavLink>
              <NavLink
                to="/admin/upcoming-events"
                onClick={closeMobileSidebar}
                className={({ isActive }) => (isActive ? 'sidebar-link active' : 'sidebar-link')}
              >
                <CalendarCheck size={18} />
                <span>Upcoming Events</span>
              </NavLink>
              <NavLink
                to="/admin/manage-events"
                onClick={closeMobileSidebar}
                className={({ isActive }) => (isActive ? 'sidebar-link active' : 'sidebar-link')}
              >
                <CalendarDays size={18} />
                <span>Manage Events</span>
              </NavLink>
              <NavLink
                to="/admin/add-event"
                onClick={closeMobileSidebar}
                className={({ isActive }) => (isActive ? 'sidebar-link active' : 'sidebar-link')}
              >
                <PlusCircle size={18} />
                <span>Add Event</span>
              </NavLink>
              <NavLink
                to="/admin/manage-events"
                onClick={closeMobileSidebar}
                className={({ isActive }) => (isActive ? 'sidebar-link active' : 'sidebar-link')}
              >
                <Users size={18} />
                <span>Participants</span>
              </NavLink>
              <NavLink
                to="/admin/feedback"
                onClick={closeMobileSidebar}
                className={({ isActive }) => (isActive ? 'sidebar-link active' : 'sidebar-link')}
              >
                <MessageSquare size={18} />
                <span>Feedback</span>
              </NavLink>
              <NavLink
                to="/profile"
                onClick={closeMobileSidebar}
                className={({ isActive }) => (isActive ? 'sidebar-link active' : 'sidebar-link')}
              >
                <User size={18} />
                <span>Profile</span>
              </NavLink>
              <NavLink
                to="/profile"
                onClick={closeMobileSidebar}
                className={({ isActive }) => (isActive ? 'sidebar-link active' : 'sidebar-link')}
              >
                <Settings size={18} />
                <span>Settings</span>
              </NavLink>
            </>
          )}
        </nav>

        {/* Sidebar Footer Logout */}
        {user && (
          <div className="sidebar-footer">
            <button onClick={handleLogout} className="sidebar-logout-btn">
              <LogOut size={18} />
              <span>Logout</span>
            </button>
          </div>
        )}
      </aside>
    </>
  );
};

export default Sidebar;
