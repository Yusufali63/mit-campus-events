import React, { useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  CalendarCheck,
  Compass,
  GraduationCap,
  Info,
  LayoutDashboard,
  LogOut,
  Menu,
  PlusCircle,
  Search,
  ShieldCheck,
  UserCircle,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getInitials } from '../utils/eventUtils';

export default function DashboardLayout({ title, subtitle, children }) {
  const { currentUser, logout, registrations, events, globalSearch, setGlobalSearch } = useApp();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  if (!currentUser) return null;

  const myRegisteredCount = registrations.filter(
    (r) => r.userId === currentUser.id && r.status !== 'cancelled'
  ).length;

  const pendingApprovalsCount = events.filter((e) => e.approvalStatus === 'pending').length;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleTopSearchSubmit = (e) => {
    e.preventDefault();
    if (location.pathname !== '/explore') {
      navigate('/explore');
    }
  };

  const roleLabel =
    currentUser.role === 'admin'
      ? 'Administrator'
      : currentUser.role === 'organizer'
      ? 'Event Organizer'
      : 'Student';

  const navItems = [
    {
      to: '/dashboard',
      label:
        currentUser.role === 'admin'
          ? 'Admin Dashboard'
          : currentUser.role === 'organizer'
          ? 'Organizer Dashboard'
          : 'Student Dashboard',
      icon: currentUser.role === 'admin' ? ShieldCheck : LayoutDashboard,
      badge:
        currentUser.role === 'admin' && pendingApprovalsCount > 0 ? pendingApprovalsCount : null,
    },
    {
      to: '/explore',
      label: 'Explore Events',
      icon: Compass,
    },
  ];

  if (currentUser.role === 'student') {
    navItems.push({
      to: '/my-events',
      label: 'My Events',
      icon: CalendarCheck,
      badge: myRegisteredCount > 0 ? myRegisteredCount : null,
    });
  }

  if (currentUser.role === 'organizer' || currentUser.role === 'admin') {
    navItems.push({
      to: '/create-event',
      label: 'Create Event',
      icon: PlusCircle,
    });
  }

  const secondaryItems = [
    { to: '/profile', label: 'My Profile', icon: UserCircle },
    { to: '/about', label: 'About Platform', icon: Info },
  ];

  return (
    <div className="app-shell">
      <div
        className={`sidebar-backdrop ${sidebarOpen ? 'open' : ''}`}
        onClick={() => setSidebarOpen(false)}
      />

      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <div className="brand-mark">
            <GraduationCap size={21} />
          </div>
          <div className="brand-text-wrap">
            <span className="brand-title">MIT College</span>
            <span className="brand-subtitle">Campus Event Portal</span>
          </div>
          <button
            type="button"
            className="mobile-menu-btn"
            style={{ marginLeft: 'auto', borderColor: 'rgba(255,255,255,0.2)', color: '#fff' }}
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation menu"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-nav" aria-label="Main navigation">
          <div className="sidebar-section-label">Workspace</div>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                onClick={() => setSidebarOpen(false)}
              >
                <Icon size={18} />
                <span>{item.label}</span>
                {item.badge !== null && item.badge !== undefined && (
                  <span className="nav-badge">{item.badge}</span>
                )}
              </NavLink>
            );
          })}

          <div className="sidebar-section-label">Account & Info</div>
          {secondaryItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                onClick={() => setSidebarOpen(false)}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-user-card">
            <div className={`user-avatar ${currentUser.role !== 'student' ? 'purple' : ''}`}>
              {getInitials(currentUser.name)}
            </div>
            <div className="sidebar-user-meta">
              <div className="sidebar-user-name">{currentUser.name}</div>
              <div className="sidebar-user-role">
                {roleLabel} · {currentUser.studentId}
              </div>
            </div>
          </div>

          <button
            type="button"
            className="btn btn-secondary"
            style={{
              width: '100%',
              backgroundColor: 'rgba(255,255,255,0.08)',
              borderColor: 'rgba(255,255,255,0.14)',
              color: '#ffffff',
            }}
            onClick={handleLogout}
          >
            <LogOut size={16} />
            Sign Out
          </button>
        </div>
      </aside>

      <div className="main-wrapper">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={20} />
            </button>
            <div className="topbar-title-block">
              <h1>{title}</h1>
              {subtitle && <p>{subtitle}</p>}
            </div>
          </div>

          <div className="topbar-right">
            <form className="topbar-search" onSubmit={handleTopSearchSubmit}>
              <Search size={15} className="topbar-search-icon" />
              <input
                type="text"
                placeholder="Search campus events..."
                value={globalSearch}
                onChange={(e) => {
                  setGlobalSearch(e.target.value);
                  if (location.pathname !== '/explore' && e.target.value.trim().length > 0) {
                    navigate('/explore');
                  }
                }}
              />
            </form>

            <span className={`badge ${currentUser.role === 'student' ? 'badge-navy' : 'badge-purple'}`}>
              {roleLabel}
            </span>
          </div>
        </header>

        <main className="page-content">{children}</main>
      </div>
    </div>
  );
}
