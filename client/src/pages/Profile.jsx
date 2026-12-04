import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { changePassword } from '../services/api';
import { User, Mail, Shield, Key, AlertCircle, CheckCircle2, Edit2, Lock } from 'lucide-react';

const Profile = () => {
  const { user, updateProfile } = useAuth();

  // Profile Edit State
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileName, setProfileName] = useState(user?.name || '');
  const [profileEmail, setProfileEmail] = useState(user?.email || '');
  const [profileError, setProfileError] = useState('');
  const [profileSuccess, setProfileSuccess] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  // Password Change State
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  if (!user) {
    return (
      <div className="empty-state">
        <h3>User not authenticated</h3>
      </div>
    );
  }

  const getInitials = (name) => {
    if (!name) return 'U';
    return name
      .split(' ')
      .map((part) => part[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  // Handle Edit Profile Save
  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setProfileError('');
    setProfileSuccess('');

    if (!profileName || profileName.trim().length === 0) {
      setProfileError('Full Name cannot be empty.');
      return;
    }

    if (!profileEmail || profileEmail.trim().length === 0) {
      setProfileError('Email address cannot be empty.');
      return;
    }

    // Basic email format check
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(profileEmail.trim())) {
      setProfileError('Please enter a valid email address.');
      return;
    }

    try {
      setSavingProfile(true);
      const res = await updateProfile({
        name: profileName.trim(),
        email: profileEmail.trim()
      });

      setProfileSuccess(res.message || 'Profile updated successfully.');
      setIsEditingProfile(false);
    } catch (err) {
      setProfileError(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleCancelProfileEdit = () => {
    setIsEditingProfile(false);
    setProfileName(user.name);
    setProfileEmail(user.email);
    setProfileError('');
  };

  // Handle Password Change Save
  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordSuccess('');

    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordError('Please fill in all password fields.');
      return;
    }

    if (newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError('New passwords do not match.');
      return;
    }

    try {
      setSavingPassword(true);
      const res = await changePassword({
        currentPassword,
        newPassword,
        confirmPassword
      });

      setPasswordSuccess(res.data?.message || 'Password changed successfully.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setIsChangingPassword(false);
    } catch (err) {
      setPasswordError(err.response?.data?.message || 'Failed to change password.');
    } finally {
      setSavingPassword(false);
    }
  };

  const handleCancelPasswordChange = () => {
    setIsChangingPassword(false);
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setPasswordError('');
  };

  return (
    <div style={{ maxWidth: '680px', margin: '0 auto' }}>
      
      {/* SECTION 1: PROFILE INFORMATION */}
      <div className="card" style={{ padding: '1.75rem', marginBottom: '1.75rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.75rem' }}>
          <h2>Profile Information</h2>
          {!isEditingProfile && (
            <button
              onClick={() => {
                setIsEditingProfile(true);
                setProfileName(user.name);
                setProfileEmail(user.email);
                setProfileError('');
                setProfileSuccess('');
              }}
              className="btn btn-secondary btn-sm"
            >
              <Edit2 size={14} /> Edit Profile
            </button>
          )}
        </div>

        {profileSuccess && (
          <div className="alert alert-success">
            <CheckCircle2 size={16} /> {profileSuccess}
          </div>
        )}

        {profileError && (
          <div className="alert alert-error">
            <AlertCircle size={16} /> {profileError}
          </div>
        )}

        {/* Profile Card / Form */}
        <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'flex-start', flexWrap: 'wrap' }}>
          <div
            className="user-avatar"
            style={{
              width: 64,
              height: 64,
              fontSize: '1.5rem',
              flexShrink: 0,
              boxShadow: '0 4px 10px rgba(59, 130, 246, 0.25)'
            }}
          >
            {getInitials(user.name)}
          </div>

          <div style={{ flex: 1, minWidth: '240px' }}>
            {!isEditingProfile ? (
              /* View Mode */
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <User size={16} style={{ color: 'var(--primary)' }} />
                  <div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Full Name</div>
                    <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>{user.name}</div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <Mail size={16} style={{ color: 'var(--primary)' }} />
                  <div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Email Address</div>
                    <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>{user.email}</div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <Shield size={16} style={{ color: 'var(--primary)' }} />
                  <div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Account Role</div>
                    <div style={{ fontWeight: 600, fontSize: '0.95rem', textTransform: 'capitalize' }}>
                      {user.role === 'admin' ? 'Administrator' : 'Student'}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              /* Edit Mode Form */
              <form onSubmit={handleSaveProfile}>
                <div className="form-group">
                  <label className="form-label">Full Name *</label>
                  <input
                    type="text"
                    required
                    className="form-input"
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Email Address *</label>
                  <input
                    type="email"
                    required
                    className="form-input"
                    value={profileEmail}
                    onChange={(e) => setProfileEmail(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Account Role (Read-only)</label>
                  <input
                    type="text"
                    disabled
                    className="form-input"
                    style={{ opacity: 0.6, cursor: 'not-allowed', textTransform: 'capitalize' }}
                    value={user.role === 'admin' ? 'Administrator' : 'Student'}
                  />
                </div>

                <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.25rem' }}>
                  <button type="submit" disabled={savingProfile} className="btn btn-primary btn-sm">
                    {savingProfile ? 'Saving...' : 'Save Changes'}
                  </button>
                  <button
                    type="button"
                    onClick={handleCancelProfileEdit}
                    disabled={savingProfile}
                    className="btn btn-secondary btn-sm"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* SECTION 2: SECURITY & PASSWORD CHANGE */}
      <div className="card" style={{ padding: '1.75rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.75rem' }}>
          <h2>Security</h2>
          {!isChangingPassword && (
            <button
              onClick={() => {
                setIsChangingPassword(true);
                setPasswordError('');
                setPasswordSuccess('');
              }}
              className="btn btn-secondary btn-sm"
            >
              <Lock size={14} /> Change Password
            </button>
          )}
        </div>

        {passwordSuccess && (
          <div className="alert alert-success">
            <CheckCircle2 size={16} /> {passwordSuccess}
          </div>
        )}

        {passwordError && (
          <div className="alert alert-error">
            <AlertCircle size={16} /> {passwordError}
          </div>
        )}

        {!isChangingPassword ? (
          /* Security Info View */
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
              <Key size={18} style={{ color: 'var(--primary)' }} />
              <strong style={{ fontSize: '0.95rem' }}>Password Settings</strong>
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
              Keep your account secure by regularly updating your password.
            </p>
          </div>
        ) : (
          /* Change Password Form */
          <form onSubmit={handleChangePassword}>
            <div className="form-group">
              <label className="form-label">Current Password *</label>
              <input
                type="password"
                required
                className="form-input"
                placeholder="Enter current password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">New Password * (min 6 characters)</label>
              <input
                type="password"
                required
                minLength={6}
                className="form-input"
                placeholder="Enter new password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Confirm New Password *</label>
              <input
                type="password"
                required
                minLength={6}
                className="form-input"
                placeholder="Confirm new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.25rem' }}>
              <button type="submit" disabled={savingPassword} className="btn btn-primary btn-sm">
                {savingPassword ? 'Updating...' : 'Update Password'}
              </button>
              <button
                type="button"
                onClick={handleCancelPasswordChange}
                disabled={savingPassword}
                className="btn btn-secondary btn-sm"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default Profile;
