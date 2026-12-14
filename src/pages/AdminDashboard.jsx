import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  BarChart3,
  Calendar,
  Check,
  Clock,
  Edit3,
  PlusCircle,
  Search,
  ShieldAlert,
  Trash2,
  UserPlus,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import ConfirmModal from '../components/ConfirmModal';
import ParticipantsModal from '../components/ParticipantsModal';
import StatCard from '../components/StatCard';
import { useApp } from '../context/AppContext';
import { DEPARTMENTS, EVENT_CATEGORIES } from '../data/mockData';
import DashboardLayout from '../layouts/DashboardLayout';
import {
  formatEventDate,
  formatEventTime,
  formatTimestamp,
  getRegisteredCount,
} from '../utils/eventUtils';

export default function AdminDashboard() {
  const {
    currentUser,
    users,
    events,
    registrations,
    activities,
    approveEvent,
    rejectEvent,
    createAccount,
    deleteEvent,
    updateUserRole,
    toggleUserStatus,
    deleteUser,
  } = useApp();

  const [activeTab, setActiveTab] = useState('overview');
  const [eventSearch, setEventSearch] = useState('');
  const [approvalFilter, setApprovalFilter] = useState('all');
  const [userSearch, setUserSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [createAccountOpen, setCreateAccountOpen] = useState(false);
  const [createAccountError, setCreateAccountError] = useState('');
  const [newAccount, setNewAccount] = useState({
    name: '',
    accountId: '',
    email: '',
    password: '',
    role: 'student',
    department: DEPARTMENTS[0],
  });

  const [participantsEvent, setParticipantsEvent] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectReason, setRejectReason] = useState('');

  const studentCount = users.filter((u) => u.role === 'student').length;
  const organizerCount = users.filter((u) => u.role === 'organizer').length;
  const pendingEvents = events.filter((e) => e.approvalStatus === 'pending');

  const totalPlatformRegistrations = events.reduce(
    (sum, ev) => sum + getRegisteredCount(ev, registrations),
    0
  );

  // Registration statistics by category
  const categoryStats = useMemo(() => {
    return EVENT_CATEGORIES.map((cat) => {
      const catEvents = events.filter((e) => e.category === cat && e.approvalStatus === 'approved');
      const seats = catEvents.reduce((s, e) => s + Number(e.maxParticipants), 0);
      const reg = catEvents.reduce((s, e) => s + getRegisteredCount(e, registrations), 0);
      return {
        category: cat,
        eventCount: catEvents.length,
        registrations: reg,
        capacity: seats,
        pct: seats > 0 ? Math.round((reg / seats) * 100) : 0,
      };
    })
      .filter((c) => c.eventCount > 0)
      .sort((a, b) => b.registrations - a.registrations);
  }, [events, registrations]);

  const filteredEvents = events
    .filter((ev) => {
      const q = eventSearch.trim().toLowerCase();
      if (q) {
        const hit =
          ev.title.toLowerCase().includes(q) ||
          ev.organizerName.toLowerCase().includes(q) ||
          ev.category.toLowerCase().includes(q);
        if (!hit) return false;
      }
      if (approvalFilter !== 'all' && ev.approvalStatus !== approvalFilter) return false;
      return true;
    })
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  const filteredUsers = users.filter((u) => {
    const q = userSearch.trim().toLowerCase();
    if (q) {
      const hit =
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.studentId.toLowerCase().includes(q) ||
        u.department.toLowerCase().includes(q);
      if (!hit) return false;
    }
    if (roleFilter !== 'all' && u.role !== roleFilter) return false;
    return true;
  });

  const handleRejectSubmit = (e) => {
    e.preventDefault();
    if (rejectTarget) {
      rejectEvent(
        rejectTarget.id,
        rejectReason.trim() || 'Needs schedule or venue revision before approval.'
      );
    }
    setRejectTarget(null);
    setRejectReason('');
  };

  const handleCreateAccount = (e) => {
    e.preventDefault();
    setCreateAccountError('');
    const result = createAccount(newAccount);
    if (!result.ok) {
      setCreateAccountError(result.message);
      return;
    }
    setCreateAccountOpen(false);
    setNewAccount({
      name: '',
      accountId: '',
      email: '',
      password: '',
      role: 'student',
      department: DEPARTMENTS[0],
    });
  };

  return (
    <DashboardLayout
      title="Administrator Dashboard"
      subtitle="MIT College Campus Event Governance, Analytics & User Administration"
    >
      <div className="hero-banner">
        <div>
          <h2>Campus Administration Control Center</h2>
          <p>
            Review pending organizer event submissions, monitor campus registration trends, and
            manage student and faculty accounts.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Link to="/create-event" className="btn btn-purple">
            <PlusCircle size={17} />
            Publish Official Event
          </Link>
        </div>
      </div>

      <div className="stats-grid">
        <StatCard
          label="Total Registered Users"
          value={users.length}
          sub={`${studentCount} students · ${organizerCount} organizers`}
          icon={Users}
          tone="navy"
        />
        <StatCard
          label="Total Campus Events"
          value={events.length}
          sub={`${events.filter((e) => e.approvalStatus === 'approved').length} approved`}
          icon={Calendar}
          tone="purple"
        />
        <StatCard
          label="Total Registrations"
          value={totalPlatformRegistrations}
          sub="Confirmed campus seats"
          icon={UserCheck}
          tone="green"
        />
        <StatCard
          label="Pending Approvals"
          value={pendingEvents.length}
          sub={pendingEvents.length > 0 ? 'Requires admin review' : 'All caught up'}
          icon={Clock}
          tone="amber"
        />
      </div>

      <div className="section-header" style={{ marginBottom: 20 }}>
        <div className="pill-tabs">
          <button
            type="button"
            className={`pill-tab ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            Overview & Approvals ({pendingEvents.length})
          </button>
          <button
            type="button"
            className={`pill-tab ${activeTab === 'events' ? 'active' : ''}`}
            onClick={() => setActiveTab('events')}
          >
            Event Management ({events.length})
          </button>
          <button
            type="button"
            className={`pill-tab ${activeTab === 'users' ? 'active' : ''}`}
            onClick={() => setActiveTab('users')}
          >
            User Management ({users.length})
          </button>
        </div>
      </div>

      {activeTab === 'overview' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
          {/* Pending Event Approvals */}
          <div className="card">
            <div className="card-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <ShieldAlert size={18} color="var(--warning-600)" />
                <h2 className="card-title">Pending Event Approvals</h2>
              </div>
              <span className="badge badge-warning">{pendingEvents.length} pending</span>
            </div>

            {pendingEvents.length === 0 ? (
              <div className="card-body">
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                  No pending event submissions right now. All organizer requests have been reviewed.
                </p>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Event Title</th>
                      <th>Organizer</th>
                      <th>Date & Venue</th>
                      <th>Capacity</th>
                      <th style={{ textAlign: 'right' }}>Decision</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pendingEvents.map((ev) => (
                      <tr key={ev.id}>
                        <td>
                          <Link
                            to={`/events/${ev.id}`}
                            style={{ fontWeight: 600, color: 'var(--navy-800)' }}
                          >
                            {ev.title}
                          </Link>
                          <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                            {ev.category} · Submitted {formatTimestamp(ev.createdAt)}
                          </div>
                        </td>
                        <td>
                          <div style={{ fontWeight: 500 }}>{ev.organizerName}</div>
                          <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                            {ev.organizerDepartment}
                          </div>
                        </td>
                        <td>
                          <div>
                            {formatEventDate(ev.date)} · {formatEventTime(ev.time)}
                          </div>
                          <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                            {ev.venue}
                          </div>
                        </td>
                        <td>{ev.maxParticipants} seats</td>
                        <td style={{ textAlign: 'right' }}>
                          <div style={{ display: 'inline-flex', gap: 8 }}>
                            <button
                              type="button"
                              className="btn btn-success-outline btn-sm"
                              onClick={() => approveEvent(ev.id)}
                            >
                              <Check size={14} /> Approve
                            </button>
                            <button
                              type="button"
                              className="btn btn-danger-outline btn-sm"
                              onClick={() => {
                                setRejectTarget(ev);
                                setRejectReason('');
                              }}
                            >
                              <X size={14} /> Reject
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1.15fr 0.85fr',
              gap: 20,
            }}
            className="admin-split-grid"
          >
            {/* Registration Statistics */}
            <div className="card">
              <div className="card-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <BarChart3 size={18} color="var(--purple-600)" />
                  <h2 className="card-title">Registration Statistics by Category</h2>
                </div>
              </div>
              <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {categoryStats.map((stat) => (
                  <div key={stat.category}>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: '0.84rem',
                        marginBottom: 5,
                      }}
                    >
                      <span style={{ fontWeight: 600 }}>
                        {stat.category}{' '}
                        <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>
                          ({stat.eventCount} {stat.eventCount === 1 ? 'event' : 'events'})
                        </span>
                      </span>
                      <span style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>
                        {stat.registrations} / {stat.capacity} ({stat.pct}%)
                      </span>
                    </div>
                    <div className="capacity-track" style={{ height: 8 }}>
                      <div
                        className="capacity-fill"
                        style={{
                          width: `${stat.pct}%`,
                          backgroundColor: 'var(--purple-600)',
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Activities */}
            <div className="card">
              <div className="card-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Activity size={18} color="var(--navy-800)" />
                  <h2 className="card-title">Recent Platform Activities</h2>
                </div>
              </div>
              <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {activities.slice(0, 7).map((act) => (
                  <div
                    key={act.id}
                    style={{
                      paddingBottom: 10,
                      borderBottom: '1px solid var(--border-color)',
                      fontSize: '0.84rem',
                    }}
                  >
                    <div style={{ color: 'var(--text-primary)', fontWeight: 500 }}>
                      {act.message}
                    </div>
                    <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginTop: 2 }}>
                      {formatTimestamp(act.timestamp)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'events' && (
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">All Campus Events</h2>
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
                  placeholder="Search events..."
                  value={eventSearch}
                  onChange={(e) => setEventSearch(e.target.value)}
                />
              </div>
              <select
                className="form-control"
                style={{ width: 165, paddingTop: 7, paddingBottom: 7 }}
                value={approvalFilter}
                onChange={(e) => setApprovalFilter(e.target.value)}
              >
                <option value="all">All Approvals</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
          </div>

          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Event</th>
                  <th>Organizer</th>
                  <th>Date</th>
                  <th>Seats</th>
                  <th>Approval</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredEvents.map((ev) => {
                  const regCount = getRegisteredCount(ev, registrations);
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
                          {ev.category} · {ev.venue}
                        </div>
                      </td>
                      <td>
                        <div>{ev.organizerName}</div>
                        <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                          {ev.organizerDepartment}
                        </div>
                      </td>
                      <td>{formatEventDate(ev.date)}</td>
                      <td>
                        {regCount} / {ev.maxParticipants}
                      </td>
                      <td>
                        <span
                          className={`badge ${
                            ev.approvalStatus === 'approved'
                              ? 'badge-success'
                              : ev.approvalStatus === 'pending'
                              ? 'badge-warning'
                              : 'badge-danger'
                          }`}
                          style={{ textTransform: 'capitalize' }}
                        >
                          {ev.approvalStatus}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: 6, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                          {ev.approvalStatus !== 'approved' && (
                            <button
                              type="button"
                              className="btn btn-success-outline btn-sm"
                              onClick={() => approveEvent(ev.id)}
                            >
                              <Check size={14} /> Approve
                            </button>
                          )}
                          {ev.approvalStatus === 'pending' && (
                            <button
                              type="button"
                              className="btn btn-danger-outline btn-sm"
                              onClick={() => {
                                setRejectTarget(ev);
                                setRejectReason('');
                              }}
                            >
                              <X size={14} /> Reject
                            </button>
                          )}
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => setParticipantsEvent(ev)}
                            aria-label={`View student registrations for ${ev.title}`}
                            title="View student registrations"
                          >
                            <Users size={14} />
                          </button>
                          <Link to={`/edit-event/${ev.id}`} className="btn btn-secondary btn-sm">
                            <Edit3 size={14} />
                          </Link>
                          <button
                            type="button"
                            className="btn btn-danger-outline btn-sm"
                            onClick={() => setDeleteTarget({ type: 'event', item: ev })}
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
        </div>
      )}

      {activeTab === 'users' && (
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Registered Accounts</h2>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                View all students and organizers, and change an account's role using the Role menu.
              </p>
            </div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-purple btn-sm"
                onClick={() => {
                  setCreateAccountError('');
                  setCreateAccountOpen(true);
                }}
              >
                <UserPlus size={15} />
                Create Account
              </button>
              <span className="badge badge-neutral" style={{ alignSelf: 'center' }}>
                Showing {filteredUsers.length} of {users.length} accounts
              </span>
              <div style={{ position: 'relative', width: 230 }}>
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
                  placeholder="Search name, email, or ID..."
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                />
              </div>
              <select
                className="form-control"
                style={{ width: 155, paddingTop: 7, paddingBottom: 7 }}
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
              >
                <option value="all">All Roles</option>
                <option value="student">Students</option>
                <option value="organizer">Organizers</option>
                <option value="admin">Admins</option>
              </select>
            </div>
          </div>

          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>ID</th>
                  <th>Department</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                      No accounts match the current search and role filters.
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((u) => {
                    const isSelf = u.id === currentUser.id;
                    return (
                      <tr key={u.id}>
                        <td>
                          <div style={{ fontWeight: 600 }}>{u.name}</div>
                          <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                            {u.email}
                          </div>
                        </td>
                        <td>
                          <span className="badge badge-neutral">{u.studentId}</span>
                        </td>
                        <td>{u.department}</td>
                        <td>
                          <select
                            className="form-control"
                            style={{ padding: '5px 8px', fontSize: '0.8rem', minWidth: 115 }}
                            value={u.role}
                            disabled={isSelf}
                            onChange={(e) => updateUserRole(u.id, e.target.value)}
                            aria-label={`Role for ${u.name}`}
                          >
                            <option value="student">Student</option>
                            <option value="organizer">Organizer</option>
                            <option value="admin">Administrator</option>
                          </select>
                        </td>
                        <td>
                          <span
                            className={`badge ${
                              u.status === 'suspended' ? 'badge-danger' : 'badge-success'
                            }`}
                            style={{ textTransform: 'capitalize' }}
                          >
                            {u.status || 'active'}
                          </span>
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          {isSelf ? (
                            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                              Current Session
                            </span>
                          ) : (
                            <div style={{ display: 'inline-flex', gap: 6 }}>
                              <button
                                type="button"
                                className="btn btn-secondary btn-sm"
                                onClick={() => toggleUserStatus(u.id)}
                              >
                                {u.status === 'suspended' ? 'Activate' : 'Suspend'}
                              </button>
                              <button
                                type="button"
                                className="btn btn-danger-outline btn-sm"
                                onClick={() => setDeleteTarget({ type: 'user', item: u })}
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {createAccountOpen && (
        <div
          className="modal-backdrop"
          onClick={() => {
            setCreateAccountOpen(false);
            setCreateAccountError('');
          }}
        >
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 style={{ fontSize: '1.04rem' }}>Create New Account</h3>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setCreateAccountOpen(false)}
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleCreateAccount}>
              <div className="modal-body">
                {createAccountError && (
                  <div className="alert alert-error" style={{ marginBottom: 14 }}>
                    {createAccountError}
                  </div>
                )}
                <div className="form-grid-2">
                  <div className="form-group">
                    <label className="form-label" htmlFor="create-name">Full Name</label>
                    <input
                      id="create-name"
                      className="form-control"
                      value={newAccount.name}
                      onChange={(e) =>
                        setNewAccount((prev) => ({ ...prev, name: e.target.value }))
                      }
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="create-id">Account ID</label>
                    <input
                      id="create-id"
                      className="form-control"
                      placeholder="MIT-2026-0912"
                      value={newAccount.accountId}
                      onChange={(e) =>
                        setNewAccount((prev) => ({ ...prev, accountId: e.target.value }))
                      }
                      required
                    />
                  </div>
                </div>
                <div className="form-grid-2">
                  <div className="form-group">
                    <label className="form-label" htmlFor="create-email">Email Address</label>
                    <input
                      id="create-email"
                      type="email"
                      className="form-control"
                      value={newAccount.email}
                      onChange={(e) =>
                        setNewAccount((prev) => ({ ...prev, email: e.target.value }))
                      }
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="create-password">Password</label>
                    <input
                      id="create-password"
                      type="password"
                      className="form-control"
                      placeholder="Min. 6 characters"
                      value={newAccount.password}
                      onChange={(e) =>
                        setNewAccount((prev) => ({ ...prev, password: e.target.value }))
                      }
                      required
                    />
                  </div>
                </div>
                <div className="form-grid-2">
                  <div className="form-group">
                    <label className="form-label" htmlFor="create-role">Account Role</label>
                    <select
                      id="create-role"
                      className="form-control"
                      value={newAccount.role}
                      onChange={(e) =>
                        setNewAccount((prev) => ({ ...prev, role: e.target.value }))
                      }
                    >
                      <option value="student">Student</option>
                      <option value="organizer">Organizer</option>
                      <option value="admin">Administrator</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="create-department">Department</label>
                    <select
                      id="create-department"
                      className="form-control"
                      value={newAccount.department}
                      onChange={(e) =>
                        setNewAccount((prev) => ({ ...prev, department: e.target.value }))
                      }
                    >
                      {DEPARTMENTS.map((department) => (
                        <option key={department} value={department}>
                          {department}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setCreateAccountOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-purple">
                  <UserPlus size={16} />
                  Create Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reject Event Reason Modal */}
      {rejectTarget && (
        <div className="modal-backdrop" onClick={() => setRejectTarget(null)}>
          <div className="modal-panel" style={{ maxWidth: 460 }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 style={{ fontSize: '1.04rem' }}>Reject Event Submission</h3>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setRejectTarget(null)}
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleRejectSubmit}>
              <div className="modal-body">
                <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: 14 }}>
                  Provide feedback for <strong>{rejectTarget.title}</strong> submitted by{' '}
                  {rejectTarget.organizerName}:
                </p>
                <textarea
                  className="form-control"
                  rows={3}
                  placeholder="Optional reason or revision request..."
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                />
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setRejectTarget(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-danger">
                  Confirm Rejection
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {participantsEvent && (
        <ParticipantsModal
          event={events.find((e) => e.id === participantsEvent.id) || participantsEvent}
          onClose={() => setParticipantsEvent(null)}
        />
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title={deleteTarget?.type === 'user' ? 'Remove User Account' : 'Delete Campus Event'}
        message={
          deleteTarget
            ? deleteTarget.type === 'user'
              ? `Are you sure you want to permanently remove "${deleteTarget.item.name}" (${deleteTarget.item.email})?`
              : `Are you sure you want to delete "${deleteTarget.item.title}"?`
            : ''
        }
        confirmLabel="Confirm Delete"
        onConfirm={() => {
          if (deleteTarget?.type === 'event') deleteEvent(deleteTarget.item.id);
          if (deleteTarget?.type === 'user') deleteUser(deleteTarget.item.id);
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />

      <style>{`
        @media (max-width: 960px) {
          .admin-split-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </DashboardLayout>
  );
}
