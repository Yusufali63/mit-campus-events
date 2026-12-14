/**
 * Computes the number of active registration records for an event.
 */
export function getRegisteredCount(event, registrations) {
  return registrations.filter(
    (r) => r.eventId === event.id && r.status !== 'cancelled'
  ).length;
}

/**
 * Computes the number of students marked as attended for an event.
 */
export function getAttendedCount(event, registrations) {
  return registrations.filter(
    (r) =>
      r.eventId === event.id &&
      r.status !== 'cancelled' &&
      r.attendanceStatus === 'attended'
  ).length;
}

/**
 * Checks if an event's scheduled date/time has passed or is marked completed.
 */
export function isEventPast(event) {
  if (!event) return false;
  if (event.status === 'completed') return true;
  const eventDateTime = new Date(`${event.date}T${event.time || '23:59'}`);
  return eventDateTime.getTime() < Date.now();
}

/**
 * Checks whether an event has reached maximum participant capacity.
 */
export function isEventFull(event, registrations) {
  if (!event) return false;
  return getRegisteredCount(event, registrations) >= Number(event.maxParticipants);
}

/**
 * Computes available remaining seats for an event.
 */
export function getAvailableSeats(event, registrations) {
  if (!event) return 0;
  return Math.max(0, Number(event.maxParticipants) - getRegisteredCount(event, registrations));
}

/**
 * Determines the unified display status of an event for students and cards.
 */
export function getEventDisplayStatus(event, registrations) {
  if (event.approvalStatus === 'pending') {
    return { label: 'Pending Approval', variant: 'warning' };
  }
  if (event.approvalStatus === 'rejected') {
    return { label: 'Rejected', variant: 'danger' };
  }
  if (event.status === 'cancelled') {
    return { label: 'Cancelled', variant: 'danger' };
  }
  if (isEventPast(event)) {
    return { label: 'Past Event', variant: 'neutral' };
  }
  if (!event.registrationOpen) {
    return { label: 'Registration Closed', variant: 'warning' };
  }
  if (isEventFull(event, registrations)) {
    return { label: 'Fully Booked', variant: 'danger' };
  }
  const available = getAvailableSeats(event, registrations);
  if (available <= 15) {
    return { label: 'Filling Fast', variant: 'warning' };
  }
  return { label: 'Open', variant: 'success' };
}

/**
 * Formats YYYY-MM-DD into readable date (e.g. Dec 18, 2026).
 */
export function formatEventDate(dateStr) {
  if (!dateStr) return 'TBD';
  const [year, month, day] = dateStr.split('-').map(Number);
  const dt = new Date(year, (month || 1) - 1, day || 1);
  return dt.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/**
 * Formats 24h HH:mm into 12h time (e.g. 02:30 PM).
 */
export function formatEventTime(timeStr) {
  if (!timeStr) return 'TBD';
  const [hourStr, minStr] = timeStr.split(':');
  const hour = Number(hourStr);
  const minute = Number(minStr || 0);
  if (Number.isNaN(hour)) return timeStr;
  const suffix = hour >= 12 ? 'PM' : 'AM';
  const h12 = hour % 12 || 12;
  return `${h12}:${String(minute).padStart(2, '0')} ${suffix}`;
}

/**
 * Formats ISO timestamp for activity logs and registration records.
 */
export function formatTimestamp(isoStr) {
  if (!isoStr) return '';
  const dt = new Date(isoStr);
  return dt.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

/**
 * Extracts user initials for avatars.
 */
export function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'MIT';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
