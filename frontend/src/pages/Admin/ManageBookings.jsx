import React, { useState, useEffect } from 'react';
import { adminApi } from '../../api';
import {
  Calendar,
  Filter,
  CheckCircle,
  XCircle,
  Clock,
  Car,
  User,
  MapPin,
  Search,
  CheckCircle2,
} from 'lucide-react';

export const ManageBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [actionLoading, setActionLoading] = useState(null);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const res = await adminApi.getAllBookings(statusFilter || undefined);
      if (res.success && res.data) {
        setBookings(res.data);
      }
    } catch (err) {
      console.error('Failed to load bookings:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, [statusFilter]);

  const handleUpdateStatus = async (id, status) => {
    setActionLoading(id);
    try {
      const res = await adminApi.updateBookingStatus(id, status);
      if (res.success) {
        setBookings((prev) => prev.map((b) => (b.id === id ? res.data : b)));
      }
    } catch (err) {
      alert(err.message || 'Failed to update booking status');
    } finally {
      setActionLoading(null);
    }
  };

  const filteredBookings = bookings.filter(
    (b) =>
      b.userName?.toLowerCase().includes(search.toLowerCase()) ||
      b.userEmail?.toLowerCase().includes(search.toLowerCase()) ||
      b.carName?.toLowerCase().includes(search.toLowerCase()) ||
      String(b.id).includes(search)
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-1.5 text-sky-400 text-xs font-semibold tracking-wider uppercase mb-1">
          <Calendar className="w-4 h-4" />
          Booking Engine
        </div>
        <h1 className="text-3xl font-extrabold text-white">Rental Reservations</h1>
        <p className="text-sm text-slate-400 mt-1">
          Review, approve, and manage customer vehicle reservations and dispatch status.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-2xl glass-panel border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative flex-1 w-full sm:max-w-md">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by customer, vehicle, or ID..."
            className="w-full pl-10 pr-4 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Filter className="w-4 h-4 text-slate-400" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-500"
          >
            <option value="">All Statuses</option>
            <option value="PENDING">Pending Review</option>
            <option value="APPROVED">Approved</option>
            <option value="COMPLETED">Completed</option>
            <option value="CANCELLED">Cancelled</option>
            <option value="REJECTED">Rejected</option>
          </select>
        </div>
      </div>

      {/* Bookings Table */}
      {loading ? (
        <div className="py-20 flex justify-center">
          <div className="w-10 h-10 border-4 border-sky-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : (
        <div className="rounded-2xl glass-panel border border-slate-800 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="text-[11px] uppercase tracking-wider text-slate-400 bg-slate-950/80 border-b border-slate-800">
                <tr>
                  <th className="py-3.5 px-4">Booking ID</th>
                  <th className="py-3.5 px-4">Customer Details</th>
                  <th className="py-3.5 px-4">Vehicle</th>
                  <th className="py-3.5 px-4">Schedule</th>
                  <th className="py-3.5 px-4">Total</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filteredBookings.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-sky-400">#{b.id}</td>
                    <td className="py-3.5 px-4">
                      <p className="font-bold text-white text-sm">{b.userName}</p>
                      <p className="text-[11px] text-slate-400">{b.userEmail}</p>
                      <p className="text-[10px] text-slate-500">{b.userPhone || 'No phone'}</p>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <img
                          src={b.carImageUrl || 'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=100'}
                          alt={b.carName}
                          className="w-10 h-8 object-cover rounded-lg bg-slate-950 border border-slate-800"
                        />
                        <div>
                          <p className="font-semibold text-white">{b.carName}</p>
                          <p className="text-[10px] text-sky-400">{b.brandName}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="text-white font-medium whitespace-nowrap">{b.fromDate} → {b.toDate}</p>
                      <p className="text-[10px] text-slate-400">{b.days} Day(s) • Pick: {b.pickupLocation || 'Main Hub'}</p>
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-mono font-extrabold text-white text-sm">${b.totalPrice}</p>
                      <p className="text-[10px] text-slate-400">Pay: <strong className={b.paymentStatus === 'PAID' ? 'text-emerald-400' : 'text-amber-400'}>{b.paymentStatus}</strong></p>
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-semibold border ${
                          b.status === 'APPROVED'
                            ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                            : b.status === 'PENDING'
                            ? 'bg-amber-500/15 text-amber-400 border-amber-500/30'
                            : b.status === 'REJECTED'
                            ? 'bg-rose-500/15 text-rose-400 border-rose-500/30'
                            : b.status === 'COMPLETED'
                            ? 'bg-sky-500/15 text-sky-400 border-sky-500/30'
                            : 'bg-slate-800 text-slate-400 border-slate-700'
                        }`}
                      >
                        {b.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {b.status === 'PENDING' ? (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            onClick={() => handleUpdateStatus(b.id, 'APPROVED')}
                            disabled={actionLoading === b.id}
                            className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-lg text-[11px] transition-colors"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => handleUpdateStatus(b.id, 'REJECTED')}
                            disabled={actionLoading === b.id}
                            className="px-2.5 py-1 bg-rose-600 hover:bg-rose-500 text-white font-semibold rounded-lg text-[11px] transition-colors"
                          >
                            Reject
                          </button>
                        </div>
                      ) : b.status === 'APPROVED' ? (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            onClick={() => handleUpdateStatus(b.id, 'COMPLETED')}
                            disabled={actionLoading === b.id}
                            className="px-2.5 py-1 bg-sky-600 hover:bg-sky-500 text-white font-semibold rounded-lg text-[11px] transition-colors"
                          >
                            Complete
                          </button>
                          <button
                            onClick={() => handleUpdateStatus(b.id, 'CANCELLED')}
                            disabled={actionLoading === b.id}
                            className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold rounded-lg text-[11px] transition-colors"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <span className="text-[11px] text-slate-500">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
