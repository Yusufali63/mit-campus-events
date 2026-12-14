import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  CalendarClock,
  CheckCircle2,
  Edit3,
  PlusCircle,
  Search,
  Trash2,
  Users,
} from 'lucide-react';
import ConfirmModal from '../components/ConfirmModal';
import ParticipantsModal from '../components/ParticipantsModal';
import StatCard from '../components/StatCard';
import { useApp } from '../context/AppContext';
import DashboardLayout from '../layouts/DashboardLayout';
import {
  formatEventDate,
  formatEventTime,
  formatTimestamp,
  getAttendedCount,
  getEventDisplayStatus,
  getRegisteredCount,
  isEventPast,
} from '../utils/eventUtils';

export default function OrganizerDashboard() {
  const { currentUser, events, registrations, users, updateEvent, deleteEvent } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [participantsEvent, setParticipantsEvent] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const myEvents = useMemo(
    () =>
      events
        .filter((e) => e.organizerId === currentUser.id)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
    [events, currentUser.id]
  );

  const totalParticipants = myEvents.reduce(
    (sum, ev) => sum + getRegisteredCount(ev, registrations),
    0
  );
  const totalAttended = registrations.filter(
    (registration) =>
      myEvents.some((event) => event.id === registration.eventId) &&
      registration.status !== 'cancelled' &&
      registration.attendanceStatus === 'attended'
  ).length;
  const upcomingCount = myEvents.filter(
    (ev) => !isEventPast(ev) && ev.status !== 'cancelled'
  ).length;
  const pendingApprovalCount = myEvents.filter((ev) => ev.approvalStatus === 'pending').length;

  const recentRegistrations = useMemo(() => {
    const myEventIds = new Set(myEvents.map((e) => e.id));
    return registrations
      .filter((r) => myEventIds.has(r.eventId) && r.status !== 'cancelled')
      .sort((a, b) => new Date(b.registeredAt) - new Date(a.registeredAt))
      .slice(0, 6)
      .map((reg) => ({
        reg,
        event: myEvents.find((e) => e.id === reg.eventId),
        student: users.find((u) => u.id === reg.userId),
      }))
      .filter((item) => item.event && item.student);
  }, [myEvents, registrations, users]);

  const filteredEvents = myEvents.filter((ev) => {
    const q = searchQuery.trim().toLowerCase();
    if (q) {
      const hit =
        ev.title.toLowerCase().includes(q) ||
        ev.venue.toLowerCase().includes(q) ||
        ev.category.toLowerCase().includes(q);
      if (!hit) return false;
    }
    if (statusFilter === 'pending') return ev.approvalStatus === 'pending';
    if (statusFilter === 'approved') return ev.approvalStatus === 'approved';
    if (statusFilter === 'upcoming') return !isEventPast(ev) && ev.status !== 'cancelled';
    if (statusFilter === 'past') return isEventPast(ev);
    return true;
  });

  return (
    <DashboardLayout
      title="Organizer Dashboard"
      subtitle={`Faculty & Event Coordinator · ${currentUser.department}`}
    >
      <div className="hero-banner">
        <div>
          <h2>
            {currentUser.isNewUser
              ? `Welcome to MIT College, ${currentUser.name}!`
              : `Welcome, ${currentUser.name}`}
          </h2>
          <p>
            Manage your MIT College campus events, monitor participant capacity, and review live
            student registrations.
          </p>
        </div>
        <Link to="/create-event" className="btn btn-purple">
          <PlusCircle size={17} />
          Create New Event
        </Link>
      </div>

      <div className="stats-grid">
        <StatCard
          label="Total Events Created"
          value={myEvents.length}
          sub={`${pendingApprovalCount} awaiting approval`}
          icon={Calendar}
          tone="navy"
        />
        <StatCard
          label="Total Participants"
          value={totalParticipants}
          sub={`${totalAttended} confirmed attendance records`}
          icon={Users}
          tone="purple"
        />
        <StatCard
          label="Upcoming Events"
          value={upcomingCount}
          sub="Scheduled & active"
          icon={CalendarClock}
          tone="green"
        />
        <StatCard
          label="Approved Live Events"
          value={myEvents.filter((e) => e.approvalStatus === 'approved').length}
          sub="Visible to MIT students"
          icon={CheckCircle2}
          tone="amber"
        />
      </div>

      {/* Event Management Table */}
      <div className="card" style={{ marginBottom: 24 }}>
        <div className="card-header">
          <div>
            <h2 className="card-title">Event Management</h2>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              Update event statuses, open/close registration, and manage participants
            </p>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <div style={{ position: 'relative', width: 220 }}>
              <Search
                size={15}
                style={{
                  position: 'absolute',
                  left: 11,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--text-muted)',
                }}
              />
              <input
                type="text"
                className="form-control"
                style={{ paddingLeft: 34, paddingTop: 7, paddingBottom: 7 }}
                placeholder="Search my events..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <select
              className="form-control"
              style={{ width: 165, paddingTop: 7, paddingBottom: 7 }}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All Events</option>
              <option value="approved">Approved</option>
              <option value="pending">Pending Approval</option>
              <option value="upcoming">Upcoming</option>
              <option value="past">Past / Completed</option>
            </select>
          </div>
        </div>

        {filteredEvents.length === 0 ? (
          <div className="card-body">
            <div className="empty-state">
              <h3>No events found</h3>
              <p>Create a new campus event or clear your search filter.</p>
              <Link to="/create-event" className="btn btn-primary btn-sm">
                Create Event
              </Link>
            </div>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Event</th>
                  <th>Date & Venue</th>
                  <th>Participants</th>
                  <th>Approval</th>
                  <th>Event Status</th>
                  <th>Registration</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredEvents.map((ev) => {
                  const regCount = getRegisteredCount(ev, registrations);
                  const attendedCount = getAttendedCount(ev, registrations);
                  const isPastEvent = isEventPast(ev);
                  const approvalBadge =
                    ev.approvalStatus === 'approved'
                      ? 'badge-success'
                      : ev.approvalStatus === 'pending'
                      ? 'badge-warning'
                      : 'badge-danger';
                  const displayStatus = getEventDisplayStatus(ev, registrations);

                  return (
                    <tr key={ev.id}>
                      <td>
                        <Link
                          to={`/events/${ev.id}`}
                          style={{ fontWeight: 600, color: 'var(--navy-800)' }}
                        >
                          {ev.title}
                        </Link>
                        <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                          {ev.id} · {ev.category}
                        </div>
                      </td>
                      <td>
                        <div style={{ fontWeight: 500 }}>
                          {formatEventDate(ev.date)} · {formatEventTime(ev.time)}
                        </div>
                        <div style={{ fontSize: '0.77rem', color: 'var(--text-muted)' }}>
                          {ev.venue}
                        </div>
                      </td>
                      <td>
                        <div style={{ fontWeight: 600 }}>
                          {regCount} / {ev.maxParticipants}
                        </div>
                        {isPastEvent && (
                          <div style={{ fontSize: '0.75rem', color: 'var(--success-700)' }}>
                            {attendedCount} attended
                          </div>
                        )}
                        <span className={`badge badge-${displayStatus.variant}`} style={{ marginTop: 3 }}>
                          {displayStatus.label}
                        </span>
                      </td>
                      <td>
                        <span className={`badge ${approvalBadge}`} style={{ textTransform: 'capitalize' }}>
                          {ev.approvalStatus}
                        </span>
                      </td>
                      <td>
                        <select
                          className="form-control"
                          style={{ padding: '5px 8px', fontSize: '0.8rem', minWidth: 118 }}
                          value={ev.status}
                          onChange={(e) => updateEvent(ev.id, { status: e.target.value })}
                          aria-label={`Update status for ${ev.title}`}
                        >
                          <option value="upcoming">Upcoming</option>
                          <option value="ongoing">Ongoing</option>
                          <option value="completed">Completed</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </td>
                      <td>
                        <button
                          type="button"
                          className={`btn btn-sm ${
                            ev.registrationOpen ? 'btn-success-outline' : 'btn-secondary'
                          }`}
                          onClick={() =>
                            updateEvent(ev.id, { registrationOpen: !ev.registrationOpen })
                          }
                        >
                          {ev.registrationOpen ? 'Open' : 'Closed'}
                        </button>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: 6 }}>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => setParticipantsEvent(ev)}
                            title="View & manage participants"
                          >
                            <Users size={14} /> Participants
                          </button>
                          <Link
                            to={`/edit-event/${ev.id}`}
                            className="btn btn-secondary btn-sm"
                            title="Edit event"
                          >
                            <Edit3 size={14} /> Edit
                          </Link>
                          <button
                            type="button"
                            className="btn btn-danger-outline btn-sm"
                            onClick={() => setDeleteTarget(ev)}
                            title="Delete event"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Recent Registrations */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Recent Student Registrations</h2>
        </div>
        {recentRegistrations.length === 0 ? (
          <div className="card-body">
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              No recent portal registrations yet for your events.
            </p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Department</th>
                  <th>Event</th>
                  <th>Registered On</th>
                </tr>
              </thead>
              <tbody>
                {recentRegistrations.map(({ reg, event, student }) => (
                  <tr key={reg.id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{student.name}</div>
                      <div style={{ fontSize: '0.77rem', color: 'var(--text-muted)' }}>
                        {student.studentId} · {student.email}
                      </div>
                    </td>
                    <td>{student.department}</td>
                    <td>
                      <Link
                        to={`/events/${event.id}`}
                        style={{ color: 'var(--purple-600)', fontWeight: 600 }}
                      >
                        {event.title}
                      </Link>
                    </td>
                    <td style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                      {formatTimestamp(reg.registeredAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {participantsEvent && (
        <ParticipantsModal
          event={events.find((e) => e.id === participantsEvent.id) || participantsEvent}
          onClose={() => setParticipantsEvent(null)}
        />
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Campus Event"
        message={
          deleteTarget
            ? `Are you sure you want to permanently delete "${deleteTarget.title}"? All student registrations for this event will also be removed.`
            : ''
        }
        confirmLabel="Delete Event"
        onConfirm={() => {
          if (deleteTarget) deleteEvent(deleteTarget.id);
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </DashboardLayout>
  );
}
