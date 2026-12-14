import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CalendarX2, RotateCcw, Search } from 'lucide-react';
import EventCard from '../components/EventCard';
import { useApp } from '../context/AppContext';
import { EVENT_CATEGORIES } from '../data/mockData';
import DashboardLayout from '../layouts/DashboardLayout';
import {
  getEventDisplayStatus,
  getRegisteredCount,
  isEventFull,
  isEventPast,
} from '../utils/eventUtils';

export default function ExploreEventsPage() {
  const { events, registrations, globalSearch, setGlobalSearch } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialCategory = searchParams.get('category') || 'All';
  const [searchTerm, setSearchTerm] = useState(globalSearch || '');
  const [categoryFilter, setCategoryFilter] = useState(initialCategory);
  const [dateFilter, setDateFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('upcoming');

  useEffect(() => {
    setSearchTerm(globalSearch);
  }, [globalSearch]);

  useEffect(() => {
    const paramCat = searchParams.get('category');
    if (paramCat) {
      setCategoryFilter(paramCat);
    }
  }, [searchParams]);

  const handleSearchChange = (val) => {
    setSearchTerm(val);
    setGlobalSearch(val);
  };

  const resetFilters = () => {
    setSearchTerm('');
    setGlobalSearch('');
    setCategoryFilter('All');
    setDateFilter('all');
    setStatusFilter('all');
    setSortBy('upcoming');
    setSearchParams({});
  };

  const filteredEvents = useMemo(() => {
    const now = new Date();
    const todayStr = now.toISOString().slice(0, 10);
    const weekLater = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    const monthLater = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

    const approved = events.filter((ev) => ev.approvalStatus === 'approved');

    const matching = approved.filter((ev) => {
      const q = searchTerm.trim().toLowerCase();
      if (q) {
        const matchesQuery =
          ev.title.toLowerCase().includes(q) ||
          ev.description.toLowerCase().includes(q) ||
          ev.venue.toLowerCase().includes(q) ||
          ev.organizerName.toLowerCase().includes(q) ||
          ev.category.toLowerCase().includes(q);
        if (!matchesQuery) return false;
      }

      if (categoryFilter !== 'All' && ev.category !== categoryFilter) {
        return false;
      }

      const evDate = new Date(`${ev.date}T${ev.time || '23:59'}`);
      const past = isEventPast(ev);

      if (dateFilter === 'today' && ev.date !== todayStr) return false;
      if (dateFilter === 'week' && (past || evDate > weekLater)) return false;
      if (dateFilter === 'month' && (past || evDate > monthLater)) return false;
      if (dateFilter === 'upcoming' && past) return false;
      if (dateFilter === 'past' && !past) return false;

      const status = getEventDisplayStatus(ev, registrations).label;
      if (statusFilter === 'open' && (past || isEventFull(ev, registrations) || !ev.registrationOpen || ev.status === 'cancelled')) {
        return false;
      }
      if (statusFilter === 'filling' && status !== 'Filling Fast') return false;
      if (statusFilter === 'full' && !isEventFull(ev, registrations)) return false;
      if (statusFilter === 'past' && !past) return false;

      return true;
    });

    return matching.sort((a, b) => {
      if (sortBy === 'popularity') {
        return getRegisteredCount(b, registrations) - getRegisteredCount(a, registrations);
      }
      if (sortBy === 'newest') {
        return new Date(b.createdAt) - new Date(a.createdAt);
      }
      // Upcoming soonest first, past events at bottom
      const aPast = isEventPast(a);
      const bPast = isEventPast(b);
      if (aPast !== bPast) return aPast ? 1 : -1;
      return a.date.localeCompare(b.date);
    });
  }, [events, registrations, searchTerm, categoryFilter, dateFilter, statusFilter, sortBy]);

  return (
    <DashboardLayout
      title="Explore Campus Events"
      subtitle="Search, filter, and register for events happening across MIT College"
    >
      <div className="filter-bar">
        <div style={{ position: 'relative' }}>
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
            placeholder="Search by event name, venue, or host..."
            value={searchTerm}
            onChange={(e) => handleSearchChange(e.target.value)}
            aria-label="Search events"
          />
        </div>

        <select
          className="form-control"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          aria-label="Filter by category"
        >
          <option value="All">All Categories</option>
          {EVENT_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <select
          className="form-control"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          aria-label="Filter by date"
        >
          <option value="all">All Dates</option>
          <option value="upcoming">All Upcoming</option>
          <option value="today">Today</option>
          <option value="week">Next 7 Days</option>
          <option value="month">Next 30 Days</option>
          <option value="past">Past Events</option>
        </select>

        <select
          className="form-control"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter by status"
        >
          <option value="all">All Statuses</option>
          <option value="open">Open for Registration</option>
          <option value="filling">Filling Fast</option>
          <option value="full">Fully Booked</option>
          <option value="past">Past Events</option>
        </select>

        <select
          className="form-control"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          aria-label="Sort events"
        >
          <option value="upcoming">Sort: Upcoming Date</option>
          <option value="popularity">Sort: Popularity</option>
          <option value="newest">Sort: Recently Added</option>
        </select>
      </div>

      <div className="section-header" style={{ marginBottom: 18 }}>
        <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
          Showing <strong>{filteredEvents.length}</strong> campus{' '}
          {filteredEvents.length === 1 ? 'event' : 'events'}
          {categoryFilter !== 'All' ? ` in ${categoryFilter}` : ''}
        </p>

        {(searchTerm ||
          categoryFilter !== 'All' ||
          dateFilter !== 'all' ||
          statusFilter !== 'all') && (
          <button type="button" className="btn btn-secondary btn-sm" onClick={resetFilters}>
            <RotateCcw size={14} />
            Reset Filters
          </button>
        )}
      </div>

      {filteredEvents.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">
            <CalendarX2 size={24} />
          </div>
          <h3>No matching events found</h3>
          <p>
            Try adjusting your search keywords, category, date range, or status filters to discover
            other MIT College events.
          </p>
          <button type="button" className="btn btn-primary btn-sm" onClick={resetFilters}>
            Show All Events
          </button>
        </div>
      ) : (
        <div className="events-grid">
          {filteredEvents.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
