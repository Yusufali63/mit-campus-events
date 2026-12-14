import React, { useState } from 'react';
import { CheckCircle2, Search, Trash2, Users, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatTimestamp } from '../utils/eventUtils';

export default function ParticipantsModal({ event, onClose }) {
  const {
    registrations,
    users,
    currentUser,
    cancelRegistration,
    updateRegistrationAttendance,
  } = useApp();
  const [query, setQuery] = useState('');

  if (!event) return null;

  const isAdmin = currentUser?.role === 'admin';
  const eventRegs = registrations
    .filter((r) => r.eventId === event.id && r.status !== 'cancelled')
    .map((reg) => {
      const user = users.find((u) => u.id === reg.userId);
      return {
        ...reg,
        user,
      };
    })
    .filter((item) => item.user?.role === 'student');

  const filtered = eventRegs.filter(({ user }) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      user.name.toLowerCase().includes(q) ||
      user.email.toLowerCase().includes(q) ||
      user.studentId.toLowerCase().includes(q) ||
      user.department.toLowerCase().includes(q)
    );
  });
  const attendedCount = eventRegs.filter(
    ({ attendanceStatus }) => attendanceStatus === 'attended'
  ).length;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel" style={{ maxWidth: 760 }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h3 style={{ fontSize: '1.08rem' }}>
              {isAdmin ? 'Student Registrations' : 'Registered Participants'}
            </h3>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              {event.title} · {eventRegs.length} student registrations · {attendedCount} attended
            </p>
          </div>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <div style={{ display: 'flex', gap: 12, marginBottom: 16, alignItems: 'center' }}>
            <div style={{ position: 'relative', flex: 1 }}>
              <Search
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
                type="text"
                className="form-control"
                style={{ paddingLeft: 36 }}
                placeholder={
                  isAdmin
                    ? 'Search registered students by name, Student ID, or department...'
                    : 'Search participant by name, Student ID, or department...'
                }
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <span className="badge badge-navy">
              <Users size={13} /> {eventRegs.length} registered students
            </span>
            <span className="badge badge-success">
              <CheckCircle2 size={13} /> {attendedCount} attended
            </span>
          </div>

          {filtered.length === 0 ? (
            <div className="empty-state" style={{ padding: '28px 16px' }}>
              <p style={{ marginBottom: 0 }}>
                {eventRegs.length === 0
                  ? 'No students have registered for this event yet.'
                  : 'No registered students match your search query.'}
              </p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Student ID</th>
                    <th>Department</th>
                    <th>Attendance</th>
                    <th>Registered On</th>
                    <th style={{ textAlign: 'right' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(({ id, user, registeredAt, attendanceStatus = 'pending' }) => (
                    <tr key={id}>
                      <td>
                        <div style={{ fontWeight: 600 }}>{user.name}</div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                          {user.email}
                        </div>
                      </td>
                      <td>
                        <span className="badge badge-neutral">{user.studentId}</span>
                      </td>
                      <td>{user.department}</td>
                      <td>
                        <select
                          className="form-control"
                          style={{ width: 125, padding: '5px 8px', fontSize: '0.8rem' }}
                          value={attendanceStatus || 'pending'}
                          onChange={(e) =>
                            updateRegistrationAttendance(event.id, user.id, e.target.value)
                          }
                          aria-label={`Update attendance for ${user.name}`}
                        >
                          <option value="pending">Pending</option>
                          <option value="attended">Attended</option>
                          <option value="absent">Absent</option>
                        </select>
                      </td>
                      <td style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                        {registeredAt ? formatTimestamp(registeredAt) : '—'}
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <button
                          type="button"
                          className="btn btn-danger-outline btn-sm"
                          onClick={() => cancelRegistration(event.id, user.id)}
                          title="Remove participant"
                        >
                          <Trash2 size={14} /> Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="modal-footer">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
