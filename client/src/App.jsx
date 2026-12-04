import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import AdminRoute from './components/AdminRoute';

import Events from './pages/Events';
import EventDetails from './pages/EventDetails';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import Settings from './pages/Settings';
import Certificates from './pages/Certificates';
import Reports from './pages/Reports';

import StudentDashboard from './pages/StudentDashboard';
import StudentUpcomingEvents from './pages/StudentUpcomingEvents';
import MyRegistrations from './pages/MyRegistrations';
import StudentFeedback from './pages/StudentFeedback';

import AdminDashboard from './pages/AdminDashboard';
import AdminUpcomingEvents from './pages/AdminUpcomingEvents';
import ManageEvents from './pages/ManageEvents';
import AddEvent from './pages/AddEvent';
import EditEvent from './pages/EditEvent';
import ViewParticipants from './pages/ViewParticipants';
import AdminFeedback from './pages/AdminFeedback';

// Home / Root Redirect helper
const HomeRedirect = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="spinner-container">
        <div className="spinner"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return user.role === 'admin' ? (
    <Navigate to="/admin-dashboard" replace />
  ) : (
    <Navigate to="/student-dashboard" replace />
  );
};

// Login Route Guard helper (prevents logged in users from viewing login screen again)
const LoginGuard = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="spinner-container">
        <div className="spinner"></div>
      </div>
    );
  }

  if (user) {
    return user.role === 'admin' ? (
      <Navigate to="/admin-dashboard" replace />
    ) : (
      <Navigate to="/student-dashboard" replace />
    );
  }

  return <Login />;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route element={<Layout />}>
            {/* Root & Auth Routes */}
            <Route path="/" element={<HomeRedirect />} />
            <Route path="/login" element={<LoginGuard />} />
            <Route path="/register" element={<Register />} />

            {/* Protected Shared & Student Routes */}
            <Route element={<ProtectedRoute />}>
              <Route path="/student-dashboard" element={<StudentDashboard />} />
              <Route path="/events" element={<Events />} />
              <Route path="/events/:id" element={<EventDetails />} />
              <Route path="/student/upcoming-events" element={<StudentUpcomingEvents />} />
              <Route path="/upcoming-events" element={<StudentUpcomingEvents />} />
              <Route path="/my-registrations" element={<MyRegistrations />} />
              <Route path="/feedback" element={<StudentFeedback />} />
              <Route path="/certificates" element={<Certificates />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/settings" element={<Settings />} />
            </Route>

            {/* Protected Admin Routes */}
            <Route element={<AdminRoute />}>
              <Route path="/admin-dashboard" element={<AdminDashboard />} />
              <Route path="/admin/upcoming-events" element={<AdminUpcomingEvents />} />
              <Route path="/admin/manage-events" element={<ManageEvents />} />
              <Route path="/admin/add-event" element={<AddEvent />} />
              <Route path="/admin/edit-event/:id" element={<EditEvent />} />
              <Route path="/admin/participants" element={<ManageEvents />} />
              <Route path="/admin/events/:eventId/participants" element={<ViewParticipants />} />
              <Route path="/admin/feedback" element={<AdminFeedback />} />
              <Route path="/admin/reports" element={<Reports />} />
            </Route>

            {/* Fallback Catch-all Route */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
