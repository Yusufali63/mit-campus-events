import React from 'react';
import { Link } from 'react-router-dom';
import { GraduationCap } from 'lucide-react';

export default function PublicLayout({ children }) {
  return (
    <div className="auth-page">
      <header className="public-header">
        <Link to="/login" className="public-brand">
          <div className="brand-mark" style={{ width: 34, height: 34 }}>
            <GraduationCap size={19} />
          </div>
          <div>
            <div className="public-brand-text">MIT College</div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
              Campus Event Management System
            </div>
          </div>
        </Link>

        <nav className="public-nav" style={{ flexWrap: 'wrap' }}>
          <Link to="/about" className="btn btn-ghost btn-sm">
            About
          </Link>
          <Link to="/login" className="btn btn-secondary btn-sm">
            Sign In
          </Link>
          <Link to="/register" className="btn btn-purple btn-sm">
            Student Register
          </Link>
          <Link to="/register-organizer" className="btn btn-primary btn-sm">
            Organizer Register
          </Link>
        </nav>
      </header>

      <main style={{ flex: 1 }}>{children}</main>
    </div>
  );
}
