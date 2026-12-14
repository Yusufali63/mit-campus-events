import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  BadgeCheck,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import PublicLayout from '../layouts/PublicLayout';

export default function ForgotPasswordPage() {
  const { currentUser, verifyAccountForReset, resetPassword } = useApp();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [mitId, setMitId] = useState('');
  const [verifiedName, setVerifiedName] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');

  if (currentUser) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleVerifySubmit = (e) => {
    e.preventDefault();
    setFormError('');
    const next = {};
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'Please enter a valid college email address.';
    }
    if (!mitId.trim() || mitId.trim().length < 4) {
      next.mitId = 'Please enter your MIT Student, Faculty, or Admin ID.';
    }
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    const res = verifyAccountForReset(email, mitId);
    if (!res.ok) {
      setFormError(res.message);
      return;
    }

    setVerifiedName(res.user.name);
    setStep(2);
  };

  const handleResetSubmit = (e) => {
    e.preventDefault();
    setFormError('');
    const next = {};
    if (!newPassword || newPassword.length < 6) {
      next.newPassword = 'New password must be at least 6 characters.';
    }
    if (confirmPassword !== newPassword) {
      next.confirmPassword = 'Passwords do not match.';
    }
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    const res = resetPassword({ email, mitId, newPassword });
    if (!res.ok) {
      setFormError(res.message);
      return;
    }
    navigate('/login');
  };

  return (
    <PublicLayout>
      <div style={{ maxWidth: 500, margin: '42px auto', padding: '0 20px' }}>
        <div className="auth-form-card">
          <div style={{ marginBottom: 22 }}>
            <Link
              to="/login"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                fontSize: '0.84rem',
                fontWeight: 600,
                color: 'var(--text-secondary)',
                marginBottom: 14,
              }}
            >
              <ArrowLeft size={15} />
              Back to Sign In
            </Link>

            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--purple-100)',
                color: 'var(--purple-700)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 14,
              }}
            >
              <KeyRound size={22} />
            </div>

            <h1 style={{ fontSize: '1.45rem', marginBottom: 6 }}>
              {step === 1 ? 'Forgot your password?' : 'Set a new password'}
            </h1>
            <p style={{ fontSize: '0.89rem', color: 'var(--text-secondary)' }}>
              {step === 1
                ? 'Verify your MIT College email address and institutional ID to reset your password.'
                : `Account verified for ${verifiedName}. Choose a strong new password below.`}
            </p>
          </div>

          {formError && (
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
              <span>{formError}</span>
            </div>
          )}

          {step === 1 ? (
            <form onSubmit={handleVerifySubmit} noValidate>
              <div className="form-group">
                <label className="form-label" htmlFor="fp-email">
                  Registered College Email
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
                    id="fp-email"
                    type="email"
                    className={`form-control ${errors.email ? 'error' : ''}`}
                    style={{ paddingLeft: 38 }}
                    placeholder="name@mit.edu"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errors.email) setErrors((p) => ({ ...p, email: '' }));
                    }}
                  />
                </div>
                {errors.email && <span className="form-error">{errors.email}</span>}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="fp-id">
                  MIT ID (Student / Faculty / Admin ID)
                </label>
                <div style={{ position: 'relative' }}>
                  <BadgeCheck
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
                    id="fp-id"
                    type="text"
                    className={`form-control ${errors.mitId ? 'error' : ''}`}
                    style={{ paddingLeft: 38 }}
                    placeholder="e.g. MIT-2026-0412 or FAC-MIT-108"
                    value={mitId}
                    onChange={(e) => {
                      setMitId(e.target.value);
                      if (errors.mitId) setErrors((p) => ({ ...p, mitId: '' }));
                    }}
                  />
                </div>
                {errors.mitId && <span className="form-error">{errors.mitId}</span>}
              </div>

              <button
                type="submit"
                className="btn btn-primary btn-lg"
                style={{ width: '100%', marginTop: 6 }}
              >
                Verify Account
              </button>
            </form>
          ) : (
            <form onSubmit={handleResetSubmit} noValidate>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  backgroundColor: 'var(--success-100)',
                  color: 'var(--success-700)',
                  padding: '10px 14px',
                  borderRadius: 'var(--radius-md)',
                  fontSize: '0.84rem',
                  fontWeight: 600,
                  marginBottom: 18,
                }}
              >
                <CheckCircle2 size={17} />
                <span>Verified: {email}</span>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="fp-new-pass">
                  New Password
                </label>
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
                    id="fp-new-pass"
                    type={showPassword ? 'text' : 'password'}
                    className={`form-control ${errors.newPassword ? 'error' : ''}`}
                    style={{ paddingLeft: 38 }}
                    placeholder="Min. 6 characters"
                    value={newPassword}
                    onChange={(e) => {
                      setNewPassword(e.target.value);
                      if (errors.newPassword) setErrors((p) => ({ ...p, newPassword: '' }));
                    }}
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
                {errors.newPassword && <span className="form-error">{errors.newPassword}</span>}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="fp-conf-pass">
                  Confirm New Password
                </label>
                <input
                  id="fp-conf-pass"
                  type={showPassword ? 'text' : 'password'}
                  className={`form-control ${errors.confirmPassword ? 'error' : ''}`}
                  placeholder="Re-enter new password"
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    if (errors.confirmPassword) setErrors((p) => ({ ...p, confirmPassword: '' }));
                  }}
                />
                {errors.confirmPassword && (
                  <span className="form-error">{errors.confirmPassword}</span>
                )}
              </div>

              <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    setStep(1);
                    setErrors({});
                    setFormError('');
                  }}
                >
                  Back
                </button>
                <button type="submit" className="btn btn-purple" style={{ flex: 1 }}>
                  Reset Password
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </PublicLayout>
  );
}
