import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Image as ImageIcon, Save, Sparkles } from 'lucide-react';
import EventImage from '../components/EventImage';
import { useApp } from '../context/AppContext';
import { DEPARTMENTS, EVENT_CATEGORIES, SAMPLE_IMAGE_PRESETS } from '../data/mockData';
import DashboardLayout from '../layouts/DashboardLayout';
import { getRegisteredCount } from '../utils/eventUtils';

export default function CreateEventPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentUser, events, registrations, createEvent, updateEvent } = useApp();

  const isEditMode = Boolean(id);
  const existingEvent = isEditMode ? events.find((e) => e.id === id) : null;

  const [form, setForm] = useState({
    title: '',
    description: '',
    category: EVENT_CATEGORIES[0],
    date: '2027-01-30',
    time: '10:00',
    venue: '',
    maxParticipants: '100',
    image: SAMPLE_IMAGE_PRESETS[0].url,
    organizerName: currentUser?.name || '',
    organizerDepartment: currentUser?.department || DEPARTMENTS[0],
    organizerEmail: currentUser?.email || '',
    status: 'upcoming',
    registrationOpen: true,
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isEditMode && existingEvent) {
      setForm({
        title: existingEvent.title,
        description: existingEvent.description,
        category: existingEvent.category,
        date: existingEvent.date,
        time: existingEvent.time,
        venue: existingEvent.venue,
        maxParticipants: String(existingEvent.maxParticipants),
        image: existingEvent.image,
        organizerName: existingEvent.organizerName,
        organizerDepartment: existingEvent.organizerDepartment,
        organizerEmail: existingEvent.organizerEmail,
        status: existingEvent.status,
        registrationOpen: existingEvent.registrationOpen,
      });
    }
  }, [isEditMode, existingEvent]);

  if (isEditMode && !existingEvent) {
    return (
      <DashboardLayout title="Event Not Found" subtitle="Cannot edit missing event">
        <div className="empty-state">
          <h3>Event not found</h3>
          <p>The event you are trying to edit does not exist.</p>
          <button type="button" className="btn btn-primary" onClick={() => navigate('/dashboard')}>
            Back to Dashboard
          </button>
        </div>
      </DashboardLayout>
    );
  }

  if (
    isEditMode &&
    existingEvent &&
    currentUser.role !== 'admin' &&
    existingEvent.organizerId !== currentUser.id
  ) {
    return (
      <DashboardLayout title="Access Denied" subtitle="Unauthorized action">
        <div className="empty-state">
          <h3>Permission Required</h3>
          <p>You can only edit events that you created.</p>
          <button type="button" className="btn btn-primary" onClick={() => navigate('/dashboard')}>
            Return to Dashboard
          </button>
        </div>
      </DashboardLayout>
    );
  }

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const validate = () => {
    const next = {};
    if (!form.title.trim() || form.title.trim().length < 4) {
      next.title = 'Event title must be at least 4 characters.';
    }
    if (!form.description.trim() || form.description.trim().length < 20) {
      next.description = 'Please provide a clear description (at least 20 characters).';
    }
    if (!form.date) {
      next.date = 'Event date is required.';
    }
    if (!form.time) {
      next.time = 'Event time is required.';
    }
    if (!form.venue.trim()) {
      next.venue = 'Venue / location is required.';
    }
    const maxCap = Number(form.maxParticipants);
    if (!maxCap || Number.isNaN(maxCap) || maxCap < 5) {
      next.maxParticipants = 'Maximum participants must be at least 5.';
    } else if (isEditMode && existingEvent) {
      const currentRegistered = getRegisteredCount(existingEvent, registrations);
      if (maxCap < currentRegistered) {
        next.maxParticipants = `Cannot be less than currently registered participants (${currentRegistered}).`;
      }
    }
    if (!form.image.trim() || !/^https?:\/\/.+/i.test(form.image.trim())) {
      next.image = 'Please provide a valid http(s) image URL.';
    }
    if (!form.organizerName.trim()) {
      next.organizerName = 'Organizer name is required.';
    }
    if (!form.organizerEmail.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.organizerEmail)) {
      next.organizerEmail = 'Valid organizer email is required.';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    if (isEditMode) {
      const res = updateEvent(existingEvent.id, {
        title: form.title.trim(),
        description: form.description.trim(),
        category: form.category,
        date: form.date,
        time: form.time,
        venue: form.venue.trim(),
        maxParticipants: Number(form.maxParticipants),
        image: form.image.trim(),
        organizerName: form.organizerName.trim(),
        organizerDepartment: form.organizerDepartment,
        organizerEmail: form.organizerEmail.trim(),
        status: form.status,
        registrationOpen: form.registrationOpen,
      });
      if (res.ok) {
        navigate('/dashboard');
      }
    } else {
      const res = createEvent(form);
      if (res.ok) {
        navigate('/dashboard');
      }
    }
  };

  return (
    <DashboardLayout
      title={isEditMode ? 'Edit Campus Event' : 'Create New Event'}
      subtitle={
        isEditMode
          ? `Updating ${existingEvent.title}`
          : currentUser.role === 'admin'
          ? 'Publish a new official MIT College event'
          : 'Submit a new event for MIT College Administrator approval'
      }
    >
      <div style={{ marginBottom: 16 }}>
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => navigate(-1)}>
          <ArrowLeft size={15} />
          Back
        </button>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1.35fr 0.85fr',
          gap: 24,
          alignItems: 'start',
        }}
        className="create-event-grid"
      >
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Event Details & Schedule</h2>
            {!isEditMode && currentUser.role === 'organizer' && (
              <span className="badge badge-warning">Requires Admin Approval</span>
            )}
          </div>
          <div className="card-body">
            <form onSubmit={handleSubmit} noValidate>
              <div className="form-group">
                <label className="form-label" htmlFor="ev-title">
                  Event Title
                </label>
                <input
                  id="ev-title"
                  type="text"
                  className={`form-control ${errors.title ? 'error' : ''}`}
                  placeholder="e.g., Spring Cloud Architecture Bootcamp"
                  value={form.title}
                  onChange={(e) => handleChange('title', e.target.value)}
                />
                {errors.title && <span className="form-error">{errors.title}</span>}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="ev-desc">
                  Event Description
                </label>
                <textarea
                  id="ev-desc"
                  className={`form-control ${errors.description ? 'error' : ''}`}
                  rows={4}
                  placeholder="Describe the agenda, target audience, speakers, and prerequisites..."
                  value={form.description}
                  onChange={(e) => handleChange('description', e.target.value)}
                />
                {errors.description && <span className="form-error">{errors.description}</span>}
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label" htmlFor="ev-cat">
                    Category
                  </label>
                  <select
                    id="ev-cat"
                    className="form-control"
                    value={form.category}
                    onChange={(e) => handleChange('category', e.target.value)}
                  >
                    {EVENT_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="ev-cap">
                    Maximum Participants
                  </label>
                  <input
                    id="ev-cap"
                    type="number"
                    min="5"
                    max="5000"
                    className={`form-control ${errors.maxParticipants ? 'error' : ''}`}
                    value={form.maxParticipants}
                    onChange={(e) => handleChange('maxParticipants', e.target.value)}
                  />
                  {errors.maxParticipants && (
                    <span className="form-error">{errors.maxParticipants}</span>
                  )}
                </div>
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label" htmlFor="ev-date">
                    Event Date
                  </label>
                  <input
                    id="ev-date"
                    type="date"
                    className={`form-control ${errors.date ? 'error' : ''}`}
                    value={form.date}
                    onChange={(e) => handleChange('date', e.target.value)}
                  />
                  {errors.date && <span className="form-error">{errors.date}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="ev-time">
                    Event Time
                  </label>
                  <input
                    id="ev-time"
                    type="time"
                    className={`form-control ${errors.time ? 'error' : ''}`}
                    value={form.time}
                    onChange={(e) => handleChange('time', e.target.value)}
                  />
                  {errors.time && <span className="form-error">{errors.time}</span>}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="ev-venue">
                  Venue / Location
                </label>
                <input
                  id="ev-venue"
                  type="text"
                  className={`form-control ${errors.venue ? 'error' : ''}`}
                  placeholder="e.g., Main Auditorium, Block B"
                  value={form.venue}
                  onChange={(e) => handleChange('venue', e.target.value)}
                />
                {errors.venue && <span className="form-error">{errors.venue}</span>}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="ev-image">
                  Event Image URL
                </label>
                <input
                  id="ev-image"
                  type="url"
                  className={`form-control ${errors.image ? 'error' : ''}`}
                  placeholder="https://images.unsplash.com/..."
                  value={form.image}
                  onChange={(e) => handleChange('image', e.target.value)}
                />
                {errors.image && <span className="form-error">{errors.image}</span>}
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 6 }}>
                  {SAMPLE_IMAGE_PRESETS.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => handleChange('image', preset.url)}
                    >
                      <ImageIcon size={13} />
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              <div
                style={{
                  borderTop: '1px solid var(--border-color)',
                  paddingTop: 18,
                  marginTop: 18,
                }}
              >
                <h3 style={{ fontSize: '0.96rem', marginBottom: 14 }}>Organizer Details</h3>

                <div className="form-grid-2">
                  <div className="form-group">
                    <label className="form-label" htmlFor="ev-org-name">
                      Organizer Name
                    </label>
                    <input
                      id="ev-org-name"
                      type="text"
                      className={`form-control ${errors.organizerName ? 'error' : ''}`}
                      value={form.organizerName}
                      onChange={(e) => handleChange('organizerName', e.target.value)}
                    />
                    {errors.organizerName && (
                      <span className="form-error">{errors.organizerName}</span>
                    )}
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="ev-org-email">
                      Organizer Contact Email
                    </label>
                    <input
                      id="ev-org-email"
                      type="email"
                      className={`form-control ${errors.organizerEmail ? 'error' : ''}`}
                      value={form.organizerEmail}
                      onChange={(e) => handleChange('organizerEmail', e.target.value)}
                    />
                    {errors.organizerEmail && (
                      <span className="form-error">{errors.organizerEmail}</span>
                    )}
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="ev-org-dept">
                    Organizing Department / Unit
                  </label>
                  <select
                    id="ev-org-dept"
                    className="form-control"
                    value={form.organizerDepartment}
                    onChange={(e) => handleChange('organizerDepartment', e.target.value)}
                  >
                    {!DEPARTMENTS.includes(form.organizerDepartment) && (
                      <option value={form.organizerDepartment}>{form.organizerDepartment}</option>
                    )}
                    {DEPARTMENTS.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {isEditMode && (
                <div
                  style={{
                    borderTop: '1px solid var(--border-color)',
                    paddingTop: 18,
                    marginTop: 14,
                  }}
                >
                  <h3 style={{ fontSize: '0.96rem', marginBottom: 14 }}>Event Status Controls</h3>
                  <div className="form-grid-2" style={{ alignItems: 'center' }}>
                    <div className="form-group">
                      <label className="form-label" htmlFor="ev-status">
                        Lifecycle Status
                      </label>
                      <select
                        id="ev-status"
                        className="form-control"
                        value={form.status}
                        onChange={(e) => handleChange('status', e.target.value)}
                      >
                        <option value="upcoming">Upcoming</option>
                        <option value="ongoing">Ongoing</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </div>

                    <label
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                        fontSize: '0.9rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                        marginTop: 10,
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={form.registrationOpen}
                        onChange={(e) => handleChange('registrationOpen', e.target.checked)}
                        style={{ width: 17, height: 17 }}
                      />
                      Accepting student registrations
                    </label>
                  </div>
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 12 }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => navigate('/dashboard')}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-purple">
                  <Save size={16} />
                  {isEditMode ? 'Save Event Changes' : 'Submit Event'}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Live Card Preview */}
        <div className="card">
          <div className="card-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Sparkles size={16} color="var(--purple-600)" />
              <h2 className="card-title">Live Banner Preview</h2>
            </div>
          </div>
          <div className="card-body">
            <div
              style={{
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-lg)',
                overflow: 'hidden',
              }}
            >
              <div style={{ height: 190, backgroundColor: 'var(--navy-900)', position: 'relative' }}>
                <EventImage src={form.image} alt={form.title || 'Preview'} />
                <div className="event-card-top-badges">
                  <span className="event-card-category">{form.category}</span>
                  <span className="badge badge-success">Preview</span>
                </div>
              </div>
              <div style={{ padding: 16 }}>
                <h3 style={{ fontSize: '1.05rem', marginBottom: 6 }}>
                  {form.title || 'Your Event Title'}
                </h3>
                <p
                  style={{
                    fontSize: '0.84rem',
                    color: 'var(--text-secondary)',
                    marginBottom: 12,
                  }}
                >
                  {form.description
                    ? form.description.slice(0, 110) + (form.description.length > 110 ? '...' : '')
                    : 'Event description will appear here on student event cards.'}
                </p>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  <div>
                    <strong>Date:</strong> {form.date || 'TBD'} · {form.time || 'TBD'}
                  </div>
                  <div>
                    <strong>Venue:</strong> {form.venue || 'Campus Venue TBD'}
                  </div>
                  <div>
                    <strong>Capacity:</strong> {form.maxParticipants || 0} seats
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 960px) {
          .create-event-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </DashboardLayout>
  );
}
