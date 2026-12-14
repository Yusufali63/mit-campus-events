import React, { useState } from 'react';
import { Save, Shield, User } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DEPARTMENTS } from '../data/mockData';
import DashboardLayout from '../layouts/DashboardLayout';
import { formatTimestamp, getInitials } from '../utils/eventUtils';

export default function ProfilePage() {
  const { currentUser, updateProfile, registrations } = useApp();

  const [form, setForm] = useState({
    name: currentUser?.name || '',
    department: currentUser?.department || DEPARTMENTS[0],
    phone: currentUser?.phone || '',
    bio: currentUser?.bio || '',
    newPassword: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});

  const myRegCount = registrations.filter(
    (r) => r.userId === currentUser?.id && r.status !== 'cancelled'
  ).length;

  const handleSubmit = (e) => {
    e.preventDefault();
    const next = {};
    if (!form.name.trim() || form.name.trim().length < 2) {
      next.name = 'Full name is required.';
    }
    if (form.newPassword) {
      if (form.newPassword.length < 6) {
        next.newPassword = 'New password must be at least 6 characters.';
      }
      if (form.newPassword !== form.confirmPassword) {
        next.confirmPassword = 'Passwords do not match.';
      }
    }
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    updateProfile({
      name: form.name,
      department: form.department,
      phone: form.phone,
      bio: form.bio,
      newPassword: form.newPassword || undefined,
    });
    setForm((prev) => ({ ...prev, newPassword: '', confirmPassword: '' }));
  };

  return (
    <DashboardLayout
      title="My Profile"
      subtitle="Manage your personal information and MIT College account preferences"
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(260px, 340px) 1fr',
          gap: 24,
          alignItems: 'start',
        }}
        className="profile-grid"
      >
        <div className="card">
          <div className="card-body" style={{ textAlign: 'center' }}>
            <div
              className={`user-avatar ${currentUser.role !== 'student' ? 'purple' : ''}`}
              style={{ width: 72, height: 72, fontSize: '1.4rem', margin: '0 auto 14px' }}
            >
              {getInitials(currentUser.name)}
            </div>
            <h2 style={{ fontSize: '1.15rem', marginBottom: 4 }}>{currentUser.name}</h2>
            <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginBottom: 12 }}>
              {currentUser.email}
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginBottom: 18 }}>
              <span className="badge badge-navy" style={{ textTransform: 'capitalize' }}>
                {currentUser.role}
              </span>
              <span className="badge badge-purple">{currentUser.studentId}</span>
            </div>

            <div
              style={{
                borderTop: '1px solid var(--border-color)',
                paddingTop: 16,
                textAlign: 'left',
                fontSize: '0.83rem',
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Department</span>
                <span style={{ fontWeight: 600, textAlign: 'right' }}>
                  {currentUser.department}
                </span>
              </div>
              {currentUser.role === 'student' && (
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Event Registrations</span>
                  <span style={{ fontWeight: 700 }}>{myRegCount}</span>
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Member Since</span>
                <span style={{ fontWeight: 500 }}>
                  {formatTimestamp(currentUser.createdAt).split(',')[0]}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <User size={18} color="var(--navy-800)" />
              <h2 className="card-title">Personal Information</h2>
            </div>
          </div>
          <div className="card-body">
            <form onSubmit={handleSubmit}>
              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label" htmlFor="prof-name">
                    Full Name
                  </label>
                  <input
                    id="prof-name"
                    type="text"
                    className={`form-control ${errors.name ? 'error' : ''}`}
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                  {errors.name && <span className="form-error">{errors.name}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="prof-id">
                    MIT ID
                  </label>
                  <input
                    id="prof-id"
                    type="text"
                    className="form-control"
                    value={currentUser.studentId}
                    disabled
                    style={{ backgroundColor: 'var(--bg-subtle)' }}
                  />
                </div>
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label" htmlFor="prof-dept">
                    Department
                  </label>
                  <select
                    id="prof-dept"
                    className="form-control"
                    value={form.department}
                    onChange={(e) => setForm({ ...form, department: e.target.value })}
                  >
                    {!DEPARTMENTS.includes(form.department) && (
                      <option value={form.department}>{form.department}</option>
                    )}
                    {DEPARTMENTS.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="prof-phone">
                    Phone Number
                  </label>
                  <input
                    id="prof-phone"
                    type="text"
                    className="form-control"
                    placeholder="+1 (555) 000-0000"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="prof-bio">
                  Bio / Interests
                </label>
                <textarea
                  id="prof-bio"
                  className="form-control"
                  rows={3}
                  value={form.bio}
                  onChange={(e) => setForm({ ...form, bio: e.target.value })}
                />
              </div>

              <div
                style={{
                  borderTop: '1px solid var(--border-color)',
                  paddingTop: 18,
                  marginTop: 18,
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    marginBottom: 14,
                    fontWeight: 700,
                    fontSize: '0.92rem',
                  }}
                >
                  <Shield size={16} color="var(--purple-600)" />
                  Change Password (Optional)
                </div>

                <div className="form-grid-2">
                  <div className="form-group">
                    <label className="form-label" htmlFor="prof-new-pass">
                      New Password
                    </label>
                    <input
                      id="prof-new-pass"
                      type="password"
                      className={`form-control ${errors.newPassword ? 'error' : ''}`}
                      placeholder="Leave blank to keep current"
                      value={form.newPassword}
                      onChange={(e) => setForm({ ...form, newPassword: e.target.value })}
                    />
                    {errors.newPassword && (
                      <span className="form-error">{errors.newPassword}</span>
                    )}
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="prof-conf-pass">
                      Confirm New Password
                    </label>
                    <input
                      id="prof-conf-pass"
                      type="password"
                      className={`form-control ${errors.confirmPassword ? 'error' : ''}`}
                      placeholder="Confirm new password"
                      value={form.confirmPassword}
                      onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                    />
                    {errors.confirmPassword && (
                      <span className="form-error">{errors.confirmPassword}</span>
                    )}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 8 }}>
                <button type="submit" className="btn btn-primary">
                  <Save size={16} />
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 860px) {
          .profile-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </DashboardLayout>
  );
}
