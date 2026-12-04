import React, { useState } from 'react';
import Profile from './Profile';

const Settings = () => {
  return (
    <div>
      <div style={{ marginBottom: '1.5rem' }}>
        <h2>Account Settings</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginTop: '0.2rem' }}>
          Manage your account preferences, update details, and change your password.
        </p>
      </div>

      <Profile />
    </div>
  );
};

export default Settings;
