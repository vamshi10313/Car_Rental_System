import React, { useState, useEffect, useMemo } from 'react';
import {
  Calendar as CalendarIcon, ChevronLeft, ChevronRight, Car, User,
  Clock, CheckCircle2, AlertTriangle, Filter, Eye, DollarSign,
  Phone, Mail, X
} from 'lucide-react';
import { ownerApi } from '../../api';

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

export function OwnerCalendar() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [events, setEvents] = useState([]);
  const [cars, setCars] = useState([]);
  const [selectedCarId, setSelectedCarId] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Selected Booking Modal
  const [selectedEvent, setSelectedEvent] = useState(null);

  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth(); // 0-indexed (0 = Jan)

  const fetchCalendarData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [eventsRes, carsRes] = await Promise.all([
        ownerApi.getCalendar({ month: currentMonth + 1, year: currentYear }),
        ownerApi.getCars()
      ]);
      const evList = Array.isArray(eventsRes) ? eventsRes : (Array.isArray(eventsRes?.data) ? eventsRes.data : []);
      const carList = Array.isArray(carsRes) ? carsRes : (Array.isArray(carsRes?.data) ? carsRes.data : []);
      const normalizedEvents = evList.flatMap((item) => {
        if (Array.isArray(item?.bookings)) {
          const carTitle = `${item.brandName || ''} ${item.carName || ''}`.trim() || 'Vehicle';
          return item.bookings.map((slot) => ({
            ...slot,
            carId: item.carId,
            carTitle,
            carName: item.carName || carTitle,
            startDate: slot.fromDate || slot.startDate,
            endDate: slot.toDate || slot.endDate,
            totalAmount: Number(slot.totalPrice ?? slot.totalAmount ?? 0),
          }));
        }
        return [{
          ...item,
          startDate: item.fromDate || item.startDate,
          endDate: item.toDate || item.endDate,
          totalAmount: Number(item.totalPrice ?? item.totalAmount ?? 0),
        }];
      });
      setEvents(normalizedEvents);
      setCars(carList);
    } catch (err) {
      console.error('Failed to load calendar data:', err);
      setError(err.message || 'Failed to load fleet schedule.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCalendarData();
  }, [currentMonth, currentYear]);

  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentYear, currentMonth - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentYear, currentMonth + 1, 1));
  };

  const handleToday = () => {
    setCurrentDate(new Date());
  };

  const formatLocalDate = (date) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  };

  // Generate calendar grid days
  const calendarDays = useMemo(() => {
    const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay(); // 0 = Sunday
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    const daysInPrevMonth = new Date(currentYear, currentMonth, 0).getDate();

    const days = [];

    // Previous month padding days
    for (let i = firstDayOfMonth - 1; i >= 0; i--) {
      const d = new Date(currentYear, currentMonth - 1, daysInPrevMonth - i);
      days.push({
        day: d.getDate(),
        isCurrentMonth: false,
        dateString: formatLocalDate(d)
      });
    }

    // Current month days
    for (let i = 1; i <= daysInMonth; i++) {
      const d = new Date(currentYear, currentMonth, i);
      days.push({
        day: i,
        isCurrentMonth: true,
        dateString: formatLocalDate(d)
      });
    }

    // Next month padding days to fill 35 or 42 grid cells
    const remaining = (7 - (days.length % 7)) % 7;
    for (let i = 1; i <= remaining; i++) {
      const d = new Date(currentYear, currentMonth + 1, i);
      days.push({
        day: i,
        isCurrentMonth: false,
        dateString: formatLocalDate(d)
      });
    }

    return days;
  }, [currentYear, currentMonth]);

  // Filter events by selected car
  const filteredEvents = useMemo(() => {
    if (selectedCarId === 'ALL') return events;
    return events.filter(e => String(e.carId) === String(selectedCarId));
  }, [events, selectedCarId]);

  // Map events to date strings
  const eventsByDate = useMemo(() => {
    const parseLocalDate = (str) => {
      if (!str || typeof str !== 'string') return null;
      const parts = str.split('T')[0].split('-').map(Number);
      if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
      return new Date(parts[0], parts[1] - 1, parts[2]);
    };

    const map = {};
    filteredEvents.forEach(evt => {
      const start = parseLocalDate(evt.startDate);
      const end = parseLocalDate(evt.endDate);
      if (!start || !end) return;

      const curr = new Date(start);
      while (curr <= end) {
        const dStr = formatLocalDate(curr);
        if (!map[dStr]) map[dStr] = [];
        map[dStr].push(evt);
        curr.setDate(curr.getDate() + 1);
      }
    });
    return map;
  }, [filteredEvents]);

  const getEventBadgeStyle = (status) => {
    const s = (status || '').toUpperCase();
    if (s === 'APPROVED' || s === 'CONFIRMED') {
      return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30 hover:bg-emerald-500/30';
    }
    if (s === 'PENDING') {
      return 'bg-amber-500/20 text-amber-300 border-amber-500/30 hover:bg-amber-500/30';
    }
    if (s === 'COMPLETED') {
      return 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30 hover:bg-indigo-500/30';
    }
    return 'bg-slate-700/50 text-slate-300 border-slate-600 hover:bg-slate-700';
  };

  const todayStr = formatLocalDate(new Date());

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-slate-900 via-indigo-950/50 to-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-indigo-500/10 border border-indigo-500/20 rounded-xl text-indigo-400">
            <CalendarIcon className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white tracking-tight">Fleet Availability Calendar</h1>
            <p className="text-sm text-slate-400 mt-0.5">
              Visualize reservations, avoid schedule overlaps, and track vehicle turnover
            </p>
          </div>
        </div>

        {/* Filter and Date Controls */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Car Filter */}
          <select
            value={selectedCarId}
            onChange={(e) => setSelectedCarId(e.target.value)}
            className="px-3.5 py-2 bg-slate-800/90 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500"
          >
            <option value="ALL">All Vehicles ({cars.length})</option>
            {cars.map(c => (
              <option key={c.id} value={c.id}>
                {c.brand || c.brandName || ''} {c.model || c.name || ''} ({c.licensePlate || c.registrationNumber || 'No plate'})
              </option>
            ))}
          </select>

          {/* Month Navigation */}
          <div className="flex items-center gap-1 bg-slate-800/80 border border-slate-700 rounded-xl p-1">
            <button
              onClick={handlePrevMonth}
              className="p-1.5 text-slate-300 hover:text-white hover:bg-slate-700 rounded-lg transition"
              title="Previous Month"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-3 text-xs font-bold text-white whitespace-nowrap">
              {MONTH_NAMES[currentMonth]} {currentYear}
            </span>
            <button
              onClick={handleNextMonth}
              className="p-1.5 text-slate-300 hover:text-white hover:bg-slate-700 rounded-lg transition"
              title="Next Month"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <button
            onClick={handleToday}
            className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-300 rounded-xl border border-slate-700 transition"
          >
            Today
          </button>
        </div>
      </div>

      {/* Status Legend */}
      <div className="flex flex-wrap items-center gap-4 px-4 py-3 bg-slate-900/60 border border-slate-800 rounded-xl text-xs backdrop-blur-sm">
        <span className="text-slate-400 font-semibold">Legend:</span>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-emerald-500/80" />
          <span className="text-slate-300">Approved / Active</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-amber-500/80" />
          <span className="text-slate-300">Pending Request</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-indigo-500/80" />
          <span className="text-slate-300">Completed</span>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={fetchCalendarData}
            className="px-3 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 font-semibold transition-colors"
          >
            Retry
          </button>
        </div>
      )}

      {/* Calendar Grid */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl shadow-xl backdrop-blur-md overflow-x-auto">
        <div className="min-w-[680px]">
        {/* Days of week header */}
        <div className="grid grid-cols-7 border-b border-slate-800 bg-slate-950/60 text-center py-3 text-xs font-bold text-slate-400 uppercase tracking-wider">
          <span>Sun</span>
          <span>Mon</span>
          <span>Tue</span>
          <span>Wed</span>
          <span>Thu</span>
          <span>Fri</span>
          <span>Sat</span>
        </div>

        {/* Days Grid */}
        <div className="grid grid-cols-7 divide-x divide-y divide-slate-800/60">
          {calendarDays.map((cd, index) => {
            const dayEvents = eventsByDate[cd.dateString] || [];
            const isToday = cd.dateString === todayStr;

            return (
              <div
                key={index}
                className={`min-h-[110px] p-2 flex flex-col justify-between transition-colors ${
                  !cd.isCurrentMonth
                    ? 'bg-slate-950/40 text-slate-600'
                    : isToday
                    ? 'bg-indigo-950/20 text-white'
                    : 'bg-slate-900/40 text-slate-300 hover:bg-slate-800/30'
                }`}
              >
                {/* Date header */}
                <div className="flex items-center justify-between mb-1.5">
                  <span className={`text-xs font-bold px-1.5 py-0.5 rounded-md ${
                    isToday ? 'bg-indigo-600 text-white shadow' : ''
                  }`}>
                    {cd.day}
                  </span>
                  {dayEvents.length > 0 && cd.isCurrentMonth && (
                    <span className="text-[10px] font-mono text-slate-500">
                      {dayEvents.length} {dayEvents.length === 1 ? 'trip' : 'trips'}
                    </span>
                  )}
                </div>

                {/* Event Pills */}
                <div className="space-y-1 overflow-y-auto max-h-[80px] scrollbar-none">
                  {cd.isCurrentMonth && dayEvents.map((evt, eIdx) => (
                    <button
                      key={`${evt.bookingId}-${eIdx}`}
                      onClick={() => setSelectedEvent(evt)}
                      className={`w-full text-left px-2 py-1 rounded-md text-[10px] font-medium border truncate transition flex items-center gap-1 shadow-sm ${getEventBadgeStyle(evt.status)}`}
                      title={`${evt.carTitle || evt.carName} - ${evt.customerName || evt.userName} (${evt.status})`}
                    >
                      <span className="font-bold truncate">{evt.carTitle || evt.carName}</span>
                      <span className="text-[9px] opacity-75 truncate">({evt.customerName || evt.userName})</span>
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
        </div>
      </div>

      {/* Event Details Modal */}
      {selectedEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="relative w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-6 text-white space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <CalendarIcon className="w-5 h-5 text-indigo-400" />
                <h3 className="text-base font-bold text-white">Booking #{selectedEvent.bookingId} Details</h3>
              </div>
              <button
                onClick={() => setSelectedEvent(null)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="bg-slate-800/50 p-3 rounded-xl space-y-2">
                <div className="flex items-center gap-2">
                  <Car className="w-4 h-4 text-indigo-400" />
                  <span className="font-bold text-white text-sm">{selectedEvent.carTitle}</span>
                </div>
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-slate-400" />
                  <span className="text-slate-200">Customer: <strong>{selectedEvent.customerName}</strong></span>
                </div>
                {selectedEvent.customerPhone && (
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-slate-400" />
                    <a href={`tel:${selectedEvent.customerPhone}`} className="text-indigo-400 hover:underline">
                      {selectedEvent.customerPhone}
                    </a>
                  </div>
                )}
                {selectedEvent.customerEmail && (
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-slate-400" />
                    <a href={`mailto:${selectedEvent.customerEmail}`} className="text-indigo-400 hover:underline">
                      {selectedEvent.customerEmail}
                    </a>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2 text-slate-300">
                <div className="bg-slate-800/40 p-2.5 rounded-lg">
                  <span className="text-[10px] text-slate-500 font-semibold block uppercase">Start Date</span>
                  <span className="font-bold text-white">{selectedEvent.startDate}</span>
                </div>
                <div className="bg-slate-800/40 p-2.5 rounded-lg">
                  <span className="text-[10px] text-slate-500 font-semibold block uppercase">End Date</span>
                  <span className="font-bold text-white">{selectedEvent.endDate}</span>
                </div>
              </div>

              <div className="flex items-center justify-between p-3 bg-slate-800/40 rounded-xl">
                <div>
                  <span className="text-[10px] text-slate-500 font-semibold block uppercase">Status</span>
                  <span className="font-semibold text-white">{selectedEvent.status}</span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-slate-500 font-semibold block uppercase">Total Amount</span>
                  <span className="text-sm font-bold text-emerald-400">₹{selectedEvent.totalAmount || 0}</span>
                </div>
              </div>
            </div>

            <div className="pt-2">
              <button
                onClick={() => setSelectedEvent(null)}
                className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-semibold transition"
              >
                Close Window
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default OwnerCalendar;
