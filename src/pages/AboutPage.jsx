import React from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  Calendar,
  CheckCircle2,
  Compass,
  GraduationCap,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import DashboardLayout from '../layouts/DashboardLayout';
import PublicLayout from '../layouts/PublicLayout';

function AboutContent({ isAuthenticated, eventsCount, usersCount }) {
  const pillars = [
    {
      icon: Compass,
      title: 'Centralized Event Discovery',
      desc: 'Students can browse all technical fests, workshops, seminars, sports tournaments, and cultural programs across MIT College from one unified calendar.',
    },
    {
      icon: Calendar,
      title: 'Conflict-Free Seat Management',
      desc: 'Automated capacity tracking prevents overbooking, blocks duplicate registrations, and closes expired events automatically.',
    },
    {
      icon: Users,
      title: 'Streamlined Faculty Coordination',
      desc: 'Department organizers and club mentors can launch events, update venue schedules, and manage live participant rosters without spreadsheets.',
    },
    {
      icon: ShieldCheck,
      title: 'Administrative Governance',
      desc: 'Campus administrators review submitted events before publication, monitor registration trends, and maintain institutional oversight.',
    },
  ];

  return (
    <div style={{ maxWidth: 1080, margin: isAuthenticated ? 0 : '32px auto', padding: isAuthenticated ? 0 : '0 24px 48px' }}>
      <div className="hero-banner" style={{ marginBottom: 26 }}>
        <div>
          <span
            className="badge"
            style={{
              backgroundColor: 'rgba(124, 58, 237, 0.25)',
              color: '#ddd6fe',
              marginBottom: 12,
            }}
          >
            About MIT College Event Platform
          </span>
          <h2>Connecting Campus Communities Through Organized Experiences</h2>
          <p>
            The MIT College Campus Event Management System (CEMS) is a unified digital platform
            designed to modernize how academic, technical, cultural, and athletic events are
            discovered, approved, and attended across campus.
          </p>
        </div>
        <div>
          <Link
            to={isAuthenticated ? '/explore' : '/login'}
            className="btn btn-purple btn-lg"
          >
            {isAuthenticated ? 'Explore Campus Events' : 'Sign In to Portal'}
          </Link>
        </div>
      </div>

      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
        <div className="stat-card">
          <div>
            <div className="stat-label">Active Campus Events</div>
            <div className="stat-value">{eventsCount}</div>
            <div className="stat-sub">Across 9 academic & club categories</div>
          </div>
          <div className="stat-icon navy">
            <Calendar size={21} />
          </div>
        </div>
        <div className="stat-card">
          <div>
            <div className="stat-label">Registered Members</div>
            <div className="stat-value">{usersCount}</div>
            <div className="stat-sub">Students, faculty organizers & staff</div>
          </div>
          <div className="stat-icon purple">
            <GraduationCap size={21} />
          </div>
        </div>
        <div className="stat-card">
          <div>
            <div className="stat-label">Role-Based Workflows</div>
            <div className="stat-value">3</div>
            <div className="stat-sub">Student, Organizer & Administrator</div>
          </div>
          <div className="stat-icon green">
            <Award size={21} />
          </div>
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
          gap: 18,
          marginBottom: 26,
        }}
        className="about-grid"
      >
        {pillars.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="card">
              <div className="card-body" style={{ display: 'flex', gap: 16 }}>
                <div className="stat-icon purple">
                  <Icon size={20} />
                </div>
                <div>
                  <h3 style={{ fontSize: '1.02rem', marginBottom: 6 }}>{item.title}</h3>
                  <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>{item.desc}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Key Benefits for MIT College Students</h2>
        </div>
        <div className="card-body">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
              gap: 14,
            }}
            className="about-grid"
          >
            {[
              'Never miss departmental workshops, hackathons, or inter-college tournaments.',
              'One-click registration and hassle-free cancellation directly from your dashboard.',
              'Real-time visibility into remaining seats, venues, and faculty coordinators.',
              'Dedicated personal event history tracking upcoming commitments and past attendance.',
              'Smart category filtering and personalized recommendations matched to your department.',
              'Verified campus events approved by the MIT Office of Student Affairs.',
            ].map((benefit) => (
              <div
                key={benefit}
                style={{ display: 'flex', alignItems: 'flex-start', gap: 10, fontSize: '0.9rem' }}
              >
                <CheckCircle2
                  size={18}
                  color="var(--success-600)"
                  style={{ flexShrink: 0, marginTop: 2 }}
                />
                <span>{benefit}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 720px) {
          .about-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
}

export default function AboutPage() {
  const { currentUser, events, users } = useApp();

  if (currentUser) {
    return (
      <DashboardLayout
        title="About MIT Event Portal"
        subtitle="Platform mission, architecture, and student benefits"
      >
        <AboutContent
          isAuthenticated
          eventsCount={events.filter((e) => e.approvalStatus === 'approved').length}
          usersCount={users.length}
        />
      </DashboardLayout>
    );
  }

  return (
    <PublicLayout>
      <AboutContent
        isAuthenticated={false}
        eventsCount={events.filter((e) => e.approvalStatus === 'approved').length}
        usersCount={users.length}
      />
    </PublicLayout>
  );
}
