import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  INITIAL_ACTIVITIES,
  INITIAL_EVENTS,
  INITIAL_REGISTRATIONS,
  INITIAL_USERS,
} from '../data/mockData';
import { isEventFull, isEventPast } from '../utils/eventUtils';

const STORAGE_KEYS = {
  USERS: 'mit_cems_v3_users',
  EVENTS: 'mit_cems_v3_events',
  REGISTRATIONS: 'mit_cems_v3_registrations',
  ACTIVITIES: 'mit_cems_v3_activities',
  CURRENT_USER_ID: 'mit_cems_v3_current_user_id',
  USER_SEED_VERSION: 'mit_cems_v3_user_seed_version',
  REGISTRATION_SEED_VERSION: 'mit_cems_v3_registration_seed_version',
};

const USER_SEED_VERSION = 'nepali-student-roster-v2';
const REGISTRATION_SEED_VERSION = 'synthetic-student-registrations-v6';

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [users, setUsers] = useState(() => {
    const savedUsers = readStorage(STORAGE_KEYS.USERS, null);
    if (!savedUsers) return INITIAL_USERS;

    return savedUsers.map((user) =>
      user.id === 'USR-STU-1' && user.email === 'student@mit.edu'
        ? { ...user, email: 'yusuf@mit.edu' }
        : user
    );
  });
  const [userSeedVersion, setUserSeedVersion] = useState(() =>
    readStorage(STORAGE_KEYS.USER_SEED_VERSION, null)
  );
  const [events, setEvents] = useState(() => readStorage(STORAGE_KEYS.EVENTS, INITIAL_EVENTS));
  const [registrations, setRegistrations] = useState(() =>
    readStorage(STORAGE_KEYS.REGISTRATIONS, INITIAL_REGISTRATIONS)
  );
  const [registrationSeedVersion, setRegistrationSeedVersion] = useState(() =>
    readStorage(STORAGE_KEYS.REGISTRATION_SEED_VERSION, null)
  );
  const [activities, setActivities] = useState(() =>
    readStorage(STORAGE_KEYS.ACTIVITIES, INITIAL_ACTIVITIES)
  );
  const [currentUserId, setCurrentUserId] = useState(() =>
    readStorage(STORAGE_KEYS.CURRENT_USER_ID, null)
  );
  const [toasts, setToasts] = useState([]);
  const [globalSearch, setGlobalSearch] = useState('');

  useEffect(() => {
    writeStorage(STORAGE_KEYS.USERS, users);
  }, [users]);

  useEffect(() => {
    if (userSeedVersion === USER_SEED_VERSION) return;

    setUsers((previousUsers) => {
      const existingIds = new Set(previousUsers.map((user) => user.id));
      return [
        ...previousUsers,
        ...INITIAL_USERS.filter((user) => !existingIds.has(user.id)),
      ];
    });
    writeStorage(STORAGE_KEYS.USER_SEED_VERSION, USER_SEED_VERSION);
    setUserSeedVersion(USER_SEED_VERSION);
  }, [userSeedVersion]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.EVENTS, events);
  }, [events]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.REGISTRATIONS, registrations);
  }, [registrations]);

  useEffect(() => {
    if (registrationSeedVersion === REGISTRATION_SEED_VERSION) return;

    setRegistrations((previousRegistrations) => {
      const savedRegistrations = previousRegistrations.filter(
        (registration) => !registration.id.startsWith('REG-SEED-')
      );
      const existingIds = new Set(savedRegistrations.map((registration) => registration.id));
      const seededRegistrations = INITIAL_REGISTRATIONS.filter(
        (registration) => !existingIds.has(registration.id)
      );
      const initialById = new Map(
        INITIAL_REGISTRATIONS.map((registration) => [registration.id, registration])
      );
      const normalizedRegistrations = savedRegistrations.map((registration) => {
        const initialRegistration = initialById.get(registration.id);
        return initialRegistration?.attendanceStatus
          ? { ...registration, attendanceStatus: initialRegistration.attendanceStatus }
          : registration;
      });
      return [...normalizedRegistrations, ...seededRegistrations];
    });
    writeStorage(STORAGE_KEYS.REGISTRATION_SEED_VERSION, REGISTRATION_SEED_VERSION);
    setRegistrationSeedVersion(REGISTRATION_SEED_VERSION);
  }, [registrationSeedVersion]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.ACTIVITIES, activities);
  }, [activities]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.CURRENT_USER_ID, currentUserId);
  }, [currentUserId]);

  const currentUser = users.find((u) => u.id === currentUserId) || null;

  const showToast = (message, type = 'info') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  };

  const dismissToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const logActivity = (type, message) => {
    const entry = {
      id: `ACT-${Date.now()}`,
      type,
      message,
      timestamp: new Date().toISOString(),
    };
    setActivities((prev) => [entry, ...prev].slice(0, 40));
  };

  // ==================== AUTHENTICATION ====================
  const login = (email, password) => {
    const normalizedEmail = email.trim().toLowerCase();
    const matched = users.find((u) => u.email.toLowerCase() === normalizedEmail);

    if (!matched || matched.password !== password) {
      return { ok: false, message: 'Invalid email address or password.' };
    }

    if (matched.status === 'suspended') {
      return {
        ok: false,
        message: 'This account has been deactivated. Please contact the MIT College Administrator.',
      };
    }

    if (matched.isNewUser) {
      setUsers((prev) =>
        prev.map((u) => (u.id === matched.id ? { ...u, isNewUser: false } : u))
      );
    }
    setCurrentUserId(matched.id);
    showToast(`Welcome back, ${matched.name}!`, 'success');
    return { ok: true, user: matched };
  };

  const registerStudent = ({ name, studentId, email, password, department }) => {
    const normalizedEmail = email.trim().toLowerCase();
    const normalizedStudentId = studentId.trim().toUpperCase();

    if (users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      return { ok: false, message: 'An account with this email address already exists.' };
    }
    if (users.some((u) => u.studentId.toUpperCase() === normalizedStudentId)) {
      return { ok: false, message: 'This Student ID is already registered.' };
    }

    const newUser = {
      id: `USR-STU-${Date.now()}`,
      name: name.trim(),
      email: normalizedEmail,
      password,
      role: 'student',
      studentId: normalizedStudentId,
      department,
      phone: '',
      bio: `${department} student at MIT College.`,
      status: 'active',
      isNewUser: true,
      createdAt: new Date().toISOString(),
    };

    setUsers((prev) => [...prev, newUser]);
    setCurrentUserId(newUser.id);
    logActivity('user_registered', `${newUser.name} (${newUser.studentId}) joined as a student.`);
    showToast(`Welcome to MIT College, ${newUser.name}!`, 'success');
    return { ok: true, user: newUser };
  };

  const registerOrganizer = ({ name, facultyId, email, password, department, designation }) => {
    const normalizedEmail = email.trim().toLowerCase();
    const normalizedFacultyId = facultyId.trim().toUpperCase();

    if (users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      return { ok: false, message: 'An account with this email address already exists.' };
    }
    if (users.some((u) => u.studentId.toUpperCase() === normalizedFacultyId)) {
      return { ok: false, message: 'This Faculty / Staff ID is already registered.' };
    }

    const newOrganizer = {
      id: `USR-ORG-${Date.now()}`,
      name: name.trim(),
      email: normalizedEmail,
      password,
      role: 'organizer',
      studentId: normalizedFacultyId,
      department,
      phone: '',
      bio: `${designation ? `${designation} · ` : ''}${department} organizer at MIT College.`,
      status: 'active',
      isNewUser: true,
      createdAt: new Date().toISOString(),
    };

    setUsers((prev) => [...prev, newOrganizer]);
    setCurrentUserId(newOrganizer.id);
    logActivity(
      'user_registered',
      `${newOrganizer.name} (${newOrganizer.studentId}) registered as an organizer.`
    );
    showToast(`Welcome to MIT College, ${newOrganizer.name}!`, 'success');
    return { ok: true, user: newOrganizer };
  };

  const verifyAccountForReset = (email, mitId) => {
    const normalizedEmail = email.trim().toLowerCase();
    const normalizedId = mitId.trim().toUpperCase();
    const matched = users.find((u) => u.email.toLowerCase() === normalizedEmail);

    if (!matched || matched.studentId.toUpperCase() !== normalizedId) {
      return {
        ok: false,
        message: 'No matching account found for that email address and MIT ID.',
      };
    }

    if (matched.status === 'suspended') {
      return {
        ok: false,
        message: 'This account is currently suspended. Contact the MIT College Administrator.',
      };
    }

    return { ok: true, user: matched };
  };

  const resetPassword = ({ email, mitId, newPassword }) => {
    const check = verifyAccountForReset(email, mitId);
    if (!check.ok) return check;

    setUsers((prev) =>
      prev.map((u) => (u.id === check.user.id ? { ...u, password: newPassword } : u))
    );
    logActivity('password_reset', `${check.user.name} reset their account password.`);
    showToast('Password reset successfully. Please sign in with your new password.', 'success');
    return { ok: true };
  };

  const logout = () => {
    if (currentUser?.isNewUser) {
      setUsers((prev) =>
        prev.map((u) => (u.id === currentUser.id ? { ...u, isNewUser: false } : u))
      );
    }
    setCurrentUserId(null);
    setGlobalSearch('');
    showToast('You have been logged out.', 'info');
  };

  const updateProfile = (updates) => {
    if (!currentUser) return { ok: false, message: 'Not authenticated.' };
    setUsers((prev) =>
      prev.map((u) =>
        u.id === currentUser.id
          ? {
              ...u,
              name: updates.name?.trim() || u.name,
              department: updates.department || u.department,
              phone: updates.phone ?? u.phone,
              bio: updates.bio ?? u.bio,
              ...(updates.newPassword ? { password: updates.newPassword } : {}),
            }
          : u
      )
    );
    showToast('Profile updated successfully.', 'success');
    return { ok: true };
  };

  // ==================== EVENT REGISTRATIONS ====================
  const isUserRegistered = (eventId, userId = currentUser?.id) => {
    if (!userId) return false;
    return registrations.some(
      (r) => r.eventId === eventId && r.userId === userId && r.status !== 'cancelled'
    );
  };

  const registerForEvent = (eventId) => {
    if (!currentUser) {
      return { ok: false, message: 'Please log in to register for events.' };
    }
    const event = events.find((e) => e.id === eventId);
    if (!event) {
      return { ok: false, message: 'Event not found.' };
    }
    if (event.approvalStatus !== 'approved') {
      showToast('This event is not open for public registration yet.', 'warning');
      return { ok: false, message: 'Event is not approved.' };
    }
    if (event.status === 'cancelled') {
      showToast('Cannot register for a cancelled event.', 'error');
      return { ok: false, message: 'Event is cancelled.' };
    }
    if (isEventPast(event)) {
      showToast('Registration is closed because this event has already passed.', 'error');
      return { ok: false, message: 'Cannot register for past events.' };
    }
    if (!event.registrationOpen) {
      showToast('Registration for this event has been closed by the organizer.', 'warning');
      return { ok: false, message: 'Registration is closed.' };
    }
    if (isUserRegistered(eventId, currentUser.id)) {
      showToast('You are already registered for this event.', 'warning');
      return { ok: false, message: 'Duplicate registration is not allowed.' };
    }
    if (isEventFull(event, registrations)) {
      showToast('Sorry, this event has reached maximum capacity.', 'error');
      return { ok: false, message: 'Event is fully booked.' };
    }

    const newReg = {
      id: `REG-${Date.now()}`,
      eventId,
      userId: currentUser.id,
      registeredAt: new Date().toISOString(),
      status: 'confirmed',
      attendanceStatus: 'pending',
    };

    setRegistrations((prev) => [newReg, ...prev]);
    logActivity('registration', `${currentUser.name} registered for "${event.title}".`);
    showToast(`Registered for "${event.title}"!`, 'success');
    return { ok: true, registration: newReg };
  };

  const cancelRegistration = (eventId, targetUserId = currentUser?.id) => {
    if (!currentUser || !targetUserId) {
      return { ok: false, message: 'Action not authorized.' };
    }
    const event = events.find((e) => e.id === eventId);
    const targetUser = users.find((u) => u.id === targetUserId);

    if (
      targetUserId === currentUser.id &&
      event &&
      isEventPast(event) &&
      currentUser.role === 'student'
    ) {
      showToast('Past event registrations cannot be cancelled.', 'warning');
      return { ok: false, message: 'Past event registrations cannot be cancelled.' };
    }

    const exists = registrations.some(
      (r) => r.eventId === eventId && r.userId === targetUserId && r.status !== 'cancelled'
    );
    if (!exists) {
      return { ok: false, message: 'Registration record not found.' };
    }

    setRegistrations((prev) =>
      prev.filter((r) => !(r.eventId === eventId && r.userId === targetUserId))
    );

    if (event) {
      const actor =
        targetUserId === currentUser.id
          ? `${currentUser.name} cancelled registration for "${event.title}".`
          : `${currentUser.name} removed ${targetUser?.name || 'a participant'} from "${event.title}".`;
      logActivity('cancellation', actor);
    }

    showToast(
      targetUserId === currentUser.id
        ? 'Event registration cancelled.'
        : 'Participant removed from event.',
      'info'
    );
    return { ok: true };
  };

  const updateRegistrationAttendance = (eventId, targetUserId, attendanceStatus) => {
    if (!currentUser || !['admin', 'organizer'].includes(currentUser.role)) {
      return { ok: false, message: 'Action not authorized.' };
    }
    if (!['pending', 'attended', 'absent'].includes(attendanceStatus)) {
      return { ok: false, message: 'Invalid attendance status.' };
    }

    const event = events.find((item) => item.id === eventId);
    if (!event) {
      return { ok: false, message: 'Event not found.' };
    }
    if (currentUser.role === 'organizer' && event.organizerId !== currentUser.id) {
      return { ok: false, message: 'You can only track attendance for your own events.' };
    }

    const targetUser = users.find((user) => user.id === targetUserId);
    const exists = registrations.some(
      (registration) =>
        registration.eventId === eventId &&
        registration.userId === targetUserId &&
        registration.status !== 'cancelled'
    );
    if (!exists) {
      return { ok: false, message: 'Registration record not found.' };
    }

    setRegistrations((previousRegistrations) =>
      previousRegistrations.map((registration) =>
        registration.eventId === eventId && registration.userId === targetUserId
          ? { ...registration, attendanceStatus }
          : registration
      )
    );

    const statusLabel =
      attendanceStatus === 'attended'
        ? 'marked present'
        : attendanceStatus === 'absent'
        ? 'marked absent'
        : 'reset to pending';
    logActivity(
      'attendance',
      `${currentUser.name} ${statusLabel}: ${targetUser?.name || 'student'} (${targetUser?.studentId || targetUserId}) for "${event.title}".`
    );
    showToast(
      `${targetUser?.name || 'Participant'} ${statusLabel}.`,
      attendanceStatus === 'attended' ? 'success' : 'info'
    );
    return { ok: true };
  };

  // ==================== EVENT CRUD & APPROVALS ====================
  const createEvent = (data) => {
    if (!currentUser || (currentUser.role !== 'organizer' && currentUser.role !== 'admin')) {
      return { ok: false, message: 'Only organizers or administrators can create events.' };
    }

    const isAdmin = currentUser.role === 'admin';
    const newEvent = {
      id: `EVT-${Math.floor(1000 + Math.random() * 9000)}`,
      title: data.title.trim(),
      description: data.description.trim(),
      category: data.category,
      date: data.date,
      time: data.time,
      venue: data.venue.trim(),
      organizerId: currentUser.id,
      organizerName: data.organizerName.trim() || currentUser.name,
      organizerDepartment: data.organizerDepartment || currentUser.department,
      organizerEmail: data.organizerEmail.trim() || currentUser.email,
      maxParticipants: Number(data.maxParticipants),
      image:
        data.image?.trim() ||
        'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1000&q=80',
      status: 'upcoming',
      approvalStatus: isAdmin ? 'approved' : 'pending',
      registrationOpen: true,
      createdAt: new Date().toISOString(),
    };

    setEvents((prev) => [newEvent, ...prev]);
    logActivity(
      isAdmin ? 'event_approved' : 'event_submitted',
      isAdmin
        ? `${currentUser.name} published "${newEvent.title}".`
        : `${currentUser.name} submitted "${newEvent.title}" for admin approval.`
    );
    showToast(
      isAdmin
        ? `Event "${newEvent.title}" published!`
        : `Event "${newEvent.title}" submitted for Admin approval.`,
      'success'
    );
    return { ok: true, event: newEvent };
  };

  const updateEvent = (eventId, updates) => {
    if (!currentUser) return { ok: false, message: 'Not authenticated.' };
    const existing = events.find((e) => e.id === eventId);
    if (!existing) return { ok: false, message: 'Event not found.' };

    const canEdit =
      currentUser.role === 'admin' ||
      (currentUser.role === 'organizer' && existing.organizerId === currentUser.id);
    if (!canEdit) {
      showToast('You do not have permission to edit this event.', 'error');
      return { ok: false, message: 'Permission denied.' };
    }

    setEvents((prev) =>
      prev.map((ev) =>
        ev.id === eventId
          ? {
              ...ev,
              ...updates,
              maxParticipants:
                updates.maxParticipants !== undefined
                  ? Number(updates.maxParticipants)
                  : ev.maxParticipants,
            }
          : ev
      )
    );

    logActivity('event_updated', `${currentUser.name} updated "${updates.title || existing.title}".`);
    showToast('Event updated successfully.', 'success');
    return { ok: true };
  };

  const deleteEvent = (eventId) => {
    if (!currentUser) return { ok: false, message: 'Not authenticated.' };
    const existing = events.find((e) => e.id === eventId);
    if (!existing) return { ok: false, message: 'Event not found.' };

    const canDelete =
      currentUser.role === 'admin' ||
      (currentUser.role === 'organizer' && existing.organizerId === currentUser.id);
    if (!canDelete) {
      showToast('You do not have permission to delete this event.', 'error');
      return { ok: false, message: 'Permission denied.' };
    }

    setEvents((prev) => prev.filter((ev) => ev.id !== eventId));
    setRegistrations((prev) => prev.filter((r) => r.eventId !== eventId));
    logActivity('event_deleted', `${currentUser.name} deleted event "${existing.title}".`);
    showToast(`Event "${existing.title}" deleted.`, 'info');
    return { ok: true };
  };

  const approveEvent = (eventId) => {
    if (currentUser?.role !== 'admin') return { ok: false, message: 'Admin access required.' };
    const existing = events.find((e) => e.id === eventId);
    if (!existing) return { ok: false, message: 'Event not found.' };

    setEvents((prev) =>
      prev.map((ev) =>
        ev.id === eventId ? { ...ev, approvalStatus: 'approved', rejectionReason: '' } : ev
      )
    );
    logActivity('event_approved', `${currentUser.name} approved "${existing.title}".`);
    showToast(`"${existing.title}" is now approved and live.`, 'success');
    return { ok: true };
  };

  const rejectEvent = (eventId, reason = 'Did not meet campus scheduling guidelines.') => {
    if (currentUser?.role !== 'admin') return { ok: false, message: 'Admin access required.' };
    const existing = events.find((e) => e.id === eventId);
    if (!existing) return { ok: false, message: 'Event not found.' };

    setEvents((prev) =>
      prev.map((ev) =>
        ev.id === eventId ? { ...ev, approvalStatus: 'rejected', rejectionReason: reason } : ev
      )
    );
    logActivity('event_rejected', `${currentUser.name} rejected "${existing.title}".`);
    showToast(`"${existing.title}" was rejected.`, 'warning');
    return { ok: true };
  };

  // ==================== ADMIN USER MANAGEMENT ====================
  const createAccount = ({ name, accountId, email, password, role, department }) => {
    if (currentUser?.role !== 'admin') {
      return { ok: false, message: 'Admin access required.' };
    }

    const normalizedEmail = email.trim().toLowerCase();
    const normalizedAccountId = accountId.trim().toUpperCase();
    if (!name.trim()) return { ok: false, message: 'Full name is required.' };
    if (!normalizedAccountId) return { ok: false, message: 'Account ID is required.' };
    if (!normalizedEmail) return { ok: false, message: 'Email address is required.' };
    if (!password || password.length < 6) {
      return { ok: false, message: 'Password must be at least 6 characters.' };
    }
    if (users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      return { ok: false, message: 'An account with this email address already exists.' };
    }
    if (users.some((u) => u.studentId?.toUpperCase() === normalizedAccountId)) {
      return { ok: false, message: 'This account ID is already registered.' };
    }

    const prefix = role === 'admin' ? 'ADM' : role === 'organizer' ? 'ORG' : 'STU';
    const newUser = {
      id: `USR-${prefix}-${Date.now()}`,
      name: name.trim(),
      email: normalizedEmail,
      password,
      role,
      studentId: normalizedAccountId,
      department,
      phone: '',
      bio: `${department} ${role} at MIT College.`,
      status: 'active',
      isNewUser: false,
      createdAt: new Date().toISOString(),
    };

    setUsers((prev) => [...prev, newUser]);
    logActivity(
      'user_registered',
      `${currentUser.name} created ${role} account ${newUser.name} (${newUser.email}).`
    );
    showToast(`${newUser.name} account created.`, 'success');
    return { ok: true, user: newUser };
  };

  const updateUserRole = (userId, newRole) => {
    if (currentUser?.role !== 'admin') return { ok: false, message: 'Admin access required.' };
    if (userId === currentUser.id) {
      showToast('You cannot change your own active admin role.', 'warning');
      return { ok: false, message: 'Cannot change own role.' };
    }
    const target = users.find((u) => u.id === userId);
    if (!target) return { ok: false, message: 'User not found.' };

    setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, role: newRole } : u)));
    logActivity('user_updated', `${currentUser.name} updated ${target.name}'s role to ${newRole}.`);
    showToast(`${target.name} is now a ${newRole}.`, 'success');
    return { ok: true };
  };

  const toggleUserStatus = (userId) => {
    if (currentUser?.role !== 'admin') return { ok: false, message: 'Admin access required.' };
    if (userId === currentUser.id) {
      showToast('You cannot deactivate your own administrator account.', 'warning');
      return { ok: false, message: 'Cannot deactivate self.' };
    }
    const target = users.find((u) => u.id === userId);
    if (!target) return { ok: false, message: 'User not found.' };

    const nextStatus = target.status === 'suspended' ? 'active' : 'suspended';
    setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, status: nextStatus } : u)));
    logActivity(
      'user_updated',
      `${currentUser.name} ${nextStatus === 'active' ? 'activated' : 'suspended'} ${target.name}.`
    );
    showToast(`${target.name} has been ${nextStatus}.`, 'info');
    return { ok: true };
  };

  const deleteUser = (userId) => {
    if (currentUser?.role !== 'admin') return { ok: false, message: 'Admin access required.' };
    if (userId === currentUser.id) {
      showToast('You cannot delete your own account.', 'warning');
      return { ok: false, message: 'Cannot delete self.' };
    }
    const target = users.find((u) => u.id === userId);
    if (!target) return { ok: false, message: 'User not found.' };

    setUsers((prev) => prev.filter((u) => u.id !== userId));
    setRegistrations((prev) => prev.filter((r) => r.userId !== userId));
    logActivity('user_deleted', `${currentUser.name} removed user ${target.name}.`);
    showToast(`User ${target.name} removed.`, 'info');
    return { ok: true };
  };

  const resetDemoData = () => {
    setUsers(INITIAL_USERS);
    setEvents(INITIAL_EVENTS);
    setRegistrations(INITIAL_REGISTRATIONS);
    setActivities(INITIAL_ACTIVITIES);
    setCurrentUserId(null);
    showToast('Demo data restored to defaults.', 'info');
  };

  const value = {
    users,
    events,
    registrations,
    activities,
    currentUser,
    toasts,
    globalSearch,
    setGlobalSearch,
    showToast,
    dismissToast,
    login,
    registerStudent,
    registerOrganizer,
    verifyAccountForReset,
    resetPassword,
    logout,
    updateProfile,
    isUserRegistered,
    registerForEvent,
    cancelRegistration,
    updateRegistrationAttendance,
    createEvent,
    updateEvent,
    deleteEvent,
    approveEvent,
    rejectEvent,
    createAccount,
    updateUserRole,
    toggleUserStatus,
    deleteUser,
    resetDemoData,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
