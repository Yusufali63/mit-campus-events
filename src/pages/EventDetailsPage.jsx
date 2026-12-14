import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Edit3,
  Mail,
  MapPin,
  Trash2,
  User,
  Users,
  XCircle,
} from 'lucide-react';
import ConfirmModal from '../components/ConfirmModal';
import EventImage from '../components/EventImage';
import ParticipantsModal from '../components/ParticipantsModal';
import { useApp } from '../context/AppContext';
import DashboardLayout from '../layouts/DashboardLayout';
import {
  formatEventDate,
  formatEventTime,
  getAvailableSeats,
  getAttendedCount,
  getEventDisplayStatus,
  getRegisteredCount,
  isEventFull,
  isEventPast,
} from '../utils/eventUtils';

export default function EventDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    events,
    registrations,
    currentUser,
    isUserRegistered,
    registerForEvent,
    cancelRegistration,
    deleteEvent,
  } = useApp();

  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showParticipants, setShowParticipants] = useState(false);

  const event = events.find((e) => e.id === id);

  if (!event) {
    return (
      <DashboardLayout title="Event Not Found" subtitle="MIT College Event Portal">
        <div className="empty-state">
          <h3>We could not find this campus event</h3>
          <p>The event may have been removed or the link is no longer valid.</p>
          <Link to="/explore" className="btn btn-primary">
            Back to Explore Events
          </Link>
        </div>
      </DashboardLayout>
    );
  }

  const registeredCount = getRegisteredCount(event, registrations);
  const attendedCount = getAttendedCount(event, registrations);
  const availableSeats = getAvailableSeats(event, registrations);
  const isRegistered = isUserRegistered(event.id);
  const myRegistration = registrations.find(
    (registration) =>
      registration.eventId === event.id &&
      registration.userId === currentUser.id &&
      registration.status !== 'cancelled'
  );
  const past = isEventPast(event);
  const full = isEventFull(event, registrations);
  const statusInfo = getEventDisplayStatus(event, registrations);

  const occupancyPct = Math.min(
    100,
    Math.round((registeredCount / Math.max(1, Number(event.maxParticipants))) * 100)
  );

  const canManageEvent =
    currentUser.role === 'admin' ||
    (currentUser.role === 'organizer' && event.organizerId === currentUser.id);

  const canRegister =
    currentUser.role === 'student' &&
    event.approvalStatus === 'approved' &&
    event.status !== 'cancelled' &&
    event.registrationOpen &&
    !past &&
    !full &&
    !isRegistered;

  return (
    <DashboardLayout title="Event Details" subtitle={`${event.id} · ${event.category}`}>
      <div style={{ marginBottom: 18 }}>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => navigate(-1)}
        >
          <ArrowLeft size={15} />
          Back
        </button>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1.45fr 0.85fr',
          gap: 24,
          alignItems: 'start',
        }}
        className="event-detail-grid"
      >
        <div className="card" style={{ overflow: 'hidden' }}>
          <div style={{ height: 320, position: 'relative', backgroundColor: 'var(--navy-900)' }}>
            <EventImage
              src={event.image}
              alt={event.title}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
            <div className="event-card-top-badges" style={{ top: 16, left: 16, right: 16 }}>
              <span className="event-card-category" style={{ fontSize: '0.8rem', padding: '5px 12px' }}>
                {event.category}
              </span>
              <span className={`badge badge-${statusInfo.variant}`} style={{ fontSize: '0.8rem', padding: '5px 12px' }}>
                {statusInfo.label}
              </span>
            </div>
          </div>

          <div className="card-body">
            <h1 style={{ fontSize: '1.65rem', marginBottom: 12 }}>{event.title}</h1>

            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 18,
                paddingBottom: 18,
                marginBottom: 18,
                borderBottom: '1px solid var(--border-color)',
                fontSize: '0.88rem',
                color: 'var(--text-secondary)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                <Calendar size={16} color="var(--purple-600)" />
                <span>{formatEventDate(event.date)}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                <Clock size={16} color="var(--purple-600)" />
                <span>{formatEventTime(event.time)}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                <MapPin size={16} color="var(--purple-600)" />
                <span>{event.venue}</span>
              </div>
            </div>

            <h3 style={{ fontSize: '1.02rem', marginBottom: 10 }}>About This Event</h3>
            <p
              style={{
                color: 'var(--text-secondary)',
                fontSize: '0.94rem',
                lineHeight: 1.7,
                whiteSpace: 'pre-line',
              }}
            >
              {event.description}
            </p>

            {event.approvalStatus === 'rejected' && event.rejectionReason && (
              <div
                style={{
                  marginTop: 20,
                  padding: 14,
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'var(--danger-100)',
                  color: 'var(--danger-700)',
                  fontSize: '0.86rem',
                }}
              >
                <strong>Admin Review Note:</strong> {event.rejectionReason}
              </div>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {/* Registration & Capacity Card */}
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Registration & Capacity</h2>
              <span className={`badge badge-${statusInfo.variant}`}>{statusInfo.label}</span>
            </div>
            <div className="card-body">
              <div style={{ marginBottom: 16 }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    marginBottom: 8,
                    fontSize: '0.88rem',
                  }}
                >
                  <span style={{ color: 'var(--text-secondary)' }}>Available Seats</span>
                  <strong>
                    {availableSeats} / {event.maxParticipants} remaining
                  </strong>
                </div>
                <div className="capacity-track" style={{ height: 9 }}>
                  <div
                    className={`capacity-fill ${full ? 'full' : occupancyPct >= 80 ? 'high' : ''}`}
                    style={{ width: `${occupancyPct}%` }}
                  />
                </div>
                <div
                  style={{
                    fontSize: '0.78rem',
                    color: 'var(--text-muted)',
                    marginTop: 6,
                    display: 'flex',
                    justifyContent: 'space-between',
                  }}
                >
                  <span>
                    {past
                      ? `${attendedCount} attended students`
                      : `${registeredCount} confirmed participants`}
                  </span>
                  <span>{occupancyPct}% filled</span>
                </div>
              </div>

              {currentUser.role === 'student' && (
                <>
                  {isRegistered ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                      <div
                        style={{
                          backgroundColor: 'var(--success-100)',
                          color: 'var(--success-700)',
                          padding: '11px 14px',
                          borderRadius: 'var(--radius-md)',
                          fontSize: '0.86rem',
                          fontWeight: 600,
                          display: 'flex',
                          alignItems: 'center',
                          gap: 8,
                        }}
                      >
                        <CheckCircle2 size={17} />
                        <span>
                          {past
                            ? myRegistration?.attendanceStatus === 'attended'
                              ? 'You attended this event'
                              : myRegistration?.attendanceStatus === 'absent'
                              ? 'You were marked absent'
                              : 'Your registration is pending attendance confirmation'
                            : 'Registration Confirmed — Seat Reserved'}
                        </span>
                      </div>
                      {!past && (
                        <button
                          type="button"
                          className="btn btn-danger-outline"
                          onClick={() => setShowCancelConfirm(true)}
                        >
                          <XCircle size={16} />
                          Cancel Registration
                        </button>
                      )}
                    </div>
                  ) : (
                    <button
                      type="button"
                      className="btn btn-purple btn-lg"
                      style={{ width: '100%' }}
                      disabled={!canRegister}
                      onClick={() => registerForEvent(event.id)}
                    >
                      {past
                        ? 'Event Already Ended'
                        : full
                        ? 'Event Fully Booked'
                        : event.status === 'cancelled'
                        ? 'Event Cancelled'
                        : !event.registrationOpen
                        ? 'Registration Closed'
                        : event.approvalStatus !== 'approved'
                        ? 'Awaiting Approval'
                        : 'Register for Event'}
                    </button>
                  )}
                </>
              )}

              {canManageEvent && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 12 }}>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => setShowParticipants(true)}
                  >
                    <Users size={16} />
                    {currentUser.role === 'admin'
                      ? 'View Student Registrations'
                      : 'View Registered Participants'}
                  </button>
                  <Link to={`/edit-event/${event.id}`} className="btn btn-secondary">
                    <Edit3 size={16} />
                    Edit Event Details
                  </Link>
                  <button
                    type="button"
                    className="btn btn-danger-outline"
                    onClick={() => setShowDeleteConfirm(true)}
                  >
                    <Trash2 size={16} />
                    Delete Event
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Organizer Info Card */}
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Organizer Information</h2>
            </div>
            <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: '0.9rem' }}>
                <User size={16} color="var(--navy-800)" />
                <span>
                  <strong>{event.organizerName}</strong>
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                <Building2 size={16} color="var(--navy-800)" />
                <span>{event.organizerDepartment}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                <Mail size={16} color="var(--navy-800)" />
                <span>{event.organizerEmail}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <ConfirmModal
        open={showCancelConfirm}
        title="Cancel Event Registration"
        message={`Are you sure you want to cancel your seat for "${event.title}"? Your spot will be released to other MIT College students.`}
        confirmLabel="Yes, Cancel Registration"
        onConfirm={() => {
          cancelRegistration(event.id);
          setShowCancelConfirm(false);
        }}
        onCancel={() => setShowCancelConfirm(false)}
      />

      {canManageEvent && (
        <ConfirmModal
          open={showDeleteConfirm}
          title="Delete Campus Event"
          message={`Are you sure you want to permanently delete "${event.title}"? All student registrations for this event will also be removed.`}
          confirmLabel="Delete Event"
          onConfirm={() => {
            const result = deleteEvent(event.id);
            setShowDeleteConfirm(false);
            if (result?.ok) navigate('/dashboard');
          }}
          onCancel={() => setShowDeleteConfirm(false)}
        />
      )}

      {showParticipants && (
        <ParticipantsModal event={event} onClose={() => setShowParticipants(false)} />
      )}

      <style>{`
        @media (max-width: 960px) {
          .event-detail-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </DashboardLayout>
  );
}
