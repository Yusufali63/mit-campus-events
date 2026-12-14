import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, CalendarCheck, Compass, MapPin, XCircle } from 'lucide-react';
import ConfirmModal from '../components/ConfirmModal';
import EventImage from '../components/EventImage';
import { useApp } from '../context/AppContext';
import DashboardLayout from '../layouts/DashboardLayout';
import { formatEventDate, formatEventTime, formatTimestamp, isEventPast } from '../utils/eventUtils';

export default function MyEventsPage() {
  const { currentUser, events, registrations, cancelRegistration } = useApp();
  const [activeTab, setActiveTab] = useState('upcoming');
  const [cancelTarget, setCancelTarget] = useState(null);

  const myRegs = registrations
    .filter((r) => r.userId === currentUser.id && r.status !== 'cancelled')
    .map((reg) => ({
      reg,
      event: events.find((e) => e.id === reg.eventId),
    }))
    .filter((item) => item.event);

  const upcomingRegs = myRegs
    .filter(({ event }) => !isEventPast(event))
    .sort((a, b) => a.event.date.localeCompare(b.event.date));

  const pastRegs = myRegs
    .filter(({ event }) => isEventPast(event))
    .sort((a, b) => b.event.date.localeCompare(a.event.date));

  const allPastCampusEvents = events
    .filter((e) => e.approvalStatus === 'approved' && isEventPast(e))
    .sort((a, b) => b.date.localeCompare(a.date));

  const displayedList =
    activeTab === 'upcoming' ? upcomingRegs : activeTab === 'my_past' ? pastRegs : [];

  return (
    <DashboardLayout
      title="My Events"
      subtitle="Manage your upcoming event registrations and review past campus events"
    >
      <div className="section-header" style={{ marginBottom: 20 }}>
        <div className="pill-tabs">
          <button
            type="button"
            className={`pill-tab ${activeTab === 'upcoming' ? 'active' : ''}`}
            onClick={() => setActiveTab('upcoming')}
          >
            Upcoming Registered ({upcomingRegs.length})
          </button>
          <button
            type="button"
            className={`pill-tab ${activeTab === 'my_past' ? 'active' : ''}`}
            onClick={() => setActiveTab('my_past')}
          >
            My Past Events ({pastRegs.length})
          </button>
          <button
            type="button"
            className={`pill-tab ${activeTab === 'archive' ? 'active' : ''}`}
            onClick={() => setActiveTab('archive')}
          >
            All Past Campus Events ({allPastCampusEvents.length})
          </button>
        </div>

        <Link to="/explore" className="btn btn-purple btn-sm">
          <Compass size={15} />
          Explore More Events
        </Link>
      </div>

      {activeTab === 'archive' ? (
        allPastCampusEvents.length === 0 ? (
          <div className="empty-state">
            <h3>No past campus events yet</h3>
            <p>Completed MIT College events will appear here after their scheduled dates.</p>
          </div>
        ) : (
          <div className="card">
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Event</th>
                    <th>Category</th>
                    <th>Date & Time</th>
                    <th>Venue</th>
                    <th>Your Status</th>
                    <th style={{ textAlign: 'right' }}>Details</th>
                  </tr>
                </thead>
                <tbody>
                  {allPastCampusEvents.map((ev) => {
                    const attended = myRegs.find((item) => item.event.id === ev.id);
                    return (
                      <tr key={ev.id}>
                        <td>
                          <div style={{ fontWeight: 600 }}>{ev.title}</div>
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                            Hosted by {ev.organizerName}
                          </div>
                        </td>
                        <td>
                          <span className="badge badge-navy">{ev.category}</span>
                        </td>
                        <td>
                          {formatEventDate(ev.date)} · {formatEventTime(ev.time)}
                        </td>
                        <td>{ev.venue}</td>
                        <td>
                              {attended ? (
                                <span
                                  className={`badge ${
                                    attended.reg.attendanceStatus === 'attended'
                                      ? 'badge-success'
                                       : attended.reg.attendanceStatus === 'absent'
                                      ? 'badge-danger'
                                      : 'badge-neutral'
                                  }`}
                                >
                                  {attended.reg.attendanceStatus === 'attended'
                                    ? 'Attended'
                                    : attended.reg.attendanceStatus === 'absent'
                                    ? 'Absent'
                                    : 'Registered'}
                                </span>
                              ) : (
                            <span className="badge badge-neutral">Not Registered</span>
                          )}
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <Link to={`/events/${ev.id}`} className="btn btn-secondary btn-sm">
                            View
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )
      ) : displayedList.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">
            <CalendarCheck size={24} />
          </div>
          <h3>
            {activeTab === 'upcoming'
              ? 'No upcoming event registrations'
              : 'No past attended events found'}
          </h3>
          <p>
            {activeTab === 'upcoming'
              ? 'Browse the MIT College event catalog to reserve your seat at upcoming workshops, seminars, and cultural nights.'
              : 'Events you register for will appear here once they have concluded.'}
          </p>
          <Link to="/explore" className="btn btn-primary btn-sm">
            Explore Campus Events
          </Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {displayedList.map(({ reg, event }) => {
            const past = isEventPast(event);
            const cancelledEvent = event.status === 'cancelled';

            return (
              <div
                key={reg.id}
                className="card"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 20,
                  padding: 16,
                  flexWrap: 'wrap',
                }}
              >
                <div
                  style={{
                    width: 150,
                    height: 100,
                    borderRadius: 'var(--radius-md)',
                    overflow: 'hidden',
                    flexShrink: 0,
                  }}
                >
                  <EventImage src={event.image} alt={event.title} />
                </div>

                <div style={{ flex: 1, minWidth: 220 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6, flexWrap: 'wrap' }}>
                    <span className="badge badge-navy">{event.category}</span>
                    {cancelledEvent ? (
                      <span className="badge badge-danger">Event Cancelled</span>
                    ) : past ? (
                      <span className="badge badge-neutral">Completed</span>
                    ) : (
                      <span className="badge badge-success">Confirmed</span>
                    )}
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      Registered on {formatTimestamp(reg.registeredAt)}
                    </span>
                  </div>

                  <Link to={`/events/${event.id}`}>
                    <h3 style={{ fontSize: '1.08rem', marginBottom: 6 }}>{event.title}</h3>
                  </Link>

                  <div
                    style={{
                      display: 'flex',
                      gap: 18,
                      flexWrap: 'wrap',
                      fontSize: '0.83rem',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                      <Calendar size={14} color="var(--purple-600)" />
                      {formatEventDate(event.date)} · {formatEventTime(event.time)}
                    </span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                      <MapPin size={14} color="var(--purple-600)" />
                      {event.venue}
                    </span>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                  <Link to={`/events/${event.id}`} className="btn btn-secondary btn-sm">
                    View Details
                  </Link>
                  {!past && (
                    <button
                      type="button"
                      className="btn btn-danger-outline btn-sm"
                      onClick={() => setCancelTarget(event)}
                    >
                      <XCircle size={15} />
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmModal
        open={Boolean(cancelTarget)}
        title="Cancel Event Registration"
        message={
          cancelTarget
            ? `Are you sure you want to cancel your registration for "${cancelTarget.title}"?`
            : ''
        }
        confirmLabel="Cancel Registration"
        onConfirm={() => {
          if (cancelTarget) {
            cancelRegistration(cancelTarget.id);
          }
          setCancelTarget(null);
        }}
        onCancel={() => setCancelTarget(null)}
      />
    </DashboardLayout>
  );
}
