import React, { useState, useEffect } from 'react';
import {
  BarChart3, TrendingUp, Percent, Award, Car, Clock,
  CheckCircle2, XCircle, AlertTriangle, RefreshCw, Zap,
  DollarSign, PieChart, Activity
} from 'lucide-react';
import { ownerApi } from '../../api';

export function OwnerAnalytics() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchAnalytics = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await ownerApi.getMyAnalytics();
      const data = res?.data !== undefined ? res.data : res;
      setAnalytics(data);
    } catch (err) {
      console.error('Failed to load fleet analytics:', err);
      setError(err.message || 'Failed to load business analytics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const utilizationRate = Number(analytics?.utilizationRate ?? analytics?.fleetUtilizationRate ?? 0);
  const approvalRate = Number(analytics?.approvalRate ?? 0);
  const completionRate = Number(analytics?.completionRate ?? 0);
  const avgBookingValue = Number(
    analytics?.averageBookingValue ??
    analytics?.avgBookingValue ??
    (analytics?.totalTrips && analytics?.grossRevenue ? analytics.grossRevenue / analytics.totalTrips : 0)
  );
  const totalBookings = Number(analytics?.totalBookings ?? analytics?.totalTrips ?? 0);
  const pendingBookings = Number(analytics?.pendingBookings ?? 0);
  const approvedBookings = Number(analytics?.approvedBookings ?? analytics?.confirmedRentals ?? 0);
  const completedBookings = Number(analytics?.completedBookings ?? analytics?.completedRentals ?? 0);
  const cancelledBookings = Number(analytics?.cancelledBookings ?? 0) + Number(analytics?.rejectedBookings ?? 0);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-slate-900 via-indigo-950/50 to-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-indigo-500/10 border border-indigo-500/20 rounded-xl text-indigo-400">
            <BarChart3 className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white tracking-tight">Performance Analytics & Fleet Insights</h1>
            <p className="text-sm text-slate-400 mt-0.5">
              Key operational metrics, fleet utilization, customer demand, and asset efficiency
            </p>
          </div>
        </div>

        <button
          onClick={fetchAnalytics}
          disabled={loading}
          className="p-2.5 bg-slate-800/80 hover:bg-slate-700 text-slate-300 rounded-xl border border-slate-700 transition"
          title="Refresh Analytics"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 animate-pulse">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="h-32 bg-slate-900/60 border border-slate-800 rounded-xl" />
          ))}
        </div>
      ) : error ? (
        <div className="bg-rose-950/30 border border-rose-800/50 rounded-2xl p-8 text-center text-rose-300">
          <AlertTriangle className="w-8 h-8 mx-auto mb-2 text-rose-400" />
          <p className="text-sm">{error}</p>
        </div>
      ) : (
        <>
          {/* Key Rates Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Fleet Utilization */}
            <div className="bg-slate-900/80 border border-slate-800 p-5 rounded-2xl backdrop-blur-md">
              <div className="flex items-center justify-between text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                <span>Fleet Utilization</span>
                <Activity className="w-4 h-4 text-indigo-400" />
              </div>
              <p className="text-3xl font-extrabold text-white">{utilizationRate.toFixed(1)}%</p>
              <div className="w-full bg-slate-800 h-2 rounded-full mt-3 overflow-hidden">
                <div
                  className="bg-indigo-500 h-full rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(utilizationRate, 100)}%` }}
                />
              </div>
              <span className="text-[11px] text-slate-500 mt-2 block">Vehicles actively on road vs idle</span>
            </div>

            {/* Approval Rate */}
            <div className="bg-slate-900/80 border border-slate-800 p-5 rounded-2xl backdrop-blur-md">
              <div className="flex items-center justify-between text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                <span>Approval Rate</span>
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              </div>
              <p className="text-3xl font-extrabold text-emerald-400">{approvalRate.toFixed(1)}%</p>
              <div className="w-full bg-slate-800 h-2 rounded-full mt-3 overflow-hidden">
                <div
                  className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(approvalRate, 100)}%` }}
                />
              </div>
              <span className="text-[11px] text-slate-500 mt-2 block">Requests accepted without cancellation</span>
            </div>

            {/* Completion Rate */}
            <div className="bg-slate-900/80 border border-slate-800 p-5 rounded-2xl backdrop-blur-md">
              <div className="flex items-center justify-between text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                <span>Completion Rate</span>
                <Award className="w-4 h-4 text-amber-400" />
              </div>
              <p className="text-3xl font-extrabold text-amber-400">{completionRate.toFixed(1)}%</p>
              <div className="w-full bg-slate-800 h-2 rounded-full mt-3 overflow-hidden">
                <div
                  className="bg-amber-500 h-full rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(completionRate, 100)}%` }}
                />
              </div>
              <span className="text-[11px] text-slate-500 mt-2 block">Successful check-ins and returns</span>
            </div>

            {/* Avg Booking Value */}
            <div className="bg-slate-900/80 border border-slate-800 p-5 rounded-2xl backdrop-blur-md">
              <div className="flex items-center justify-between text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                <span>Average Booking Value</span>
                <DollarSign className="w-4 h-4 text-emerald-400" />
              </div>
              <p className="text-3xl font-extrabold text-white">₹{avgBookingValue.toFixed(0)}</p>
              <span className="text-[11px] text-slate-500 mt-5 block">Average gross customer spend</span>
            </div>
          </div>

          {/* Star Assets Showcase */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Most Rented Car */}
            <div className="bg-slate-900/80 border border-slate-800 p-6 rounded-2xl backdrop-blur-md flex items-center gap-5">
              <div className="p-4 bg-indigo-500/10 border border-indigo-500/20 rounded-2xl text-indigo-400">
                <Zap className="w-8 h-8" />
              </div>
              <div className="flex-1">
                <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider">Most Popular Vehicle</span>
                <h3 className="text-xl font-bold text-white mt-1">
                  {analytics?.mostRentedCar && analytics.mostRentedCar !== 'None'
                    ? analytics.mostRentedCar
                    : (analytics?.mostRentedCarName || 'Not enough data yet')}
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">Highest rental request frequency across your fleet</p>
              </div>
            </div>

            {/* Highest Revenue Car */}
            <div className="bg-slate-900/80 border border-slate-800 p-6 rounded-2xl backdrop-blur-md flex items-center gap-5">
              <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl text-emerald-400">
                <Award className="w-8 h-8" />
              </div>
              <div className="flex-1">
                <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">Top Revenue Generator</span>
                <h3 className="text-xl font-bold text-white mt-1">
                  {analytics?.highestRevenueCar && analytics.highestRevenueCar !== 'None'
                    ? analytics.highestRevenueCar
                    : (analytics?.highestRevenueCarName || 'Not enough data yet')}
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">Greatest cumulative revenue producer in your garage</p>
              </div>
            </div>
          </div>

          {/* Booking Pipeline Distribution */}
          <div className="bg-slate-900/80 border border-slate-800 p-6 rounded-2xl shadow-xl backdrop-blur-md space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <PieChart className="w-5 h-5 text-indigo-400" />
                <h2 className="text-base font-bold text-white">Reservation Lifecycle Distribution</h2>
              </div>
              <span className="text-xs text-slate-400 font-medium">Total: {totalBookings} records</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2">
              <div className="p-4 bg-amber-950/20 border border-amber-500/20 rounded-xl">
                <div className="flex items-center gap-2 text-amber-400 text-xs font-semibold mb-1">
                  <Clock className="w-4 h-4" />
                  <span>Pending</span>
                </div>
                <p className="text-2xl font-bold text-white">{pendingBookings}</p>
                <span className="text-[10px] text-slate-400">
                  {totalBookings > 0 ? ((pendingBookings / totalBookings) * 100).toFixed(0) : 0}% of total
                </span>
              </div>

              <div className="p-4 bg-emerald-950/20 border border-emerald-500/20 rounded-xl">
                <div className="flex items-center gap-2 text-emerald-400 text-xs font-semibold mb-1">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Approved / Active</span>
                </div>
                <p className="text-2xl font-bold text-white">{approvedBookings}</p>
                <span className="text-[10px] text-slate-400">
                  {totalBookings > 0 ? ((approvedBookings / totalBookings) * 100).toFixed(0) : 0}% of total
                </span>
              </div>

              <div className="p-4 bg-indigo-950/20 border border-indigo-500/20 rounded-xl">
                <div className="flex items-center gap-2 text-indigo-400 text-xs font-semibold mb-1">
                  <Award className="w-4 h-4" />
                  <span>Completed</span>
                </div>
                <p className="text-2xl font-bold text-white">{completedBookings}</p>
                <span className="text-[10px] text-slate-400">
                  {totalBookings > 0 ? ((completedBookings / totalBookings) * 100).toFixed(0) : 0}% of total
                </span>
              </div>

              <div className="p-4 bg-rose-950/20 border border-rose-500/20 rounded-xl">
                <div className="flex items-center gap-2 text-rose-400 text-xs font-semibold mb-1">
                  <XCircle className="w-4 h-4" />
                  <span>Cancelled / Rejected</span>
                </div>
                <p className="text-2xl font-bold text-white">{cancelledBookings}</p>
                <span className="text-[10px] text-slate-400">
                  {totalBookings > 0 ? ((cancelledBookings / totalBookings) * 100).toFixed(0) : 0}% of total
                </span>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default OwnerAnalytics;
