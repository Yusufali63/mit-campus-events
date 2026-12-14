import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { AlertCircle, Briefcase, Eye, EyeOff } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DEPARTMENTS } from '../data/mockData';
import PublicLayout from '../layouts/PublicLayout';

const ORGANIZER_UNITS = [
  ...DEPARTMENTS,
  'Department of Athletics',
  'Student Clubs & Societies',
  'Office of Student Affairs',
];

export default function OrganizerRegisterPage() {
  const { currentUser, registerOrganizer } = useApp();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    facultyId: '',
    email: '',
    department: ORGANIZER_UNITS[0],
    designation: 'Faculty Coordinator',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');

  if (currentUser) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const validate = () => {
    const next = {};
    if (!form.name.trim() || form.name.trim().length < 3) {
      next.name = 'Please enter your full name (at least 3 characters).';
    }
    if (!form.facultyId.trim() || form.facultyId.trim().length < 4) {
      next.facultyId = 'Please enter a valid Faculty or Staff ID (e.g., FAC-MIT-305).';
    }
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Please enter a valid college email address.';
    }
    if (!form.department) {
      next.department = 'Please select your department or organizing unit.';
    }
    if (!form.password || form.password.length < 6) {
      next.password = 'Password must be at least 6 characters.';
    }
    if (form.confirmPassword !== form.password) {
      next.confirmPassword = 'Passwords do not match.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitError('');
    if (!validate()) return;

    const result = registerOrganizer(form);
    if (!result.ok) {
      setSubmitError(result.message);
      return;
    }
    navigate('/dashboard');
  };

  return (
    <PublicLayout>
      <div style={{ maxWidth: 640, margin: '34px auto', padding: '0 20px' }}>
        <div className="auth-form-card">
          <div style={{ marginBottom: 24 }}>
            <span className="badge badge-navy" style={{ marginBottom: 10 }}>
              Faculty & Club Organizer Onboarding
            </span>
            <h1 style={{ fontSize: '1.5rem', marginBottom: 6 }}>
              Create an Organizer Account
            </h1>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
              Register as a faculty coordinator or club organizer at MIT College to submit events,
              manage seat capacities, and track student participants.
            </p>
          </div>

          {submitError && (
            <div
              role="alert"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                backgroundColor: 'var(--danger-100)',
                color: 'var(--danger-700)',
                padding: '11px 14px',
                borderRadius: 'var(--radius-md)',
                fontSize: '0.85rem',
                fontWeight: 500,
                marginBottom: 18,
              }}
            >
              <AlertCircle size={17} />
              <span>{submitError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label" htmlFor="org-name">
                  Full Name
                </label>
                <input
                  id="org-name"
                  type="text"
                  className={`form-control ${errors.name ? 'error' : ''}`}
                  placeholder="e.g. Suman Maharjan"
                  value={form.name}
                  onChange={(e) => handleChange('name', e.target.value)}
                />
                {errors.name && <span className="form-error">{errors.name}</span>}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="org-faculty-id">
                  Faculty / Staff ID
                </label>
                <input
                  id="org-faculty-id"
                  type="text"
                  className={`form-control ${errors.facultyId ? 'error' : ''}`}
                  placeholder="FAC-MIT-305"
                  value={form.facultyId}
                  onChange={(e) => handleChange('facultyId', e.target.value)}
                />
                {errors.facultyId && <span className="form-error">{errors.facultyId}</span>}
              </div>
            </div>

            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label" htmlFor="org-email">
                  College Email Address
                </label>
                <input
                  id="org-email"
                  type="email"
                  className={`form-control ${errors.email ? 'error' : ''}`}
                  placeholder="suman.maharjan@mit.edu"
                  value={form.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                />
                {errors.email && <span className="form-error">{errors.email}</span>}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="org-designation">
                  Role / Designation
                </label>
                <select
                  id="org-designation"
                  className="form-control"
                  value={form.designation}
                  onChange={(e) => handleChange('designation', e.target.value)}
                >
                  <option value="Faculty Coordinator">Faculty Coordinator</option>
                  <option value="Department Lecturer">Department Lecturer</option>
                  <option value="Club President / Lead">Club President / Lead</option>
                  <option value="Sports & Athletics Director">Sports & Athletics Director</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="org-dept">
                Department / Organizing Unit
              </label>
              <select
                id="org-dept"
                className={`form-control ${errors.department ? 'error' : ''}`}
                value={form.department}
                onChange={(e) => handleChange('department', e.target.value)}
              >
                {ORGANIZER_UNITS.map((unit) => (
                  <option key={unit} value={unit}>
                    {unit}
                  </option>
                ))}
              </select>
              {errors.department && <span className="form-error">{errors.department}</span>}
            </div>

            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label" htmlFor="org-password">
                  Password
                </label>
                <div className="password-input-wrap">
                  <input
                    id="org-password"
                    type={showPassword ? 'text' : 'password'}
                    className={`form-control ${errors.password ? 'error' : ''}`}
                    placeholder="Min. 6 characters"
                    value={form.password}
                    onChange={(e) => handleChange('password', e.target.value)}
                  />
                  <button
                    type="button"
                    className="password-toggle-btn"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
                {errors.password && <span className="form-error">{errors.password}</span>}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="org-confirm">
                  Confirm Password
                </label>
                <input
                  id="org-confirm"
                  type={showPassword ? 'text' : 'password'}
                  className={`form-control ${errors.confirmPassword ? 'error' : ''}`}
                  placeholder="Re-enter password"
                  value={form.confirmPassword}
                  onChange={(e) => handleChange('confirmPassword', e.target.value)}
                />
                {errors.confirmPassword && (
                  <span className="form-error">{errors.confirmPassword}</span>
                )}
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-lg"
              style={{ width: '100%', marginTop: 8 }}
            >
              <Briefcase size={18} />
              Register as Organizer
            </button>
          </form>

          <div
            style={{
              marginTop: 20,
              paddingTop: 18,
              borderTop: '1px solid var(--border-color)',
              textAlign: 'center',
              fontSize: '0.86rem',
              color: 'var(--text-secondary)',
              display: 'flex',
              flexDirection: 'column',
              gap: 6,
            }}
          >
            <div>
              Are you a student?{' '}
              <Link to="/register" style={{ color: 'var(--purple-600)', fontWeight: 600 }}>
                Student Registration
              </Link>
            </div>
            <div>
              Already have an account?{' '}
              <Link to="/login" style={{ color: 'var(--navy-800)', fontWeight: 600 }}>
                Sign in here
              </Link>
            </div>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
