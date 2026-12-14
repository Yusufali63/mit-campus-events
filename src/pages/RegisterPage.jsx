import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { AlertCircle, Eye, EyeOff, UserPlus } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DEPARTMENTS } from '../data/mockData';
import PublicLayout from '../layouts/PublicLayout';

export default function RegisterPage() {
  const { currentUser, registerStudent } = useApp();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    studentId: '',
    email: '',
    department: DEPARTMENTS[0],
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
    if (!form.studentId.trim() || form.studentId.trim().length < 4) {
      next.studentId = 'Please enter a valid MIT Student ID (e.g., MIT-2026-0912).';
    }
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (!form.department) {
      next.department = 'Please select your department.';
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

    const result = registerStudent(form);
    if (!result.ok) {
      setSubmitError(result.message);
      return;
    }
    navigate('/dashboard');
  };

  return (
    <PublicLayout>
      <div style={{ maxWidth: 620, margin: '34px auto', padding: '0 20px' }}>
        <div className="auth-form-card">
          <div style={{ marginBottom: 24 }}>
            <span className="badge badge-purple" style={{ marginBottom: 10 }}>
              Student Onboarding
            </span>
            <h1 style={{ fontSize: '1.5rem', marginBottom: 6 }}>Create your MIT Student Account</h1>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
              Register once to RSVP for technical workshops, cultural nights, and sports
              tournaments across MIT College.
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
                <label className="form-label" htmlFor="reg-name">
                  Full Name
                </label>
                <input
                  id="reg-name"
                  type="text"
                  className={`form-control ${errors.name ? 'error' : ''}`}
                  placeholder="e.g. Aarati Tamang"
                  value={form.name}
                  onChange={(e) => handleChange('name', e.target.value)}
                />
                {errors.name && <span className="form-error">{errors.name}</span>}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="reg-student-id">
                  Student ID
                </label>
                <input
                  id="reg-student-id"
                  type="text"
                  className={`form-control ${errors.studentId ? 'error' : ''}`}
                  placeholder="MIT-2026-0912"
                  value={form.studentId}
                  onChange={(e) => handleChange('studentId', e.target.value)}
                />
                {errors.studentId && <span className="form-error">{errors.studentId}</span>}
              </div>
            </div>

            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label" htmlFor="reg-email">
                  Email Address
                </label>
                <input
                  id="reg-email"
                  type="email"
                  className={`form-control ${errors.email ? 'error' : ''}`}
                  placeholder="aarati.tamang@mit.edu"
                  value={form.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                />
                {errors.email && <span className="form-error">{errors.email}</span>}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="reg-dept">
                  Department
                </label>
                <select
                  id="reg-dept"
                  className={`form-control ${errors.department ? 'error' : ''}`}
                  value={form.department}
                  onChange={(e) => handleChange('department', e.target.value)}
                >
                  {DEPARTMENTS.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
                {errors.department && <span className="form-error">{errors.department}</span>}
              </div>
            </div>

            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label" htmlFor="reg-password">
                  Password
                </label>
                <div className="password-input-wrap">
                  <input
                    id="reg-password"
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
                <label className="form-label" htmlFor="reg-confirm">
                  Confirm Password
                </label>
                <input
                  id="reg-confirm"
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
              className="btn btn-purple btn-lg"
              style={{ width: '100%', marginTop: 8 }}
            >
              <UserPlus size={18} />
              Register as Student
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
              Faculty or club coordinator?{' '}
              <Link to="/register-organizer" style={{ color: 'var(--purple-600)', fontWeight: 600 }}>
                Register as an Organizer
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
