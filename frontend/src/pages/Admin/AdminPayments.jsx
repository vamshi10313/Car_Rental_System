import React, { useState, useEffect, useCallback } from 'react';
import { adminApi } from '../../api';
import { Pagination } from '../../components/Pagination';
import { ReasonModal } from '../../components/ReasonModal';
import { CreditCard, Search, Filter, RotateCcw, DollarSign } from 'lucide-react';

export const AdminPayments = () => {
  const [payments, setPayments] = useState([]);
  const [stats, setStats] = useState(null);
  const [pageInfo, setPageInfo] = useState({ page: 0, totalPages: 0, totalElements: 0 });
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [refundTarget, setRefundTarget] = useState(null);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [paymentsRes, statsRes] = await Promise.all([
        adminApi.getPayments({
          status: statusFilter || undefined,
          search: search.trim() || undefined,
          page,
          size: 10,
        }),
        adminApi.getPaymentStats(),
      ]);
      if (paymentsRes.success && paymentsRes.data) {
        setPayments(paymentsRes.data.content || []);
        setPageInfo({
          page: paymentsRes.data.page ?? 0,
          totalPages: paymentsRes.data.totalPages ?? 0,
          totalElements: paymentsRes.data.totalElements ?? 0,
        });
      }
      if (statsRes.success && statsRes.data) {
        setStats(statsRes.data);
      }
    } catch (err) {
      setError(err.message || 'Failed to load payment ledger');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search, page]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchData();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchData]);

  const handleConfirmRefund = async (reason) => {
    if (!refundTarget) return;
    await adminApi.refundPayment(refundTarget.bookingId, reason);
    setFeedback(`Refunded booking #${refundTarget.bookingId} (${refundTarget.transactionRef || 'Completed'}).`);
    fetchData();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <div className="inline-flex items-center gap-1.5 text-emerald-400 text-xs font-semibold tracking-wider uppercase mb-1">
          <CreditCard className="w-4 h-4" />
          Payment Ledger & Reconciliation
        </div>
        <h1 className="text-3xl font-extrabold text-white">Payments, Commission & Refunds</h1>
        <p className="text-sm text-slate-400 mt-1">
          Reconciled figures directly from Payment Service: collected funds, 15% platform commission, 85% partner payouts, and admin refunds.
        </p>
      </div>

      {/* Reconciled KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl glass-card border border-emerald-500/30 space-y-1">
          <span className="text-xs text-slate-400 flex items-center gap-1.5">
            <DollarSign className="w-4 h-4 text-emerald-400" /> Paid Transactions Total
          </span>
          <p className="text-2xl font-extrabold font-mono text-white">
            ₹{Number(stats?.totalCollected ?? 0).toFixed(2)}
          </p>
          <p className="text-[11px] text-emerald-400">{stats?.paidCount ?? 0} settled payments</p>
        </div>

        <div className="p-5 rounded-2xl glass-card border border-amber-500/30 space-y-1">
          <span className="text-xs text-slate-400">Platform Commission (15%)</span>
          <p className="text-2xl font-extrabold font-mono text-amber-400">
            ₹{Number(stats?.platformCommission15 ?? 0).toFixed(2)}
          </p>
          <p className="text-[11px] text-slate-400">Net platform take-rate</p>
        </div>

        <div className="p-5 rounded-2xl glass-card border border-indigo-500/30 space-y-1">
          <span className="text-xs text-slate-400">Partner Payout Pool (85%)</span>
          <p className="text-2xl font-extrabold font-mono text-indigo-300">
            ₹{Number(stats?.partnerPayout85 ?? 0).toFixed(2)}
          </p>
          <p className="text-[11px] text-slate-400">Garage partner share</p>
        </div>

        <div className="p-5 rounded-2xl glass-card border border-sky-500/30 space-y-1">
          <span className="text-xs text-slate-400">Total Refunded</span>
          <p className="text-2xl font-extrabold font-mono text-sky-400">
            ₹{Number(stats?.totalRefunded ?? 0).toFixed(2)}
          </p>
          <p className="text-[11px] text-slate-400">{stats?.refundedCount ?? 0} refunded transactions</p>
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
          {error}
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

      {/* Search & Filter */}
      <div className="p-4 rounded-2xl glass-panel border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-96">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setPage(0);
              setSearch(e.target.value);
            }}
            placeholder="Search by transaction ref, booking #, or user ID..."
            className="w-full pl-10 pr-4 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Filter className="w-4 h-4 text-slate-400" />
          <select
            value={statusFilter}
            onChange={(e) => {
              setPage(0);
              setStatusFilter(e.target.value);
            }}
            className="w-full sm:w-auto bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
          >
            <option value="">All Payment Statuses</option>
            <option value="PAID">Paid</option>
            <option value="PENDING">Pending</option>
            <option value="REFUNDED">Refunded</option>
            <option value="FAILED">Failed</option>
          </select>
        </div>
      </div>

      {/* Payments Table */}
      <div className="rounded-3xl glass-panel border border-slate-800 overflow-hidden">
        {loading ? (
          <div className="py-16 flex justify-center">
            <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="text-[11px] uppercase tracking-wider text-slate-400 bg-slate-950/80 border-b border-slate-800">
                <tr>
                  <th className="py-3.5 px-4">Transaction / Booking</th>
                  <th className="py-3.5 px-4">Customer</th>
                  <th className="py-3.5 px-4">Amount & Split</th>
                  <th className="py-3.5 px-4">Method / Status</th>
                  <th className="py-3.5 px-4 text-right">Refund Control</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {payments.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="py-12 text-center text-slate-500">
                      No payment records match your filters.
                    </td>
                  </tr>
                ) : (
                  payments.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-800/30 transition-colors">
                      <td className="py-3.5 px-4">
                        <p className="font-mono font-bold text-white">{p.transactionRef || `PAY-${p.id}`}</p>
                        <p className="text-[11px] text-sky-400 font-mono">Booking #{p.bookingId}</p>
                      </td>
                      <td className="py-3.5 px-4 text-slate-200 font-mono">User #{p.userId}</td>
                      <td className="py-3.5 px-4">
                        <p className="font-mono font-extrabold text-white text-sm">
                          ₹{Number(p.amount || 0).toFixed(2)}
                        </p>
                        <p className="text-[10px] text-slate-400">
                          Fee ₹{(Number(p.amount || 0) * 0.15).toFixed(2)} &middot; Payout ₹
                          {(Number(p.amount || 0) * 0.85).toFixed(2)}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 space-y-1">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                            p.status === 'PAID'
                              ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                              : p.status === 'REFUNDED'
                              ? 'bg-sky-500/15 text-sky-400 border-sky-500/30'
                              : p.status === 'FAILED'
                              ? 'bg-rose-500/15 text-rose-400 border-rose-500/30'
                              : 'bg-amber-500/15 text-amber-400 border-amber-500/30'
                          }`}
                        >
                          {p.status}
                        </span>
                        <p className="text-[10px] text-slate-400">{p.paymentMethod || 'SIMULATED'}</p>
                        {p.refundReason && (
                          <p className="text-[10px] text-sky-300/80 max-w-xs">{p.refundReason}</p>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        {p.status === 'PAID' ? (
                          <button
                            type="button"
                            onClick={() => setRefundTarget(p)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-300 font-semibold text-xs transition-colors"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            Issue Refund
                          </button>
                        ) : (
                          <span className="text-[11px] text-slate-500">&mdash;</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
        <Pagination
          page={pageInfo.page}
          totalPages={pageInfo.totalPages}
          totalElements={pageInfo.totalElements}
          onPageChange={setPage}
        />
      </div>

      <ReasonModal
        isOpen={Boolean(refundTarget)}
        title={`Issue Refund for Booking #${refundTarget?.bookingId || ''}`}
        subtitle={
          refundTarget
            ? `TXN ${refundTarget.transactionRef || refundTarget.id} • Amount: ₹${refundTarget.amount}`
            : ''
        }
        confirmLabel="Confirm Refund"
        confirmTone="danger"
        placeholder="Reason for refunding payment..."
        onClose={() => setRefundTarget(null)}
        onConfirm={handleConfirmRefund}
      />
    </div>
  );
};
