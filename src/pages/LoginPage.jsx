import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  CalendarCheck,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import PublicLayout from '../layouts/PublicLayout';

export default function LoginPage() {
  const { currentUser, login } = useApp();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [authError, setAuthError] = useState('');

  if (currentUser) {
    return <Navigate to="/dashboard" replace />;
  }

  const validate = () => {
    const next = {};
    if (!email.trim()) {
      next.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'Please enter a valid college email address.';
    }
    if (!password) {
      next.password = 'Password is required.';
    } else if (password.length < 6) {
      next.password = 'Password must be at least 6 characters.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setAuthError('');
    if (!validate()) return;

    const result = login(email, password);
    if (!result.ok) {
      setAuthError(result.message);
      return;
    }
    navigate('/dashboard');
  };

  return (
    <PublicLayout>
      <div className="auth-container">
        <section className="auth-info-panel">
          <div>
            <span
              className="badge"
              style={{
                backgroundColor: 'rgba(124, 58, 237, 0.25)',
                color: '#ddd6fe',
                marginBottom: 18,
              }}
            >
              MIT College Official Portal
            </span>
            <h2>Discover, organize, and manage campus life in one place.</h2>
            <p>
              From technical symposiums and hackathons to sports tournaments and cultural nights,
              MIT College’s event platform connects students, faculty organizers, and campus
              administrators seamlessly.
            </p>

            <div className="auth-highlights">
              <div className="auth-highlight-item">
                <div className="auth-highlight-icon">
                  <CalendarCheck size={16} />
                </div>
                <div>
                  <strong>Instant Event Registration</strong>
                  <div style={{ color: '#94a3b8', fontSize: '0.82rem' }}>
                    Track live seat availability, manage bookings, and view past attendance.
                  </div>
                </div>
              </div>
              <div className="auth-highlight-item">
                <div className="auth-highlight-icon">
                  <Users size={16} />
                </div>
                <div>
                  <strong>Faculty & Club Management</strong>
                  <div style={{ color: '#94a3b8', fontSize: '0.82rem' }}>
                    Publish events, monitor capacity, and manage participant rosters effortlessly.
                  </div>
                </div>
              </div>
              <div className="auth-highlight-item">
                <div className="auth-highlight-icon">
                  <ShieldCheck size={16} />
                </div>
                <div>
                  <strong>Administrative Oversight</strong>
                  <div style={{ color: '#94a3b8', fontSize: '0.82rem' }}>
                    Approve campus submissions, review analytics, and oversee user accounts.
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div
            style={{
              borderTop: '1px solid rgba(255, 255, 255, 0.12)',
              paddingTop: 18,
              fontSize: '0.8rem',
              color: '#94a3b8',
              display: 'flex',
              justifyContent: 'space-between',
              gap: 12,
              flexWrap: 'wrap',
            }}
          >
            <span>Office of Student Affairs · MIT College</span>
            <span>Academic Session 2026–2027</span>
          </div>
        </section>

        <section className="auth-form-card">
          <div style={{ marginBottom: 24 }}>
            <h1 style={{ fontSize: '1.5rem', marginBottom: 6 }}>Sign in to MIT Portal</h1>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
              Enter your MIT College credentials to access your dashboard.
            </p>
          </div>

          {authError && (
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
              <span>{authError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label className="form-label" htmlFor="login-email">
                College Email Address
              </label>
              <div style={{ position: 'relative' }}>
                <Mail
                  size={16}
                  style={{
                    position: 'absolute',
                    left: 12,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--text-muted)',
                  }}
                />
                <input
                  id="login-email"
                  type="email"
                  className={`form-control ${errors.email ? 'error' : ''}`}
                  style={{ paddingLeft: 38 }}
                  placeholder="name@mit.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              {errors.email && <span className="form-error">{errors.email}</span>}
            </div>

            <div className="form-group">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <label className="form-label" htmlFor="login-password">
                  Password
                </label>
                <Link
                  to="/forgot-password"
                  style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--purple-600)' }}
                >
                  Forgot password?
                </Link>
              </div>
              <div className="password-input-wrap">
                <Lock
                  size={16}
                  style={{
                    position: 'absolute',
                    left: 12,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--text-muted)',
                  }}
                />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  className={`form-control ${errors.password ? 'error' : ''}`}
                  style={{ paddingLeft: 38 }}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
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

            <button
              type="submit"
              className="btn btn-primary btn-lg"
              style={{ width: '100%', marginTop: 6 }}
            >
              Sign In
            </button>
          </form>

          <div
            style={{
              marginTop: 22,
              paddingTop: 18,
              borderTop: '1px solid var(--border-color)',
              fontSize: '0.86rem',
              color: 'var(--text-secondary)',
              textAlign: 'center',
              display: 'flex',
              flexDirection: 'column',
              gap: 6,
            }}
          >
            <div>
              New student at MIT College?{' '}
              <Link to="/register" style={{ color: 'var(--purple-600)', fontWeight: 600 }}>
                Student Registration
              </Link>
            </div>
            <div>
              Faculty or club coordinator?{' '}
              <Link to="/register-organizer" style={{ color: 'var(--navy-800)', fontWeight: 600 }}>
                Organizer Registration
              </Link>
            </div>
          </div>
        </section>
      </div>
    </PublicLayout>
  );
}
