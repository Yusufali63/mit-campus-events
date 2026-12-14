import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  CalendarCheck,
  Clock,
  Compass,
  Sparkles,
  Tag,
} from 'lucide-react';
import EventCard from '../components/EventCard';
import StatCard from '../components/StatCard';
import { useApp } from '../context/AppContext';
import { EVENT_CATEGORIES } from '../data/mockData';
import DashboardLayout from '../layouts/DashboardLayout';
import {
  formatEventDate,
  formatEventTime,
  getRegisteredCount,
  isEventFull,
  isEventPast,
} from '../utils/eventUtils';

export default function StudentDashboard() {
  const { currentUser, events, registrations, isUserRegistered } = useApp();

  const approvedEvents = events.filter((e) => e.approvalStatus === 'approved');

  const myRegistrations = registrations.filter(
    (r) => r.userId === currentUser.id && r.status !== 'cancelled'
  );

  const myEvents = myRegistrations
    .map((r) => events.find((e) => e.id === r.eventId))
    .filter(Boolean);

  const myUpcomingEvents = myEvents
    .filter((e) => !isEventPast(e) && e.status !== 'cancelled')
    .sort((a, b) => a.date.localeCompare(b.date));

  const myPastEvents = myEvents.filter((e) => isEventPast(e));

  const upcomingCampusEvents = approvedEvents
    .filter((e) => !isEventPast(e) && e.status !== 'cancelled')
    .sort((a, b) => a.date.localeCompare(b.date));

  const recentlyAddedEvents = [...approvedEvents]
    .filter((e) => !isEventPast(e) && e.status !== 'cancelled')
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 3);

  // Recommend upcoming events the student hasn't registered for yet, preferring matching department/tech/workshops
  const recommendedEvents = upcomingCampusEvents
    .filter((e) => !isUserRegistered(e.id) && !isEventFull(e, registrations) && e.registrationOpen)
    .sort((a, b) => {
      const aMatch =
        a.organizerDepartment === currentUser.department ||
        (currentUser.department.includes('Computer') &&
          (a.category === 'Technology' || a.category === 'Workshop'))
          ? 1
          : 0;
      const bMatch =
        b.organizerDepartment === currentUser.department ||
        (currentUser.department.includes('Computer') &&
          (b.category === 'Technology' || b.category === 'Workshop'))
          ? 1
          : 0;
      if (bMatch !== aMatch) return bMatch - aMatch;
      return getRegisteredCount(b, registrations) - getRegisteredCount(a, registrations);
    })
    .slice(0, 3);

  const categoryCounts = EVENT_CATEGORIES.map((cat) => ({
    name: cat,
    count: upcomingCampusEvents.filter((e) => e.category === cat).length,
  })).filter((c) => c.count > 0);

  return (
    <DashboardLayout
      title="Student Dashboard"
      subtitle={`MIT College · ${currentUser.department}`}
    >
      <div className="hero-banner">
        <div>
          <h2>
            {currentUser.isNewUser
              ? `Welcome to MIT College, ${currentUser.name}!`
              : `Welcome back, ${currentUser.name}`}
          </h2>
          <p>
            Student ID <strong>{currentUser.studentId}</strong> · Stay up to date with upcoming
            MIT College workshops, hackathons, cultural nights, and campus competitions.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Link to="/explore" className="btn btn-purple">
            <Compass size={17} />
            Explore All Events
          </Link>
          <Link
            to="/my-events"
            className="btn btn-secondary"
            style={{ backgroundColor: 'rgba(255,255,255,0.12)', color: '#fff', borderColor: 'rgba(255,255,255,0.2)' }}
          >
            <CalendarCheck size={17} />
            My Registrations
          </Link>
        </div>
      </div>

      <div className="stats-grid">
        <StatCard
          label="Total Registered Events"
          value={myRegistrations.length}
          sub={`${myUpcomingEvents.length} upcoming · ${myPastEvents.length} completed`}
          icon={CalendarCheck}
          tone="purple"
        />
        <StatCard
          label="Upcoming Campus Events"
          value={upcomingCampusEvents.length}
          sub="Open across MIT College"
          icon={Calendar}
          tone="navy"
        />
        <StatCard
          label="Next Registered Event"
          value={myUpcomingEvents[0] ? formatEventDate(myUpcomingEvents[0].date) : 'None'}
          sub={myUpcomingEvents[0] ? myUpcomingEvents[0].title : 'Browse events to join'}
          icon={Clock}
          tone="green"
        />
        <StatCard
          label="Events Attended"
          value={myPastEvents.length}
          sub="Verified past participation"
          icon={Sparkles}
          tone="amber"
        />
      </div>

      {/* Quick Access Categories */}
      <section style={{ marginBottom: 28 }}>
        <div className="section-header">
          <h2>Quick Access by Category</h2>
          <Link
            to="/explore"
            style={{
              fontSize: '0.85rem',
              fontWeight: 600,
              color: 'var(--purple-600)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
            }}
          >
            View all categories <ArrowRight size={15} />
          </Link>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {categoryCounts.map((cat) => (
            <Link
              key={cat.name}
              to={`/explore?category=${encodeURIComponent(cat.name)}`}
              className="pill-tab"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}
            >
              <Tag size={13} color="var(--purple-600)" />
              <span>{cat.name}</span>
              <span
                style={{
                  backgroundColor: 'var(--bg-subtle)',
                  color: 'var(--text-primary)',
                  borderRadius: 'var(--radius-full)',
                  padding: '1px 7px',
                  fontSize: '0.73rem',
                }}
              >
                {cat.count}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Recommended Events */}
      <section style={{ marginBottom: 30 }}>
        <div className="section-header">
          <div>
            <h2>Recommended for You</h2>
            <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
              Tailored to {currentUser.department} and trending across campus
            </p>
          </div>
          <Link
            to="/explore"
            style={{
              fontSize: '0.85rem',
              fontWeight: 600,
              color: 'var(--navy-800)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
            }}
          >
            Browse more <ArrowRight size={15} />
          </Link>
        </div>

        {recommendedEvents.length === 0 ? (
          <div className="empty-state">
            <p style={{ marginBottom: 0 }}>
              You are already registered for all open recommended events!
            </p>
          </div>
        ) : (
          <div className="events-grid">
            {recommendedEvents.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        )}
      </section>

      {/* Upcoming Events & Recently Added */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
          gap: 20,
        }}
        className="student-split-grid"
      >
        <section className="card">
          <div className="card-header">
            <h2 className="card-title">Upcoming Campus Schedule</h2>
            <Link to="/explore" className="btn btn-ghost btn-sm">
              See all
            </Link>
          </div>
          <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {upcomingCampusEvents.slice(0, 4).map((ev) => (
              <Link
                key={ev.id}
                to={`/events/${ev.id}`}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  padding: 12,
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border-color)',
                  transition: 'background-color 150ms ease',
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <div
                    style={{
                      fontWeight: 600,
                      fontSize: '0.92rem',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {ev.title}
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    {formatEventDate(ev.date)} at {formatEventTime(ev.time)} · {ev.venue}
                  </div>
                </div>
                <span
                  className={`badge ${isUserRegistered(ev.id) ? 'badge-success' : 'badge-navy'}`}
                >
                  {isUserRegistered(ev.id) ? 'Registered' : ev.category}
                </span>
              </Link>
            ))}
          </div>
        </section>

        <section className="card">
          <div className="card-header">
            <h2 className="card-title">Recently Added Events</h2>
            <Link to="/explore" className="btn btn-ghost btn-sm">
              Explore
            </Link>
          </div>
          <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {recentlyAddedEvents.map((ev) => (
              <Link
                key={ev.id}
                to={`/events/${ev.id}`}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  padding: 12,
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border-color)',
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <div
                    style={{
                      fontWeight: 600,
                      fontSize: '0.92rem',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {ev.title}
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    Organized by {ev.organizerName} · {formatEventDate(ev.date)}
                  </div>
                </div>
                <span className="badge badge-purple">{ev.category}</span>
              </Link>
            ))}
          </div>
        </section>
      </div>

      <style>{`
        @media (max-width: 900px) {
          .student-split-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </DashboardLayout>
  );
}
