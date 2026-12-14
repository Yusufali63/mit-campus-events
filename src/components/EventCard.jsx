import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, CheckCircle2, Clock, MapPin, Users, XCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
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
import EventImage from './EventImage';

export default function EventCard({ event, showActions = true }) {
  const { currentUser, registrations, isUserRegistered, registerForEvent, cancelRegistration } =
    useApp();

  const registeredCount = getRegisteredCount(event, registrations);
  const attendedCount = getAttendedCount(event, registrations);
  const availableSeats = getAvailableSeats(event, registrations);
  const isRegistered = isUserRegistered(event.id);
  const myRegistration = registrations.find(
    (registration) =>
      registration.eventId === event.id &&
      registration.userId === currentUser?.id &&
      registration.status !== 'cancelled'
  );
  const past = isEventPast(event);
  const full = isEventFull(event, registrations);
  const statusInfo = getEventDisplayStatus(event, registrations);

  const occupancyPct = Math.min(
    100,
    Math.round((registeredCount / Math.max(1, Number(event.maxParticipants))) * 100)
  );

  const canRegister =
    currentUser?.role === 'student' &&
    event.approvalStatus === 'approved' &&
    event.status !== 'cancelled' &&
    event.registrationOpen &&
    !past &&
    !full &&
    !isRegistered;

  return (
    <article className="event-card">
      <div className="event-card-media">
        <EventImage src={event.image} alt={event.title} />
        <div className="event-card-top-badges">
          <span className="event-card-category">{event.category}</span>
          <span className={`badge badge-${statusInfo.variant}`}>{statusInfo.label}</span>
        </div>
      </div>

      <div className="event-card-body">
        <Link to={`/events/${event.id}`}>
          <h3 className="event-card-title">{event.title}</h3>
        </Link>
        <p className="event-card-desc">{event.description}</p>

        <div className="event-meta-list">
          <div className="event-meta-item">
            <Calendar size={15} />
            <span>
              {formatEventDate(event.date)} · {formatEventTime(event.time)}
            </span>
          </div>
          <div className="event-meta-item">
            <MapPin size={15} />
            <span>{event.venue}</span>
          </div>
          <div className="event-meta-item">
            <Users size={15} />
            <span>
              {past
                ? `${attendedCount} attended`
                : `${availableSeats} of ${event.maxParticipants} seats available`}
            </span>
          </div>
        </div>

        <div className="capacity-bar-wrap">
          <div className="capacity-bar-labels">
            <span>
              {registeredCount}/{event.maxParticipants} registered
            </span>
            <span>{occupancyPct}%</span>
          </div>
          <div className="capacity-track">
            <div
              className={`capacity-fill ${full ? 'full' : occupancyPct >= 80 ? 'high' : ''}`}
              style={{ width: `${occupancyPct}%` }}
            />
          </div>
        </div>

        {showActions && (
          <div className="event-card-actions">
            <Link to={`/events/${event.id}`} className="btn btn-secondary btn-sm">
              View Details
            </Link>

            {currentUser?.role === 'student' && (
              <>
                {isRegistered ? (
                  past ? (
                    <span
                      className={`btn btn-sm ${
                        myRegistration?.attendanceStatus === 'attended'
                          ? 'badge-success'
                          : myRegistration?.attendanceStatus === 'absent'
                          ? 'badge-danger'
                          : 'badge-neutral'
                      }`}
                      style={{ justifyContent: 'center' }}
                    >
                      <CheckCircle2 size={14} />
                      {myRegistration?.attendanceStatus === 'attended'
                        ? 'Attended'
                        : myRegistration?.attendanceStatus === 'absent'
                        ? 'Absent'
                        : 'Registered'}
                    </span>
                  ) : (
                    <button
                      type="button"
                      className="btn btn-danger-outline btn-sm"
                      onClick={() => cancelRegistration(event.id)}
                    >
                      <XCircle size={14} /> Cancel
                    </button>
                  )
                ) : (
                  <button
                    type="button"
                    className="btn btn-purple btn-sm"
                    disabled={!canRegister}
                    onClick={() => registerForEvent(event.id)}
                  >
                    {past ? (
                      <>
                        <Clock size={14} /> Ended
                      </>
                    ) : full ? (
                      'Full'
                    ) : !event.registrationOpen || event.status === 'cancelled' ? (
                      'Closed'
                    ) : (
                      'Register'
                    )}
                  </button>
                )}
              </>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
