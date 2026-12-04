import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Sidebar from './Sidebar';
import TopHeader from './TopHeader';

const Layout = () => {
  const { user, loading } = useAuth();
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  if (loading) {
    return (
      <div className="spinner-container">
        <div className="spinner"></div>
      </div>
    );
  }

  // Unauthenticated view: Render ONLY the child route (Login page) without Sidebar or TopHeader
  if (!user) {
    return <Outlet />;
  }

  const toggleMobileSidebar = () => {
    setIsMobileOpen((prev) => !prev);
  };

  const closeMobileSidebar = () => {
    setIsMobileOpen(false);
  };

  return (
    <div className="layout-container">
      <Sidebar isMobileOpen={isMobileOpen} closeMobileSidebar={closeMobileSidebar} />

      <div className="main-wrapper">
        <TopHeader toggleMobileSidebar={toggleMobileSidebar} />
        
        <main className="content-area">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;
