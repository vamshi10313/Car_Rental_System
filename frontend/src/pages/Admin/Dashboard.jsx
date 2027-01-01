import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { adminApi } from '../../api';
import { ReasonModal } from '../../components/ReasonModal';
import {
  DollarSign,
  Car,
  Calendar,
  Building2,
  Users,
  CheckCircle,
  XCircle,
  CheckCircle2,
  Shield,
  MapPin,
  ArrowRight,
  AlertTriangle,
} from 'lucide-react';

export const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [garages, setGarages] = useState([]);
  const [pendingGarages, setPendingGarages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState(null);
  const [garageFilter, setGarageFilter] = useState('');
  const [reasonTarget, setReasonTarget] = useState(null);

  const fetchDashboardData = async () => {
    try {
      const [statsRes, garagesRes, pendingRes] = await Promise.all([
        adminApi.getDashboardStats(),
        adminApi.getGarages({ status: garageFilter || undefined, page: 0, size: 15 }),
        adminApi.getGarages({ status: 'PENDING', page: 0, size: 10 }),
      ]);
      if (statsRes.success && statsRes.data) {
        setStats(statsRes.data);
      }
      if (garagesRes.success && garagesRes.data) {
        setGarages(garagesRes.data.content || []);
      }
      if (pendingRes.success && pendingRes.data) {
        setPendingGarages(pendingRes.data.content || []);
      }
    } catch (err) {
      setError(err.message || 'Failed to load dashboard metrics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [garageFilter]);

  const handleUpdateGarageStatus = async (garageId, status, reason = '') => {
    setActionLoading(`garage-${garageId}`);
    try {
      await adminApi.updateGarageStatus(garageId, status, reason);
      await fetchDashboardData();
    } catch (err) {
      setError(err.message || 'Failed to update garage status');
      throw err;
    } finally {
      setActionLoading(null);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-amber-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const totalRevenue = Number(stats?.totalRevenue ?? 0);
  const platformCommission = Number(
    (stats?.platformCommission && Number(stats.platformCommission) > 0 ? stats.platformCommission : null) ??
    (totalRevenue * 0.15)
  );
  const ownerPayouts = Number(
    (stats?.ownerPayouts && Number(stats.ownerPayouts) > 0 ? stats.ownerPayouts : null) ??
    (totalRevenue - platformCommission)
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {stats?.partialStats && (
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-center gap-2.5">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>
            Partial Stats Mode: One or more downstream microservices were unreachable during aggregation; some platform counters may temporarily read zero.
          </span>
        </div>
      )}
      {error && (
        <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
          {error}
        </div>
      )}
      {/* Header & Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-amber-400 text-xs font-semibold tracking-wider uppercase mb-1">
            <Shield className="w-4 h-4" />
            Platform Admin Console
          </div>
          <h1 className="text-3xl font-extrabold text-white">Multi-Tenant Platform Governance</h1>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/admin/garages"
            className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-2 shadow-md shadow-amber-500/20 transition-all"
          >
            <Building2 className="w-4 h-4" />
            Review Garages
          </Link>
          <Link
            to="/admin/cars"
            className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs flex items-center gap-2 transition-colors"
          >
            <Car className="w-4 h-4 text-sky-400" />
            Fleet Oversight
          </Link>
        </div>
      </div>

      {/* KPI Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {/* Total Garages */}
        <Link
          to="/admin/garages"
          className="p-5 rounded-2xl glass-card border border-slate-800 space-y-1 hover:border-cyan-500/50 hover:bg-slate-800/40 transition-all group"
        >
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Total Garages</span>
            <Building2 className="w-4 h-4 text-cyan-400 group-hover:scale-110 transition-transform" />
          </div>
          <p className="text-2xl font-extrabold text-cyan-400">{stats?.totalGarages || 0}</p>
          <p className="text-[11px] text-amber-400 font-semibold flex items-center justify-between">
            <span>{stats?.pendingGarages || 0} Pending</span>
            <span className="text-[10px] text-cyan-400 group-hover:underline">Manage →</span>
          </p>
        </Link>

        {/* Total Fleet */}
        <Link
          to="/admin/cars"
          className="p-5 rounded-2xl glass-card border border-slate-800 space-y-1 hover:border-sky-500/50 hover:bg-slate-800/40 transition-all group"
        >
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Total Fleet</span>
            <Car className="w-4 h-4 text-sky-400 group-hover:scale-110 transition-transform" />
          </div>
          <p className="text-2xl font-extrabold text-white">{stats?.totalCars || 0}</p>
          <p className="text-[11px] text-emerald-400 flex items-center justify-between">
            <span>{stats?.availableCars || 0} available</span>
            <span className="text-[10px] text-sky-400 group-hover:underline">Manage →</span>
          </p>
        </Link>

        {/* Total Bookings */}
        <Link
          to="/admin/bookings"
          className="p-5 rounded-2xl glass-card border border-slate-800 space-y-1 hover:border-purple-500/50 hover:bg-slate-800/40 transition-all group"
        >
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Total Bookings</span>
            <Calendar className="w-4 h-4 text-purple-400 group-hover:scale-110 transition-transform" />
          </div>
          <p className="text-2xl font-extrabold text-purple-300">{stats?.totalBookings || 0}</p>
          <p className="text-[11px] text-slate-400 flex items-center justify-between">
            <span>{stats?.activeBookings || 0} active</span>
            <span className="text-[10px] text-purple-400 group-hover:underline">View →</span>
          </p>
        </Link>

        {/* Platform Users */}
        <Link
          to="/admin/users"
          className="p-5 rounded-2xl glass-card border border-slate-800 space-y-1 hover:border-pink-500/50 hover:bg-slate-800/40 transition-all group"
        >
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Platform Users</span>
            <Users className="w-4 h-4 text-pink-400 group-hover:scale-110 transition-transform" />
          </div>
          <p className="text-2xl font-extrabold text-white">
            {(stats?.totalCustomers || 0) + (stats?.totalOwners || 0)}
          </p>
          <p className="text-[11px] text-slate-400 flex items-center justify-between">
            <span>{stats?.totalOwners || 0} Owners • {stats?.totalCustomers || 0} Cust</span>
            <span className="text-[10px] text-pink-400 group-hover:underline">Manage →</span>
          </p>
        </Link>

        {/* Platform Net Revenue (15% Take-Rate) */}
        <div className="p-5 rounded-2xl glass-card border border-emerald-500/30 space-y-1 col-span-2 sm:col-span-1 bg-gradient-to-b from-slate-900 to-emerald-950/20">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span className="text-emerald-300 font-semibold flex items-center gap-1">
              <DollarSign className="w-3.5 h-3.5 text-emerald-400" /> Platform Revenue
            </span>
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/40">
              15% Take-Rate
            </span>
          </div>
          <p className="text-2xl font-extrabold text-emerald-400 font-mono">
            ₹{platformCommission.toFixed(2)}
          </p>
          <div className="text-[10px] text-slate-400 space-y-0.5 pt-0.5 border-t border-slate-800/80">
            <div className="flex justify-between">
              <span>Gross GMV:</span>
              <span className="text-slate-300 font-mono">₹{totalRevenue.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>Partner Payouts:</span>
              <span className="text-indigo-300 font-mono">₹{ownerPayouts.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Monetization Model & Financial Summary Banner */}
      <div className="p-5 rounded-2xl glass-panel border border-slate-800 bg-slate-950/60 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 flex-shrink-0">
            <DollarSign className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              Platform Monetization Architecture
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-semibold">
                15% Commission / 85% Partner Split
              </span>
            </h4>
            <p className="text-xs text-slate-400">
              DriveElite retains a 15% platform take-rate on all completed rentals for payment processing, insurance & platform maintenance. Garage partners receive 85% net earnings.
            </p>
          </div>
        </div>
        <Link
          to="/admin/analytics"
          className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-200 hover:text-white flex items-center gap-1.5 transition-colors whitespace-nowrap self-stretch sm:self-auto justify-center"
        >
          View Full Financial Analytics →
        </Link>
      </div>

      {/* SECTION 1: Pending Garage Approvals Queue */}
      <div className="p-6 rounded-3xl glass-panel border border-amber-500/30 space-y-5 bg-gradient-to-b from-slate-900 via-slate-900 to-amber-950/10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center border border-amber-500/30">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                Garage Registration Approvals Queue
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40">
                  {pendingGarages.length} Pending
                </span>
              </h3>
              <p className="text-xs text-slate-400">Review and approve new rental garages before they appear in public search</p>
            </div>
          </div>
        </div>

        {pendingGarages.length === 0 ? (
          <div className="p-6 rounded-2xl bg-slate-950/60 border border-slate-800 text-center text-xs text-slate-400 flex items-center justify-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>All garage registration applications have been reviewed and approved!</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {pendingGarages.map((g) => (
              <div
                key={g.id}
                className="p-5 rounded-2xl bg-slate-950/80 border border-amber-500/30 space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h4 className="text-base font-bold text-white">{g.name}</h4>
                    <span className="text-xs px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-300 font-bold border border-amber-500/30">
                      PENDING REVIEW
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 line-clamp-2">{g.description || 'No description provided.'}</p>
                  <div className="space-y-1 text-xs text-slate-300">
                    <p className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-rose-400 flex-shrink-0" />
                      <span>{g.address}, {g.city}, {g.state} {g.pincode}</span>
                    </p>
                    <p className="text-slate-400">
                      Owner: <strong className="text-white">{g.ownerName}</strong> ({g.ownerEmail} • {g.phone || 'No phone'})
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-800 flex items-center justify-end gap-2">
                  <button
                    onClick={() => handleUpdateGarageStatus(g.id, 'APPROVED')}
                    disabled={actionLoading === `garage-${g.id}`}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-md shadow-emerald-600/20"
                  >
                    <CheckCircle className="w-3.5 h-3.5" />
                    Approve Garage
                  </button>
                  <button
                    onClick={() => setReasonTarget({ garage: g, status: 'REJECTED' })}
                    disabled={actionLoading === `garage-${g.id}`}
                    className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-xl text-xs flex items-center gap-1.5"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* SECTION 2: All Garages Directory */}
      <div className="p-6 rounded-3xl glass-panel border border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-white">All Platform Rental Garages</h3>
            <p className="text-xs text-slate-400">Directory of all partner rental shops and their operational status</p>
          </div>
          <div className="flex items-center gap-2">
            <select
              value={garageFilter}
              onChange={(e) => setGarageFilter(e.target.value)}
              className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-white"
            >
              <option value="">All Statuses</option>
              <option value="APPROVED">Approved Only</option>
              <option value="PENDING">Pending Only</option>
              <option value="REJECTED">Rejected</option>
              <option value="SUSPENDED">Suspended</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="text-[11px] uppercase tracking-wider text-slate-400 bg-slate-950/60 border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">Garage Name</th>
                <th className="py-3 px-4">Location</th>
                <th className="py-3 px-4">Owner</th>
                <th className="py-3 px-4">Fleet Count</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {garages.map((g) => (
                <tr key={g.id} className="hover:bg-slate-800/30 transition-colors">
                  <td className="py-3.5 px-4 font-bold text-white">
                    <p>{g.name}</p>
                    <p className="text-[10px] text-slate-500">ID: #{g.id}</p>
                  </td>
                  <td className="py-3.5 px-4">
                    <p className="font-semibold text-cyan-300">{g.city}</p>
                    <p className="text-[10px] text-slate-500 truncate max-w-xs">{g.address}</p>
                  </td>
                  <td className="py-3.5 px-4">
                    <p className="text-white font-medium">{g.ownerName}</p>
                    <p className="text-[10px] text-slate-500">{g.ownerEmail}</p>
                  </td>
                  <td className="py-3.5 px-4 font-semibold text-white">{g.totalCars || 0} Vehicles</td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                        g.status === 'APPROVED'
                          ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                          : g.status === 'PENDING'
                          ? 'bg-amber-500/15 text-amber-400 border-amber-500/30'
                          : 'bg-rose-500/15 text-rose-400 border-rose-500/30'
                      }`}
                    >
                      {g.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    {g.status === 'APPROVED' ? (
                      <button
                        onClick={() => setReasonTarget({ garage: g, status: 'SUSPENDED' })}
                        className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold rounded-lg text-[11px]"
                      >
                        Suspend
                      </button>
                    ) : (
                      <button
                        onClick={() => handleUpdateGarageStatus(g.id, 'APPROVED')}
                        className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-lg text-[11px]"
                      >
                        Approve
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* SECTION 3: Recent Activity Table */}
      <div className="p-6 rounded-3xl glass-panel border border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-white">Recent Global Bookings</h3>
            <p className="text-xs text-slate-400">Latest reservation requests across all platform garages</p>
          </div>
          <Link
            to="/admin/bookings"
            className="text-xs font-semibold text-sky-400 hover:text-sky-300 flex items-center gap-1"
          >
            View All <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {stats?.recentBookings?.length === 0 ? (
          <p className="text-xs text-slate-500 py-6 text-center">No recent rental reservations found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="text-[11px] uppercase tracking-wider text-slate-400 bg-slate-950/60 border-b border-slate-800">
                <tr>
                  <th className="py-3 px-4">Booking ID</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Vehicle & Garage</th>
                  <th className="py-3 px-4">Dates</th>
                  <th className="py-3 px-4">Amount</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {stats?.recentBookings?.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-sky-400">#{b.id}</td>
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-white">{b.userName}</p>
                      <p className="text-[10px] text-slate-500">{b.userEmail}</p>
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-white">{b.carName}</p>
                      <p className="text-[10px] text-cyan-400">
                        {b.garageName ? `🏢 ${b.garageName} (${b.garageCity})` : b.brandName}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      {b.fromDate} → {b.toDate} ({b.days}d)
                    </td>
                    <td className="py-3.5 px-4 font-mono font-bold text-white">₹{b.totalPrice}</td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                          b.status === 'APPROVED'
                            ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                            : b.status === 'PENDING'
                            ? 'bg-amber-500/15 text-amber-400 border-amber-500/30'
                            : b.status === 'REJECTED'
                            ? 'bg-rose-500/15 text-rose-400 border-rose-500/30'
                            : 'bg-slate-800 text-slate-300 border-slate-700'
                        }`}
                      >
                        {b.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {b.status === 'PENDING' ? (
                        <span className="text-[11px] text-amber-400 font-medium italic">
                          Awaiting Owner Review
                        </span>
                      ) : b.status === 'APPROVED' ? (
                        <Link
                          to="/admin/bookings"
                          className="text-[11px] text-emerald-400 hover:underline font-medium"
                        >
                          Active &rarr; View
                        </Link>
                      ) : (
                        <span className="text-[11px] text-slate-500">&mdash;</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ReasonModal
        isOpen={Boolean(reasonTarget)}
        title={
          reasonTarget?.status === 'REJECTED'
            ? `Reject Garage "${reasonTarget?.garage?.name || ''}"`
            : `Suspend Garage "${reasonTarget?.garage?.name || ''}"`
        }
        subtitle="Provide a clear reason visible to the garage owner."
        confirmLabel={reasonTarget?.status === 'REJECTED' ? 'Reject Garage' : 'Suspend Garage'}
        confirmTone="danger"
        placeholder="Reason for rejecting or suspending this garage..."
        onClose={() => setReasonTarget(null)}
        onConfirm={(reason) => handleUpdateGarageStatus(reasonTarget.garage.id, reasonTarget.status, reason)}
      />
    </div>
  );
};
