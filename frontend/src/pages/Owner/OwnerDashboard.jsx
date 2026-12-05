import React, { useState, useEffect } from 'react';
import { NavLink, useOutletContext } from 'react-router-dom';
import { ownerApi } from '../../api';
import {
  Car,
  CalendarCheck,
  CheckCircle,
  Clock,
  DollarSign,
  Plus,
  ArrowRight,
  ShieldCheck,
  AlertCircle,
  Users,
  MapPin,
  Calendar,
  CreditCard,
  Building2,
  TrendingUp,
} from 'lucide-react';
import { ConfirmDialog } from '../../components/owner/ConfirmDialog';

export const OwnerDashboard = () => {
  const { garage, refreshLayout } = useOutletContext() || {};
  const isSuspended = garage?.status === 'SUSPENDED';
  const [stats, setStats] = useState(null);
  const [revenue, setRevenue] = useState(null);
  const [recentBookings, setRecentBookings] = useState([]);
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  // Dialog state
  const [confirmAction, setConfirmAction] = useState(null); // { type: 'approve' | 'reject', bookingId, carName }
  const [actionLoading, setActionLoading] = useState(false);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const [statsRes, revRes, bookingsRes, carsRes] = await Promise.all([
        ownerApi.getDashboardStats(),
        ownerApi.getRevenue(),
        ownerApi.getBookings(),
        ownerApi.getCars(),
      ]);

      const statsData = statsRes?.data !== undefined ? statsRes.data : statsRes;
      if (statsData) setStats(statsData);

      const revData = revRes?.data !== undefined ? revRes.data : revRes;
      if (revData) setRevenue(revData);

      const bookingsData = Array.isArray(bookingsRes) ? bookingsRes : (Array.isArray(bookingsRes?.data) ? bookingsRes.data : []);
      setRecentBookings(bookingsData.slice(0, 5));

      const carsData = Array.isArray(carsRes) ? carsRes : (Array.isArray(carsRes?.data) ? carsRes.data : []);
      setCars(carsData.slice(0, 6));
    } catch (err) {
      console.error('Failed to load owner dashboard:', err);
      setError(err.message || 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const handleApprove = async (bookingId) => {
    setActionLoading(true);
    try {
      const res = await ownerApi.approveBooking(bookingId);
      if (res.success) {
        setMessage('Booking request approved and vehicle reserved successfully!');
        setConfirmAction(null);
        loadDashboardData();
        if (refreshLayout) refreshLayout();
      }
    } catch (err) {
      setError(err.message || 'Failed to approve booking. Check for date conflicts.');
      setConfirmAction(null);
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async (bookingId) => {
    setActionLoading(true);
    try {
      const res = await ownerApi.rejectBooking(bookingId);
      if (res.success) {
        setMessage('Booking request rejected.');
        setConfirmAction(null);
        loadDashboardData();
        if (refreshLayout) refreshLayout();
      }
    } catch (err) {
      setError(err.message || 'Failed to reject booking');
      setConfirmAction(null);
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    const grossGmv = Number(
    (revenue?.totalRevenue && Number(revenue.totalRevenue) > 0 ? revenue.totalRevenue : null) ??
    (revenue?.grossRevenue && Number(revenue.grossRevenue) > 0 ? revenue.grossRevenue : null) ??
    stats?.totalRevenue ??
    stats?.grossRevenue ??
    0
  );
  const platformFee = Number(
    (revenue?.platformFee && Number(revenue.platformFee) > 0 ? revenue.platformFee : null) ??
    (stats?.platformFee && Number(stats.platformFee) > 0 ? stats.platformFee : null) ??
    (grossGmv * 0.15)
  );
  const netEarnings = Number(
    (revenue?.netEarnings && Number(revenue.netEarnings) > 0 ? revenue.netEarnings : null) ??
    (stats?.netEarnings && Number(stats.netEarnings) > 0 ? stats.netEarnings : null) ??
    (grossGmv - platformFee)
  );

  return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-purple-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const grossGmv = Number(
    (revenue?.totalRevenue && Number(revenue.totalRevenue) > 0 ? revenue.totalRevenue : null) ??
    (revenue?.grossRevenue && Number(revenue.grossRevenue) > 0 ? revenue.grossRevenue : null) ??
    stats?.totalRevenue ??
    stats?.grossRevenue ??
    0
  );
  const platformFee = Number(
    (revenue?.platformFee && Number(revenue.platformFee) > 0 ? revenue.platformFee : null) ??
    (stats?.platformFee && Number(stats.platformFee) > 0 ? stats.platformFee : null) ??
    (grossGmv * 0.15)
  );
  const netEarnings = Number(
    (revenue?.netEarnings && Number(revenue.netEarnings) > 0 ? revenue.netEarnings : null) ??
    (stats?.netEarnings && Number(stats.netEarnings) > 0 ? stats.netEarnings : null) ??
    (grossGmv - platformFee)
  );

  return (
    <div className="space-y-6">
      {/* Toast Messages */}
      {message && (
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center justify-between animate-in fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 flex-shrink-0" />
            <span>{message}</span>
          </div>
          <button onClick={() => setMessage('')} className="text-slate-400 hover:text-white">✕</button>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center justify-between animate-in fade-in">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
          <button onClick={() => setError('')} className="text-slate-400 hover:text-white">✕</button>
        </div>
      )}

      {/* Welcome Banner */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 bg-gradient-to-r from-slate-900 via-purple-950/20 to-slate-900 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative overflow-hidden">
        <div className="absolute -right-10 -bottom-10 w-48 h-48 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="space-y-1.5 z-10">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-purple-500/20 text-purple-300 border border-purple-500/30 uppercase tracking-wider">
              Shop Management
            </span>
            {garage?.status === 'APPROVED' ? (
              <span className="text-xs text-emerald-400 font-semibold flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" /> Verified Shop
              </span>
            ) : garage?.status === 'SUSPENDED' ? (
              <span className="text-xs text-rose-400 font-semibold flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" /> Garage Suspended
              </span>
            ) : garage?.status === 'REJECTED' ? (
              <span className="text-xs text-rose-400 font-semibold flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" /> Verification Rejected
              </span>
            ) : (
              <span className="text-xs text-amber-400 font-semibold flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" /> Verification Pending
              </span>
            )}
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
            {garage?.name || 'My Garage Fleet Hub'}
          </h1>
          <p className="text-xs text-slate-400 max-w-xl">
            Monitor real-time reservations, approve customer vehicle bookings, review fleet availability, and track your 85% net earnings payout.
          </p>
        </div>

        <div className="flex items-center gap-3 z-10 self-stretch sm:self-auto">
          {!isSuspended && (
            <NavLink
              to="/owner/cars"
              className="flex-1 sm:flex-initial px-4 py-2.5 rounded-xl text-xs font-bold bg-purple-600 hover:bg-purple-500 text-white flex items-center justify-center gap-2 shadow-lg shadow-purple-600/30 transition-all"
            >
              <Plus className="w-4 h-4" /> Add Vehicle
            </NavLink>
          )}
          <NavLink
            to="/owner/garage"
            className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 transition-colors flex items-center gap-1.5"
          >
            <Building2 className="w-4 h-4" /> Garage Profile
          </NavLink>
        </div>
      </div>

      {/* KPI Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Fleet */}
        <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Total Fleet</span>
            <Car className="w-4 h-4 text-purple-400" />
          </div>
          <p className="text-2xl font-extrabold text-white font-mono">{stats?.totalCars || 0}</p>
          <p className="text-[11px] text-slate-500">{stats?.availableCars || 0} active & available</p>
        </div>

        {/* Pending Requests */}
        <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Pending Bookings</span>
            <Clock className="w-4 h-4 text-amber-400" />
          </div>
          <p className="text-2xl font-extrabold text-amber-400 font-mono">{stats?.pendingBookings || 0}</p>
          <p className="text-[11px] text-slate-500">Requires owner review</p>
        </div>

        {/* Active / Approved Rentals */}
        <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Active Rentals</span>
            <CheckCircle className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-2xl font-extrabold text-emerald-400 font-mono">{stats?.activeBookings || 0}</p>
          <p className="text-[11px] text-slate-500">Confirmed on road</p>
        </div>

        {/* Total Net Settlement */}
        <div className="glass-panel p-5 rounded-2xl border border-emerald-500/30 space-y-1 bg-gradient-to-b from-slate-900 to-emerald-950/20">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span className="text-emerald-300 font-semibold flex items-center gap-1">
              <DollarSign className="w-3.5 h-3.5 text-emerald-400" /> Net Earnings
            </span>
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/40">
              85% Payout
            </span>
          </div>
          <p className="text-2xl font-extrabold text-emerald-400 font-mono">
            ₹{netEarnings.toFixed(2)}
          </p>
          <p className="text-[11px] text-slate-400">After 15% platform fee</p>
        </div>
      </div>

      {/* Partner Settlement Banner */}
      <div className="p-5 rounded-2xl glass-panel border border-slate-800 bg-slate-950/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center flex-shrink-0">
            <DollarSign className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-white">DriveElite Direct Partner Settlement (85%)</h4>
            <p className="text-xs text-slate-400">
              Gross GMV: <strong className="text-white">₹{grossGmv.toFixed(2)}</strong> • Platform Fee (15%): <strong className="text-rose-400">₹-{platformFee.toFixed(2)}</strong>
            </p>
          </div>
        </div>
        <NavLink
          to="/owner/revenue"
          className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-slate-900 hover:bg-slate-800 text-purple-300 hover:text-purple-200 border border-slate-700 flex items-center gap-1.5 self-start sm:self-auto transition-colors"
        >
          <span>View Revenue Ledger</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </NavLink>
      </div>

      {/* Main Grid: Recent Bookings & Fleet Status */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Recent Booking Requests */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CalendarCheck className="w-5 h-5 text-purple-400" />
              <h3 className="text-base font-bold text-white">Recent Booking Requests</h3>
            </div>
            <NavLink
              to="/owner/bookings"
              className="text-xs font-semibold text-purple-400 hover:text-purple-300 flex items-center gap-1"
            >
              <span>View All ({stats?.totalBookings || 0})</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </NavLink>
          </div>

          {recentBookings.length > 0 ? (
            <div className="space-y-3">
              {recentBookings.map((b) => (
                <div
                  key={b.id}
                  className="glass-panel p-4 rounded-2xl border border-slate-800 bg-slate-900/60 hover:border-slate-700 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3.5">
                    <img
                      src={b.carImageUrl || b.imageUrl || 'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800&auto=format&fit=crop&q=80'}
                      alt={b.carName}
                      className="w-14 h-11 rounded-xl object-cover border border-slate-700/80 bg-slate-950 flex-shrink-0"
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-bold text-white">{b.carName}</h4>
                        <span className="text-[10px] font-mono text-slate-500">#{b.id}</span>
                      </div>
                      <p className="text-xs text-slate-300 flex items-center gap-1 mt-0.5">
                        <Users className="w-3 h-3 text-purple-400" />
                        <span>{b.userName || b.customerName || 'Customer'}</span>
                        <span className="text-slate-500">•</span>
                        <span className="text-slate-400 font-mono">{b.fromDate || b.startDate} → {b.toDate || b.endDate} ({b.days || b.totalDays || 1}d)</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-3 border-t sm:border-t-0 pt-2 sm:pt-0 border-slate-800">
                    <div className="text-left sm:text-right">
                      <span className="text-xs font-bold text-emerald-400 font-mono block">
                        +₹{(Number(b.totalPrice || 0) * 0.85).toFixed(2)}
                      </span>
                      <span className={`text-[10px] font-bold uppercase px-2 py-0.2 rounded-full border ${
                        b.status === 'APPROVED'
                          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                          : b.status === 'PENDING'
                          ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                          : 'bg-slate-800 text-slate-400 border-slate-700'
                      }`}>
                        {b.status}
                      </span>
                    </div>

                    {b.status === 'PENDING' && (
                      <div className="flex items-center gap-1.5">
                        <button
                          disabled={isSuspended}
                          title={isSuspended ? 'Suspended garages cannot approve bookings' : 'Approve booking'}
                          onClick={() => setConfirmAction({ type: 'approve', bookingId: b.id, carName: b.carName })}
                          className="px-2.5 py-1 text-xs font-bold rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 disabled:cursor-not-allowed text-white shadow-sm"
                        >
                          Accept
                        </button>
                        <button
                          onClick={() => setConfirmAction({ type: 'reject', bookingId: b.id, carName: b.carName })}
                          className="px-2 py-1 text-xs font-bold rounded-lg bg-rose-600/80 hover:bg-rose-600 text-white"
                        >
                          Reject
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-8 rounded-2xl glass-panel border border-slate-800 text-center space-y-2">
              <CalendarCheck className="w-8 h-8 text-slate-600 mx-auto" />
              <p className="text-xs text-slate-400">No booking requests found yet.</p>
            </div>
          )}
        </div>

        {/* Right Col: Fleet Snapshot */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Car className="w-5 h-5 text-purple-400" />
              <h3 className="text-base font-bold text-white">Fleet Snapshot</h3>
            </div>
            <NavLink
              to="/owner/cars"
              className="text-xs font-semibold text-purple-400 hover:text-purple-300 flex items-center gap-1"
            >
              <span>Manage</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </NavLink>
          </div>

          <div className="space-y-2.5">
            {cars.slice(0, 4).map((car) => (
              <div
                key={car.id}
                className="p-3 rounded-2xl glass-panel border border-slate-800 bg-slate-900/60 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={car.imageUrl || 'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800&auto=format&fit=crop&q=80'}
                    alt={car.name}
                    className="w-12 h-9 rounded-lg object-cover border border-slate-700/80 bg-slate-950 flex-shrink-0"
                  />
                  <div>
                    <h4 className="text-xs font-bold text-white truncate max-w-[130px]">{car.name}</h4>
                    <p className="text-[11px] text-slate-400 font-mono">₹{car.pricePerDay} / day</p>
                  </div>
                </div>

                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                  !car.isUnderMaintenance && car.available
                    ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                    : !car.isUnderMaintenance && car.isCurrentlyBooked
                    ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                    : 'bg-slate-800 text-slate-400 border border-slate-700'
                }`}>
                  {!car.isUnderMaintenance && car.available ? 'AVAILABLE' : !car.isUnderMaintenance && car.isCurrentlyBooked ? 'BOOKED' : 'INACTIVE'}
                </span>
              </div>
            ))}

            <NavLink
              to="/owner/cars"
              className="w-full py-2.5 rounded-xl border border-dashed border-slate-700 text-slate-400 hover:text-white hover:border-purple-500/50 hover:bg-purple-950/10 text-xs font-semibold flex items-center justify-center gap-1.5 transition-all block text-center"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Vehicle to Garage Fleet</span>
            </NavLink>
          </div>
        </div>
      </div>

      {/* Confirmation Dialog */}
      <ConfirmDialog
        isOpen={!!confirmAction}
        title={confirmAction?.type === 'approve' ? 'Approve Booking Request?' : 'Reject Booking Request?'}
        message={
          confirmAction?.type === 'approve'
            ? `Are you sure you want to approve the reservation for ${confirmAction?.carName}? The vehicle will be locked for the requested dates.`
            : `Are you sure you want to reject this booking request for ${confirmAction?.carName}? The customer will be notified.`
        }
        confirmText={confirmAction?.type === 'approve' ? 'Approve & Reserve' : 'Reject Request'}
        confirmVariant={confirmAction?.type === 'approve' ? 'success' : 'danger'}
        loading={actionLoading}
        onConfirm={() => {
          if (confirmAction?.type === 'approve') handleApprove(confirmAction.bookingId);
          if (confirmAction?.type === 'reject') handleReject(confirmAction.bookingId);
        }}
        onCancel={() => setConfirmAction(null)}
      />
    </div>
  );
};

export default OwnerDashboard;
