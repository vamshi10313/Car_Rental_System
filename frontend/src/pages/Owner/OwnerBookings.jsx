import React, { useState, useEffect, useMemo } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  CalendarCheck, Clock, CheckCircle2, XCircle, AlertTriangle,
  Search, Filter, Phone, Mail, MapPin, Calendar, DollarSign,
  ChevronDown, ChevronUp, User, Car, Shield, RefreshCw, FileText,
  Check, X, ExternalLink, Sparkles
} from 'lucide-react';
import { ownerApi } from '../../api';
import ConfirmDialog from '../../components/owner/ConfirmDialog';

const STATUS_TABS = [
  { key: 'ALL', label: 'All Reservations' },
  { key: 'PENDING', label: 'Pending Approval', color: 'amber' },
  { key: 'APPROVED', label: 'Active & Approved', color: 'emerald' },
  { key: 'COMPLETED', label: 'Completed', color: 'indigo' },
  { key: 'CANCELLED_REJECTED', label: 'Cancelled / Rejected', color: 'rose' }
];

export function OwnerBookings() {
  const { garage, refreshLayout } = useOutletContext() || {};
  const isSuspended = garage?.status === 'SUSPENDED';
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState(null);

  // Filter & Search State
  const [selectedTab, setSelectedTab] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Expanded Cards State (map of bookingId -> boolean)
  const [expandedCards, setExpandedCards] = useState({});

  // Confirm Action Dialog
  const [confirmModal, setConfirmModal] = useState({
    isOpen: false,
    action: null, // 'APPROVE', 'REJECT', 'COMPLETE'
    bookingId: null,
    bookingDetails: '',
    loading: false
  });

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const fetchBookings = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await ownerApi.getBookings();
      const list = Array.isArray(res) ? res : (Array.isArray(res?.data) ? res.data : []);
      setBookings(list);
    } catch (err) {
      console.error('Failed to load reservations:', err);
      setError(err.message || 'Failed to load booking reservations.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const toggleExpand = (id) => {
    setExpandedCards(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const expandAll = () => {
    const allExpanded = {};
    bookings.forEach(b => { allExpanded[b.id] = true; });
    setExpandedCards(allExpanded);
  };

  const collapseAll = () => {
    setExpandedCards({});
  };

  // Normalize flat BookingResponse DTO (and legacy nested fallback) fields
  const getBookingFields = (b) => {
    const customerName = b.userName || b.user?.fullName || b.user?.name || b.customerName || 'Customer';
    const customerEmail = b.userEmail || b.user?.email || b.customerEmail || 'No email provided';
    const customerPhone = b.userPhone || b.user?.phone || b.customerPhone || 'No phone provided';
    const customerId = b.userId || b.user?.id || 'N/A';
    const carName = (b.brandName || b.carName)
      ? `${b.brandName ? `${b.brandName} ` : ''}${b.carName || ''}`.trim()
      : `${b.car?.brand || 'Vehicle'} ${b.car?.model || ''}`.trim();
    const carPlate = b.registrationNumber || b.car?.licensePlate || b.car?.registrationNumber || '';
    const carImageUrl = b.carImageUrl || b.car?.imageUrl || '';
    const garageAddress = b.garageAddress || b.car?.garage?.address || 'Garage Primary Address';
    const startDate = b.fromDate || b.startDate || '';
    const endDate = b.toDate || b.endDate || '';
    const totalAmount = Number(b.totalPrice ?? b.totalAmount ?? 0);

    return {
      customerName,
      customerEmail,
      customerPhone,
      customerId,
      carName,
      carPlate,
      carImageUrl,
      garageAddress,
      startDate,
      endDate,
      totalAmount,
      ownerPayout: (totalAmount * 0.85).toFixed(2),
      platformFee: (totalAmount * 0.15).toFixed(2),
    };
  };

  // Filtered bookings
  const filteredBookings = useMemo(() => {
    return bookings.filter(b => {
      // Tab filter
      let matchesTab = true;
      const status = (b.status || '').toUpperCase();
      if (selectedTab === 'PENDING') matchesTab = status === 'PENDING';
      else if (selectedTab === 'APPROVED') matchesTab = status === 'APPROVED' || status === 'CONFIRMED';
      else if (selectedTab === 'COMPLETED') matchesTab = status === 'COMPLETED';
      else if (selectedTab === 'CANCELLED_REJECTED') matchesTab = status === 'CANCELLED' || status === 'REJECTED';

      // Search filter
      const fields = getBookingFields(b);
      const query = searchQuery.toLowerCase();
      const matchesSearch =
        fields.customerName.toLowerCase().includes(query) ||
        fields.customerEmail.toLowerCase().includes(query) ||
        fields.carName.toLowerCase().includes(query) ||
        fields.carPlate.toLowerCase().includes(query) ||
        `#${b.id}`.toLowerCase().includes(query);

      return matchesTab && matchesSearch;
    });
  }, [bookings, selectedTab, searchQuery]);

  // Counts by status for tabs
  const tabCounts = useMemo(() => {
    const counts = { ALL: bookings.length, PENDING: 0, APPROVED: 0, COMPLETED: 0, CANCELLED_REJECTED: 0 };
    bookings.forEach(b => {
      const s = (b.status || '').toUpperCase();
      if (s === 'PENDING') counts.PENDING++;
      else if (s === 'APPROVED' || s === 'CONFIRMED') counts.APPROVED++;
      else if (s === 'COMPLETED') counts.COMPLETED++;
      else if (s === 'CANCELLED' || s === 'REJECTED') counts.CANCELLED_REJECTED++;
    });
    return counts;
  }, [bookings]);

  // Action Triggers
  const handleTriggerAction = (action, booking, e) => {
    if (e) e.stopPropagation();
    const { customerName, carName } = getBookingFields(booking);

    setConfirmModal({
      isOpen: true,
      action,
      bookingId: booking.id,
      bookingDetails: `Booking #${booking.id} for ${customerName} (${carName})`,
      loading: false
    });
  };

  const handleConfirmAction = async () => {
    const { action, bookingId } = confirmModal;
    setConfirmModal(prev => ({ ...prev, loading: true }));

    try {
      if (action === 'APPROVE') {
        await ownerApi.approveBooking(bookingId);
        showToast(`Booking #${bookingId} approved successfully!`);
      } else if (action === 'REJECT') {
        await ownerApi.rejectBooking(bookingId, 'Rejected by garage owner.');
        showToast(`Booking #${bookingId} rejected.`);
      } else if (action === 'COMPLETE') {
        await ownerApi.completeBooking(bookingId);
        showToast(`Booking #${bookingId} marked as completed! Payout settled.`);
      }
      setConfirmModal({ isOpen: false, action: null, bookingId: null, bookingDetails: '', loading: false });
      fetchBookings();
      if (refreshLayout) refreshLayout();
    } catch (err) {
      console.error(`Failed to ${action} booking:`, err);
      const msg = err.message || err.response?.data?.message || `Failed to ${action.toLowerCase()} booking.`;
      showToast(msg, 'error');
      setConfirmModal(prev => ({ ...prev, loading: false }));
    }
  };

  const getStatusBadge = (status) => {
    const s = (status || '').toUpperCase();
    if (s === 'PENDING') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-300 border border-amber-500/20">
          <Clock className="w-3.5 h-3.5" />
          Pending Approval
        </span>
      );
    }
    if (s === 'APPROVED' || s === 'CONFIRMED') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
          <CheckCircle2 className="w-3.5 h-3.5" />
          Approved / Active
        </span>
      );
    }
    if (s === 'COMPLETED') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
          <Check className="w-3.5 h-3.5" />
          Completed
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-500/10 text-rose-300 border border-rose-500/20">
        <XCircle className="w-3.5 h-3.5" />
        {s === 'CANCELLED' ? 'Cancelled by User' : 'Rejected'}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Toast */}
      {toast && (
        <div className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-3.5 rounded-xl shadow-2xl backdrop-blur-md border animate-bounce ${
          toast.type === 'error'
            ? 'bg-rose-950/90 border-rose-500/30 text-rose-200'
            : 'bg-emerald-950/90 border-emerald-500/30 text-emerald-200'
        }`}>
          {toast.type === 'error' ? <AlertTriangle className="w-5 h-5 text-rose-400" /> : <CheckCircle2 className="w-5 h-5 text-emerald-400" />}
          <span className="text-sm font-medium">{toast.message}</span>
        </div>
      )}

      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-slate-900 via-indigo-950/50 to-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-indigo-500/10 border border-indigo-500/20 rounded-xl text-indigo-400">
            <CalendarCheck className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white tracking-tight">Booking Reservations</h1>
            <p className="text-sm text-slate-400 mt-0.5">
              Review customer rental requests, check contact details, and manage vehicle handovers
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchBookings}
            disabled={loading}
            className="p-2.5 bg-slate-800/80 hover:bg-slate-700 text-slate-300 rounded-xl border border-slate-700 transition"
            title="Refresh Bookings"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          
          <button
            onClick={expandAll}
            className="px-3 py-2 bg-slate-800/80 hover:bg-slate-700 text-xs font-semibold text-slate-300 rounded-xl border border-slate-700 transition"
          >
            Expand All
          </button>
          <button
            onClick={collapseAll}
            className="px-3 py-2 bg-slate-800/80 hover:bg-slate-700 text-xs font-semibold text-slate-300 rounded-xl border border-slate-700 transition"
          >
            Collapse All
          </button>
        </div>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {STATUS_TABS.map(tab => {
          const count = tabCounts[tab.key] || 0;
          const isActive = selectedTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => setSelectedTab(tab.key)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition whitespace-nowrap border ${
                isActive
                  ? 'bg-indigo-600 text-white border-indigo-500 shadow-lg shadow-indigo-600/20'
                  : 'bg-slate-900/60 text-slate-400 border-slate-800 hover:bg-slate-800/80 hover:text-white'
              }`}
            >
              <span>{tab.label}</span>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                isActive ? 'bg-white/20 text-white' : 'bg-slate-800 text-slate-300'
              }`}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Search Input */}
      <div className="relative w-full">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input
          type="text"
          placeholder="Search by customer name, email, booking #, car model, license plate..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 bg-slate-900/80 border border-slate-800 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition"
        />
      </div>

      {/* Bookings List */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="bg-slate-900/60 border border-slate-800 rounded-2xl h-24 animate-pulse" />
          ))}
        </div>
      ) : error ? (
        <div className="bg-rose-950/30 border border-rose-800/50 rounded-2xl p-8 text-center">
          <AlertTriangle className="w-10 h-10 text-rose-400 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-white mb-1">Failed to Load Reservations</h3>
          <p className="text-sm text-rose-300 max-w-md mx-auto mb-4">{error}</p>
          <button
            onClick={fetchBookings}
            className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-lg text-sm font-medium transition"
          >
            Retry
          </button>
        </div>
      ) : filteredBookings.length === 0 ? (
        <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-12 text-center">
          <CalendarCheck className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-white mb-1">
            {bookings.length === 0 ? 'No booking reservations received yet' : 'No matching bookings found'}
          </h3>
          <p className="text-sm text-slate-400 max-w-md mx-auto mb-4">
            {bookings.length === 0
              ? 'When customers book your vehicles, their reservation requests and contact details will appear here.'
              : 'Try clearing your search query or selecting a different status filter.'}
          </p>
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-medium transition"
            >
              Clear Search
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredBookings.map((b) => {
            const isExpanded = !!expandedCards[b.id];
            const {
              customerName,
              customerEmail,
              customerPhone,
              customerId,
              carName,
              carPlate,
              carImageUrl,
              garageAddress,
              startDate,
              endDate,
              totalAmount,
              ownerPayout,
              platformFee,
            } = getBookingFields(b);
            const status = (b.status || '').toUpperCase();

            return (
              <div
                key={b.id}
                className={`bg-slate-900/80 border rounded-2xl transition-all duration-300 backdrop-blur-md overflow-hidden ${
                  isExpanded ? 'border-indigo-500/50 shadow-2xl ring-1 ring-indigo-500/20' : 'border-slate-800 hover:border-slate-700 shadow-md'
                }`}
              >
                {/* Compact Row (Always visible - Click to toggle expand) */}
                <div
                  onClick={() => toggleExpand(b.id)}
                  className="p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 cursor-pointer select-none hover:bg-slate-800/30 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    {/* Car Thumbnail */}
                    <div className="w-14 h-14 rounded-xl bg-slate-950 overflow-hidden border border-slate-800 shrink-0">
                      {carImageUrl ? (
                        <img
                          src={carImageUrl}
                          alt={carName}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=200&auto=format&fit=crop&q=80';
                          }}
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-600">
                          <Car className="w-6 h-6" />
                        </div>
                      )}
                    </div>

                    {/* Basic Info */}
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-bold text-indigo-400">#{b.id}</span>
                        <h3 className="text-base font-bold text-white">{carName}</h3>
                        {carPlate && (
                          <span className="px-1.5 py-0.5 bg-slate-800 text-[10px] font-mono text-slate-300 rounded border border-slate-700">
                            {carPlate}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-3 text-xs text-slate-400 mt-1">
                        <span className="flex items-center gap-1">
                          <User className="w-3.5 h-3.5 text-slate-400" />
                          <strong className="text-slate-200">{customerName}</strong>
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          {startDate} to {endDate}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Right Side: Status, Payout, Quick Actions, Chevron */}
                  <div className="flex items-center justify-between md:justify-end gap-4 w-full md:w-auto pt-3 md:pt-0 border-t md:border-t-0 border-slate-800">
                    <div className="flex items-center gap-3">
                      {getStatusBadge(b.status)}
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                          b.paymentStatus === 'PAID'
                            ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                            : b.paymentStatus === 'REFUNDED'
                            ? 'bg-sky-500/15 text-sky-300 border-sky-500/30'
                            : 'bg-slate-800 text-slate-400 border-slate-700'
                        }`}
                      >
                        {b.paymentStatus || 'PENDING'}
                      </span>
                      <div className="text-right">
                        <p className="text-sm font-bold text-white">₹{totalAmount.toFixed(2)}</p>
                        <p className="text-[10px] text-emerald-400 font-medium">Net: ₹{ownerPayout}</p>
                      </div>
                    </div>

                    {/* Quick inline actions if PENDING */}
                    {status === 'PENDING' && (
                      <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={(e) => handleTriggerAction('APPROVE', b, e)}
                          disabled={isSuspended}
                          title={isSuspended ? 'Suspended garages cannot approve bookings' : 'Approve booking'}
                          className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-lg text-xs font-semibold shadow transition"
                        >
                          Approve
                        </button>
                        <button
                          onClick={(e) => handleTriggerAction('REJECT', b, e)}
                          className="px-3 py-1.5 bg-rose-600/20 hover:bg-rose-600/30 text-rose-300 border border-rose-500/30 rounded-lg text-xs font-semibold transition"
                        >
                          Reject
                        </button>
                      </div>
                    )}

                    {status === 'APPROVED' && (
                      <div onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={(e) => handleTriggerAction('COMPLETE', b, e)}
                          disabled={b.paymentStatus !== 'PAID'}
                          title={b.paymentStatus !== 'PAID' ? 'Customer must pay before completing rental' : 'Mark rental as completed'}
                          className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-lg text-xs font-semibold shadow transition"
                        >
                          Complete Rental
                        </button>
                      </div>
                    )}

                    <div className="p-1 rounded-lg bg-slate-800 text-slate-400 hover:text-white transition">
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </div>
                  </div>
                </div>

                {/* Expanded Detailed View (Rendered when clicked) */}
                {isExpanded && (
                  <div className="px-6 pb-6 pt-2 border-t border-slate-800/80 bg-slate-950/40 space-y-5 animate-in fade-in duration-200">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-3">
                      {/* Customer Contact Card (1-Click Call / Email) */}
                      <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl space-y-3">
                        <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider">
                          <User className="w-4 h-4 text-indigo-400" />
                          <span>Customer Details</span>
                        </div>
                        <div>
                          <p className="text-base font-bold text-white">{customerName}</p>
                          <span className="text-xs text-slate-500 font-mono">User ID: #{customerId}</span>
                        </div>
                        
                        <div className="space-y-2 pt-1 text-xs">
                          {/* 1-Click Phone Call */}
                          <a
                            href={`tel:${customerPhone}`}
                            className="flex items-center gap-2 p-2 bg-slate-800/70 hover:bg-indigo-600/20 hover:text-indigo-300 text-slate-300 rounded-lg border border-slate-700/60 transition group"
                          >
                            <Phone className="w-3.5 h-3.5 text-indigo-400 group-hover:scale-110 transition-transform" />
                            <span className="truncate">{customerPhone}</span>
                            <span className="ml-auto text-[10px] text-indigo-400 font-semibold uppercase">Call</span>
                          </a>

                          {/* 1-Click Email */}
                          <a
                            href={`mailto:${customerEmail}?subject=Reservation %23${b.id} - ${carName}`}
                            className="flex items-center gap-2 p-2 bg-slate-800/70 hover:bg-indigo-600/20 hover:text-indigo-300 text-slate-300 rounded-lg border border-slate-700/60 transition group"
                          >
                            <Mail className="w-3.5 h-3.5 text-indigo-400 group-hover:scale-110 transition-transform" />
                            <span className="truncate">{customerEmail}</span>
                            <span className="ml-auto text-[10px] text-indigo-400 font-semibold uppercase">Email</span>
                          </a>
                        </div>
                      </div>

                      {/* Pickup & Return Logistics */}
                      <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl space-y-3">
                        <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider">
                          <MapPin className="w-4 h-4 text-emerald-400" />
                          <span>Rental Logistics</span>
                        </div>

                        <div className="space-y-2 text-xs text-slate-300">
                          <div>
                            <span className="text-[11px] text-slate-500 font-semibold block">PICKUP DATE</span>
                            <span className="font-semibold text-white">{startDate}</span>
                          </div>
                          <div>
                            <span className="text-[11px] text-slate-500 font-semibold block">RETURN DATE</span>
                            <span className="font-semibold text-white">{endDate}</span>
                          </div>
                          <div>
                            <span className="text-[11px] text-slate-500 font-semibold block">PICKUP LOCATION</span>
                            <span className="text-slate-200">{b.pickupLocation || garageAddress}</span>
                          </div>
                          {b.returnLocation && (
                            <div>
                              <span className="text-[11px] text-slate-500 font-semibold block">RETURN LOCATION</span>
                              <span className="text-slate-200">{b.returnLocation}</span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Financial Breakdown */}
                      <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl space-y-3">
                        <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider">
                          <DollarSign className="w-4 h-4 text-amber-400" />
                          <span>Financial Breakdown</span>
                        </div>

                        <div className="space-y-1.5 text-xs">
                          <div className="flex justify-between text-slate-300">
                            <span>Gross Booking Total</span>
                            <span className="font-semibold text-white">₹{totalAmount.toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between text-slate-400">
                            <span>DriveElite Platform Fee (15%)</span>
                            <span className="text-rose-400">-₹{platformFee}</span>
                          </div>
                          <div className="pt-2 border-t border-slate-800 flex justify-between text-emerald-400 font-bold text-sm">
                            <span>Owner Net Payout (85%)</span>
                            <span>₹{ownerPayout}</span>
                          </div>
                        </div>
                        <div className="text-[10px] text-slate-500 bg-slate-800/40 p-2 rounded-lg">
                          Settlement is finalized upon completion of the vehicle rental.
                        </div>
                      </div>
                    </div>

                    {/* Customer Notes / Special Instructions if present */}
                    {b.notes && (
                      <div className="bg-slate-900/80 border border-slate-800 p-3.5 rounded-xl text-xs">
                        <div className="flex items-center gap-1.5 text-indigo-400 font-semibold mb-1">
                          <FileText className="w-3.5 h-3.5" />
                          <span>Customer Notes & Special Requests:</span>
                        </div>
                        <p className="text-slate-300 italic">"{b.notes}"</p>
                      </div>
                    )}

                    {/* Expanded Action Bar */}
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-800">
                      <div className="text-xs text-slate-400">
                        Reservation Created: <span className="text-slate-200">{b.createdAt ? new Date(b.createdAt).toLocaleString() : 'Recent'}</span>
                      </div>

                      <div className="flex items-center gap-2">
                        {status === 'PENDING' && (
                          <>
                            <button
                              onClick={(e) => handleTriggerAction('REJECT', b, e)}
                              className="px-4 py-2 bg-rose-600/10 hover:bg-rose-600/20 text-rose-300 border border-rose-500/20 rounded-xl text-xs font-semibold transition"
                            >
                              Reject Reservation
                            </button>
                            <button
                              onClick={(e) => handleTriggerAction('APPROVE', b, e)}
                              disabled={isSuspended}
                              title={isSuspended ? 'Suspended garages cannot approve bookings' : 'Approve Reservation'}
                              className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-xl text-xs font-semibold shadow-lg shadow-emerald-600/20 transition"
                            >
                              Approve Reservation
                            </button>
                          </>
                        )}

                        {status === 'APPROVED' && (
                          <button
                            onClick={(e) => handleTriggerAction('COMPLETE', b, e)}
                            disabled={b.paymentStatus !== 'PAID'}
                            title={b.paymentStatus !== 'PAID' ? 'Customer must pay before completing rental' : 'Mark rental as completed'}
                            className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-xl text-xs font-semibold shadow-lg shadow-indigo-600/20 transition"
                          >
                            Mark Rental Completed
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Confirmation Modal */}
      <ConfirmDialog
        isOpen={confirmModal.isOpen}
        title={
          confirmModal.action === 'APPROVE' ? 'Approve Booking Request' :
          confirmModal.action === 'REJECT' ? 'Reject Booking Request' :
          'Complete Rental & Settle'
        }
        message={
          confirmModal.action === 'APPROVE'
            ? `Are you sure you want to approve ${confirmModal.bookingDetails}? This will reserve the vehicle for the customer and prevent any conflicting reservations.`
            : confirmModal.action === 'REJECT'
            ? `Are you sure you want to reject ${confirmModal.bookingDetails}? The customer will be notified of the rejection.`
            : `Mark ${confirmModal.bookingDetails} as completed? This confirms that the vehicle has been safely returned.`
        }
        confirmText={
          confirmModal.action === 'APPROVE' ? 'Yes, Approve' :
          confirmModal.action === 'REJECT' ? 'Yes, Reject' :
          'Mark Completed'
        }
        confirmVariant={confirmModal.action === 'REJECT' ? 'danger' : 'primary'}
        isLoading={confirmModal.loading}
        onConfirm={handleConfirmAction}
        onCancel={() => setConfirmModal({ isOpen: false, action: null, bookingId: null, bookingDetails: '', loading: false })}
      />
    </div>
  );
}

export default OwnerBookings;
