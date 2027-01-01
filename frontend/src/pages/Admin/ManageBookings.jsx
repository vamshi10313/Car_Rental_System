import React, { useState, useEffect, useCallback } from 'react';
import { adminApi } from '../../api';
import { Pagination } from '../../components/Pagination';
import { ReasonModal } from '../../components/ReasonModal';
import {
  Calendar,
  Search,
  Filter,
  RotateCcw,
  CreditCard,
} from 'lucide-react';

export const ManageBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [pageInfo, setPageInfo] = useState({ page: 0, totalPages: 0, totalElements: 0 });
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [paymentFilter, setPaymentFilter] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [refundTarget, setRefundTarget] = useState(null);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  const fetchBookings = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await adminApi.getAllBookings({
        status: statusFilter || undefined,
        paymentStatus: paymentFilter || undefined,
        search: search.trim() || undefined,
        page,
        size: 10,
      });
      if (res.success && res.data) {
        setBookings(res.data.content || []);
        setPageInfo({
          page: res.data.page ?? 0,
          totalPages: res.data.totalPages ?? 0,
          totalElements: res.data.totalElements ?? 0,
        });
      }
    } catch (err) {
      console.error('Failed to load bookings:', err);
      setError(err.message || 'Failed to load bookings.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, paymentFilter, search, page]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchBookings();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchBookings]);

  const handleConfirmRefund = async (reason) => {
    if (!refundTarget) return;
    setError('');
    try {
      const res = await adminApi.refundPayment(refundTarget.id, reason);
      if (res.success) {
        setFeedback(`Refund processed for booking #${refundTarget.id}.`);
        fetchBookings();
      }
    } catch (err) {
      setError(err.message || 'Failed to process refund.');
    }
  };

  const getPaymentBadge = (paymentStatus) => {
    const ps = String(paymentStatus || 'PENDING').toUpperCase();
    if (ps === 'PAID') {
      return 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30';
    }
    if (ps === 'REFUNDED') {
      return 'bg-sky-500/15 text-sky-400 border-sky-500/30';
    }
    if (ps === 'FAILED') {
      return 'bg-rose-500/15 text-rose-400 border-rose-500/30';
    }
    return 'bg-amber-500/15 text-amber-400 border-amber-500/30';
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <div className="inline-flex items-center gap-1.5 text-sky-400 text-xs font-semibold tracking-wider uppercase mb-1">
          <Calendar className="w-4 h-4" />
          Read-Only Booking Oversight & Refunds
        </div>
        <h1 className="text-3xl font-extrabold text-white">Global Rental Reservations</h1>
        <p className="text-sm text-slate-400 mt-1">
          Monitor reservations across all partner garages. Garage Owners manage approvals and completions; Administrators handle dispute refunds.
        </p>
      </div>

      {error && (
        <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex flex-wrap items-center justify-between gap-2">
          <span>{error}</span>
          <button type="button" onClick={fetchBookings} className="px-3 py-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 font-semibold">
            Retry
          </button>
        </div>
      )}

      {feedback && (
        <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center justify-between">
          <span>{feedback}</span>
          <button type="button" onClick={() => setFeedback('')} className="text-emerald-400 hover:text-white">
            Dismiss
          </button>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-2xl glass-panel border border-slate-800 flex flex-col lg:flex-row items-center justify-between gap-4">
        <div className="relative flex-1 w-full lg:max-w-md">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setPage(0);
              setSearch(e.target.value);
            }}
            placeholder="Search by customer, vehicle, garage, or ID..."
            className="w-full pl-10 pr-4 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
          <Filter className="w-4 h-4 text-slate-400" />
          <select
            value={statusFilter}
            onChange={(e) => {
              setPage(0);
              setStatusFilter(e.target.value);
            }}
            className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-500"
          >
            <option value="">All Booking Statuses</option>
            <option value="PENDING">Pending Review</option>
            <option value="APPROVED">Approved</option>
            <option value="COMPLETED">Completed</option>
            <option value="CANCELLED">Cancelled</option>
            <option value="REJECTED">Rejected</option>
          </select>

          <select
            value={paymentFilter}
            onChange={(e) => {
              setPage(0);
              setPaymentFilter(e.target.value);
            }}
            className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-500"
          >
            <option value="">All Payment Statuses</option>
            <option value="PAID">Paid</option>
            <option value="PENDING">Pending Payment</option>
            <option value="REFUNDED">Refunded</option>
          </select>
        </div>
      </div>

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
                  <th className="py-3.5 px-4">Total & Split</th>
                  <th className="py-3.5 px-4">Booking / Payment</th>
                  <th className="py-3.5 px-4 text-right">Dispute Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {bookings.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="py-12 text-center text-slate-500">
                      No reservations match the selected filters.
                    </td>
                  </tr>
                ) : (
                  bookings.map((b) => (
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
                            {b.garageName && <p className="text-[10px] text-slate-400">{b.garageName}</p>}
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="text-white font-medium whitespace-nowrap">
                          {b.fromDate} &rarr; {b.toDate}
                        </p>
                        <p className="text-[10px] text-slate-400">
                          {b.days} Day(s) &middot; Pick: {b.pickupLocation || 'Main Hub'}
                        </p>
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-mono font-extrabold text-white text-sm">₹{b.totalPrice}</p>
                        <div className="text-[10px] text-slate-400 space-y-0.5">
                          <p>
                            Fee (15%):{' '}
                            <span className="text-emerald-400 font-mono font-semibold">
                              ₹{(Number(b.totalPrice || 0) * 0.15).toFixed(2)}
                            </span>
                          </p>
                          <p>
                            Payout (85%):{' '}
                            <span className="text-indigo-300 font-mono font-semibold">
                              ₹{(Number(b.totalPrice || 0) * 0.85).toFixed(2)}
                            </span>
                          </p>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 space-y-1.5">
                        <div>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${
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
                        </div>
                        <div>
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${getPaymentBadge(
                              b.paymentStatus
                            )}`}
                          >
                            <CreditCard className="w-2.5 h-2.5" />
                            {b.paymentStatus || 'PENDING'}
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        {b.paymentStatus === 'PAID' ? (
                          <button
                            type="button"
                            onClick={() => setRefundTarget(b)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-300 font-semibold text-xs transition-colors"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            Issue Refund
                          </button>
                        ) : (
                          <span className="text-[11px] text-slate-500 italic">Read-Only</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <Pagination
            page={pageInfo.page}
            totalPages={pageInfo.totalPages}
            totalElements={pageInfo.totalElements}
            onPageChange={setPage}
          />
        </div>
      )}

      <ReasonModal
        isOpen={Boolean(refundTarget)}
        title={`Refund Booking #${refundTarget?.id || ''}`}
        subtitle={
          refundTarget
            ? `Customer: ${refundTarget.userName} • Amount: ₹${refundTarget.totalPrice}`
            : ''
        }
        confirmLabel="Confirm Refund"
        confirmTone="danger"
        placeholder="Explain why this booking is being refunded (e.g. Complaint resolved, vehicle issue)..."
        onClose={() => setRefundTarget(null)}
        onConfirm={handleConfirmRefund}
      />
    </div>
  );
};
