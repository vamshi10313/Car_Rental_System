import React, { useState, useEffect, useMemo } from 'react';
import { adminApi } from '../../api';
import {
  BarChart3,
  TrendingUp,
  DollarSign,
  Calendar,
  Car,
  Building2,
  Users,
  PieChart as PieChartIcon,
  Fuel,
  Activity,
  ArrowUpRight,
  ShieldCheck,
  RefreshCw,
  MapPin,
  Sliders,
  CheckCircle2,
  Zap,
  Layers,
  Sparkles,
  Info,
} from 'lucide-react';

export const AdminAnalytics = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedMetric, setSelectedMetric] = useState('commission'); // 'commission', 'revenue', 'payouts', 'bookings'
  const [hoveredMonth, setHoveredMonth] = useState(null);
  const [targetGmv, setTargetGmv] = useState(100000); // For ROI / Take-Rate simulator

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await adminApi.getAnalytics();
      if (res.success && res.data) {
        setData(res.data);
      }
    } catch (err) {
      setError(err.message || 'Failed to load analytics data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const monthlyTrends = useMemo(() => data?.monthlyTrends || [], [data]);

  const maxCommission = useMemo(
    () => Math.max(...monthlyTrends.map((m) => Number(m.platformCommission) || 0), 1),
    [monthlyTrends]
  );
  const maxRevenue = useMemo(
    () => Math.max(...monthlyTrends.map((m) => Number(m.revenue) || 0), 1),
    [monthlyTrends]
  );
  const maxPayouts = useMemo(
    () => Math.max(...monthlyTrends.map((m) => Number(m.partnerPayouts) || 0), 1),
    [monthlyTrends]
  );
  const maxBookings = useMemo(
    () => Math.max(...monthlyTrends.map((m) => Number(m.bookings) || 0), 1),
    [monthlyTrends]
  );

  // Peak month and averages
  const { peakMonth, avgMetric, totalMetric } = useMemo(() => {
    if (!monthlyTrends.length) return { peakMonth: '—', avgMetric: 0, totalMetric: 0 };
    let peak = monthlyTrends[0];
    let sum = 0;

    monthlyTrends.forEach((m) => {
      let v = 0;
      if (selectedMetric === 'commission') v = Number(m.platformCommission) || 0;
      else if (selectedMetric === 'revenue') v = Number(m.revenue) || 0;
      else if (selectedMetric === 'payouts') v = Number(m.partnerPayouts) || 0;
      else v = Number(m.bookings) || 0;

      let currentPeakVal = 0;
      if (selectedMetric === 'commission') currentPeakVal = Number(peak.platformCommission) || 0;
      else if (selectedMetric === 'revenue') currentPeakVal = Number(peak.revenue) || 0;
      else if (selectedMetric === 'payouts') currentPeakVal = Number(peak.partnerPayouts) || 0;
      else currentPeakVal = Number(peak.bookings) || 0;

      if (v > currentPeakVal) {
        peak = m;
      }
      sum += v;
    });

    return {
      peakMonth: peak.month,
      avgMetric: sum / (monthlyTrends.length || 1),
      totalMetric: sum,
    };
  }, [monthlyTrends, selectedMetric]);

  const bookingStatuses = data?.bookingStatusDistribution || {};
  const fuelDistribution = data?.fuelTypeDistribution || {};
  const transmissionDist = data?.transmissionDistribution || {};
  const cityDistribution = data?.cityGarageDistribution || {};

  // Donut chart calculation for booking statuses
  const donutData = useMemo(() => {
    const rawTotal = Object.values(bookingStatuses).reduce((a, b) => a + Number(b), 0);
    const denom = rawTotal || 1;
    let accumulatedAngle = 0;
    const colors = {
      APPROVED: '#10b981', // emerald-500
      COMPLETED: '#06b6d4', // cyan-500
      PENDING: '#f59e0b', // amber-500
      REJECTED: '#f43f5e', // rose-500
      CANCELLED: '#64748b', // slate-500
    };

    const segments = Object.entries(bookingStatuses).map(([status, count]) => {
      const value = Number(count);
      const percentage = rawTotal > 0 ? Math.round((value / denom) * 100) : 0;
      const strokeDasharray = `${percentage} ${100 - percentage}`;
      const strokeDashoffset = -accumulatedAngle;
      accumulatedAngle += percentage;

      return {
        status,
        count: value,
        percentage,
        color: colors[status] || '#a855f7',
        strokeDasharray,
        strokeDashoffset,
      };
    });

    return { total: rawTotal, segments };
  }, [bookingStatuses]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-24 flex flex-col items-center justify-center space-y-4">
        <div className="w-12 h-12 border-4 border-amber-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-slate-400 text-sm font-medium animate-pulse">Calculating platform financial metrics...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20">
        <div className="p-6 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-center space-y-3">
          <p className="font-semibold text-base">{error}</p>
          <button
            onClick={fetchAnalytics}
            className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold transition-all"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // Active metric styling configs
  const metricConfigs = {
    commission: {
      label: 'Platform Net Revenue (15%)',
      unit: '₹',
      maxVal: maxCommission,
      accentColor: 'text-emerald-400',
      barGradient: 'from-emerald-600 via-teal-500 to-emerald-400',
      activeBg: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
      glow: 'shadow-emerald-500/20',
    },
    revenue: {
      label: 'Gross Merchandise Volume (GMV)',
      unit: '₹',
      maxVal: maxRevenue,
      accentColor: 'text-cyan-400',
      barGradient: 'from-cyan-600 via-sky-500 to-teal-300',
      activeBg: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40',
      glow: 'shadow-cyan-500/20',
    },
    payouts: {
      label: 'Partner Fleet Payouts (85%)',
      unit: '₹',
      maxVal: maxPayouts,
      accentColor: 'text-indigo-400',
      barGradient: 'from-indigo-600 via-violet-500 to-sky-400',
      activeBg: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40',
      glow: 'shadow-indigo-500/20',
    },
    bookings: {
      label: 'Total Platform Bookings',
      unit: '',
      maxVal: maxBookings,
      accentColor: 'text-purple-400',
      barGradient: 'from-purple-600 via-fuchsia-500 to-pink-400',
      activeBg: 'bg-purple-500/20 text-purple-300 border-purple-500/40',
      glow: 'shadow-purple-500/20',
    },
  };

  const currentConfig = metricConfigs[selectedMetric];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-amber-400 text-xs font-semibold tracking-wider uppercase mb-1">
            <BarChart3 className="w-4 h-4" />
            Executive Financial Intelligence
          </div>
          <h1 className="text-3xl font-extrabold text-white">Platform Analytics & Financials</h1>
          <p className="text-sm text-slate-400 mt-1">
            Real-time platform revenue monetization, gross rental transaction volume, fleet telemetry, and market hubs.
          </p>
        </div>

        <button
          onClick={fetchAnalytics}
          className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-white rounded-xl text-xs font-semibold flex items-center gap-2 transition-all self-start sm:self-auto shadow-sm"
        >
          <RefreshCw className="w-3.5 h-3.5 text-amber-400" />
          Refresh Live Data
        </button>
      </div>

      {/* Top 5 KPI Metrics Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {/* 1. Platform Revenue (15% Cut) */}
        <div className="p-5 rounded-2xl glass-card border border-emerald-500/40 space-y-1 bg-gradient-to-b from-slate-900 via-slate-900 to-emerald-950/30 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/10 rounded-full blur-xl pointer-events-none" />
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span className="text-emerald-300 font-semibold flex items-center gap-1">
              <DollarSign className="w-3.5 h-3.5 text-emerald-400" /> Platform Revenue
            </span>
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/40">
              15% Cut
            </span>
          </div>
          <p className="text-2xl font-extrabold text-emerald-400 font-mono">
            ₹{data?.platformCommissionEarnings || '0.00'}
          </p>
          <p className="text-[11px] text-emerald-400/80 font-medium flex items-center gap-1">
            <ArrowUpRight className="w-3.5 h-3.5" /> Net Admin Take-Rate
          </p>
        </div>

        {/* 2. Gross Merchandise Volume (GMV) */}
        <div className="p-5 rounded-2xl glass-card border border-cyan-500/30 space-y-1 bg-gradient-to-b from-slate-900 to-cyan-950/20 relative overflow-hidden">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Gross Volume (GMV)</span>
            <DollarSign className="w-4 h-4 text-cyan-400" />
          </div>
          <p className="text-2xl font-extrabold text-cyan-300 font-mono">
            ₹{data?.totalGrossRevenue || '0.00'}
          </p>
          <p className="text-[11px] text-slate-400">Total completed bookings</p>
        </div>

        {/* 3. Partner Fleet Payouts (85%) */}
        <div className="p-5 rounded-2xl glass-card border border-indigo-500/30 space-y-1 bg-gradient-to-b from-slate-900 to-indigo-950/20 relative overflow-hidden">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Partner Payouts (85%)</span>
            <Building2 className="w-4 h-4 text-indigo-400" />
          </div>
          <p className="text-2xl font-extrabold text-indigo-300 font-mono">
            ₹{data?.partnerPayoutsTotal || '0.00'}
          </p>
          <p className="text-[11px] text-slate-400">Disbursed to garages</p>
        </div>

        {/* 4. Total Bookings */}
        <div className="p-5 rounded-2xl glass-card border border-slate-800 space-y-1 bg-gradient-to-b from-slate-900 to-purple-950/20">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Total Bookings</span>
            <Calendar className="w-4 h-4 text-purple-400" />
          </div>
          <p className="text-2xl font-extrabold text-purple-300">{data?.totalBookingsCount || 0}</p>
          <p className="text-[11px] text-slate-400">All-time reservations</p>
        </div>

        {/* 5. Fleet & Network */}
        <div className="p-5 rounded-2xl glass-card border border-slate-800 space-y-1 col-span-2 sm:col-span-1 bg-gradient-to-b from-slate-900 to-sky-950/20">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Fleet & Garages</span>
            <Car className="w-4 h-4 text-sky-400" />
          </div>
          <p className="text-2xl font-extrabold text-sky-400">
            {data?.totalVehiclesCount || 0} <span className="text-xs text-slate-400 font-normal">cars</span>
          </p>
          <p className="text-[11px] text-slate-400">{data?.totalGaragesCount || 0} active partner garages</p>
        </div>
      </div>

      {/* Monetization Architecture Explanation Banner */}
      <div className="p-6 rounded-3xl glass-panel border border-emerald-500/30 bg-gradient-to-r from-slate-900 via-slate-900 to-emerald-950/20 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="space-y-2 border-b md:border-b-0 md:border-r border-slate-800 pb-4 md:pb-0 md:pr-6">
          <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
            <DollarSign className="w-4 h-4" />
            15% Platform Take-Rate
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            DriveElite automatically retains a 15% service fee from every completed booking to finance payment gateway processing, platform infrastructure, and 24/7 customer support.
          </p>
        </div>

        <div className="space-y-2 border-b md:border-b-0 md:border-r border-slate-800 pb-4 md:pb-0 md:pr-6">
          <div className="flex items-center gap-2 text-indigo-400 font-bold text-sm">
            <Building2 className="w-4 h-4" />
            85% Garage Fleet Payout
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Garage Owners keep 85% of total rental earnings with 0 upfront listing or membership fees. Payouts are computed as soon as the vehicle return is confirmed.
          </p>
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-2 text-amber-400 font-bold text-sm">
            <ShieldCheck className="w-4 h-4" />
            Secure Multi-Tenant Split
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Independent booking approval and car fleet governance belong to the Garage Owner, while Admin oversees global financial flows and fraud mitigation.
          </p>
        </div>
      </div>

      {/* MAIN GRAPH: Monthly Growth & Financial Breakdown Bar Chart */}
      <div className="p-6 sm:p-8 rounded-3xl glass-panel border border-slate-800 space-y-6">
        {/* Graph Header & Filter Switcher */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-2 border-b border-slate-800/80">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-amber-400" />
              Monthly Growth & Financial Breakdown
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Select a metric to visualize monthly trends, seasonal volume, and earnings trajectories across the year.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 p-1.5 bg-slate-950 rounded-2xl border border-slate-800">
            <button
              onClick={() => setSelectedMetric('commission')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${
                selectedMetric === 'commission'
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <DollarSign className="w-3.5 h-3.5" />
              Platform Cut (15%)
            </button>
            <button
              onClick={() => setSelectedMetric('revenue')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${
                selectedMetric === 'revenue'
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5" />
              Gross GMV (₹)
            </button>
            <button
              onClick={() => setSelectedMetric('payouts')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${
                selectedMetric === 'payouts'
                  ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Building2 className="w-3.5 h-3.5" />
              Partner Payouts (85%)
            </button>
            <button
              onClick={() => setSelectedMetric('bookings')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${
                selectedMetric === 'bookings'
                  ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40 shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Calendar className="w-3.5 h-3.5" />
              Bookings
            </button>
          </div>
        </div>

        {/* Quick Summary Pill Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Peak Month</span>
            <p className="text-base font-bold text-amber-400 mt-0.5">{peakMonth}</p>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Monthly Average</span>
            <p className="text-base font-bold text-white font-mono mt-0.5">
              {currentConfig.unit}
              {selectedMetric === 'bookings' ? Math.round(avgMetric) : avgMetric.toFixed(2)}
            </p>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Annual Dataset Total</span>
            <p className="text-base font-bold text-emerald-400 font-mono mt-0.5">
              {currentConfig.unit}
              {selectedMetric === 'bookings' ? totalMetric : totalMetric.toFixed(2)}
            </p>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Active Graph Metric</span>
            <p className={`text-base font-bold mt-0.5 ${currentConfig.accentColor}`}>{currentConfig.label}</p>
          </div>
        </div>

        {/* Visual Chart Canvas with Y-Axis and 12-Month Bars */}
        <div className="overflow-x-auto pb-2">
        <div className="relative pt-6 pb-2 min-w-[540px]">
          {/* Horizontal Background Grid Reference Lines */}
          <div className="absolute inset-x-0 top-6 bottom-10 flex flex-col justify-between pointer-events-none opacity-40">
            <div className="border-b border-slate-700/50 flex justify-between text-[10px] text-slate-400 font-mono pr-2">
              <span>
                {currentConfig.unit}
                {currentConfig.maxVal.toFixed(0)}
              </span>
              <span>100%</span>
            </div>
            <div className="border-b border-slate-800/80 flex justify-between text-[10px] text-slate-500 font-mono pr-2">
              <span>
                {currentConfig.unit}
                {(currentConfig.maxVal * 0.75).toFixed(0)}
              </span>
              <span>75%</span>
            </div>
            <div className="border-b border-slate-800/80 flex justify-between text-[10px] text-slate-500 font-mono pr-2">
              <span>
                {currentConfig.unit}
                {(currentConfig.maxVal * 0.5).toFixed(0)}
              </span>
              <span>50%</span>
            </div>
            <div className="border-b border-slate-800/80 flex justify-between text-[10px] text-slate-500 font-mono pr-2">
              <span>
                {currentConfig.unit}
                {(currentConfig.maxVal * 0.25).toFixed(0)}
              </span>
              <span>25%</span>
            </div>
            <div className="border-b border-slate-700/50 flex justify-between text-[10px] text-slate-500 font-mono pr-2">
              <span>{currentConfig.unit}0</span>
              <span>0%</span>
            </div>
          </div>

          {/* 12 Interactive Columns */}
          <div className="grid grid-cols-12 gap-2 sm:gap-4 h-64 sm:h-72 items-end pt-2 pb-2 relative z-10">
            {monthlyTrends.map((m) => {
              let val = 0;
              let tooltipVal = '';

              if (selectedMetric === 'commission') {
                val = Number(m.platformCommission) || 0;
                tooltipVal = `₹${val.toFixed(2)} (15% Cut)`;
              } else if (selectedMetric === 'revenue') {
                val = Number(m.revenue) || 0;
                tooltipVal = `₹${val.toFixed(2)} Gross GMV`;
              } else if (selectedMetric === 'payouts') {
                val = Number(m.partnerPayouts) || 0;
                tooltipVal = `₹${val.toFixed(2)} Partner Payout`;
              } else {
                val = Number(m.bookings) || 0;
                tooltipVal = `${val} Bookings`;
              }

              const max = currentConfig.maxVal || 1;
              const rawPct = (val / max) * 100;
              // Minimum bar height so user can see zero or non-zero bars clearly
              const heightPct = val > 0 ? Math.max(Math.round(rawPct), 10) : 4;
              const isHovered = hoveredMonth === m.month;

              return (
                <div
                  key={m.month}
                  onMouseEnter={() => setHoveredMonth(m.month)}
                  onMouseLeave={() => setHoveredMonth(null)}
                  className="flex flex-col items-center gap-2 h-full justify-end group relative cursor-pointer"
                >
                  {/* Floating Hover Tooltip Card */}
                  <div
                    className={`absolute -top-14 sm:-top-16 left-1/2 -translate-x-1/2 z-30 transition-all duration-200 pointer-events-none ${
                      isHovered ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
                    }`}
                  >
                    <div className="bg-slate-900/95 backdrop-blur-md border border-slate-700 text-white rounded-xl px-3 py-1.5 shadow-2xl text-center whitespace-nowrap space-y-0.5">
                      <div className="text-[10px] font-bold text-amber-400">{m.month}</div>
                      <div className="text-xs font-extrabold font-mono text-white">{tooltipVal}</div>
                      <div className="text-[9px] text-slate-400 flex items-center justify-center gap-2 pt-0.5 border-t border-slate-800">
                        <span>GMV: ₹{Number(m.revenue || 0).toFixed(0)}</span>
                        <span>•</span>
                        <span>{m.bookings || 0} bks</span>
                      </div>
                    </div>
                  </div>

                  {/* Visual Bar Track & Fill */}
                  <div className="w-full flex-1 max-w-[42px] bg-slate-950/60 rounded-t-xl border border-slate-800/80 group-hover:border-slate-600 transition-colors flex flex-col justify-end overflow-hidden p-0.5">
                    <div
                      style={{ height: `${heightPct}%` }}
                      className={`w-full rounded-t-lg bg-gradient-to-t ${currentConfig.barGradient} transition-all duration-700 relative overflow-hidden shadow-lg ${
                        isHovered ? 'brightness-125 scale-105' : ''
                      }`}
                    >
                      {/* Top highlight shine */}
                      <div className="absolute top-0 inset-x-0 h-1 bg-white/40" />
                    </div>
                  </div>

                  {/* Month Label */}
                  <span
                    className={`text-[11px] font-bold transition-colors ${
                      isHovered ? 'text-amber-400 font-extrabold' : 'text-slate-400 group-hover:text-white'
                    }`}
                  >
                    {m.month}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
        </div>
      </div>

      {/* Grid of 3 Visual Distribution Charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* 1. Booking Status Distribution with Interactive SVG Donut Chart */}
        <div className="p-6 rounded-3xl glass-panel border border-slate-800 space-y-5 flex flex-col justify-between">
          <div>
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <Activity className="w-4 h-4 text-purple-400" />
              Booking Status Distribution
            </h4>
            <p className="text-xs text-slate-400 mt-1">
              Proportional reservation states across all platform bookings
            </p>
          </div>

          {/* SVG Donut Visual */}
          <div className="flex items-center justify-center py-2">
            <div className="relative w-40 h-40 flex items-center justify-center">
              <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
                {/* Background Ring */}
                <circle cx="18" cy="18" r="15.915" fill="none" stroke="#1e293b" strokeWidth="3.5" />
                {/* Segments */}
                {donutData.segments.map((seg) => (
                  <circle
                    key={seg.status}
                    cx="18"
                    cy="18"
                    r="15.915"
                    fill="none"
                    stroke={seg.color}
                    strokeWidth="3.5"
                    strokeDasharray={seg.strokeDasharray}
                    strokeDashoffset={seg.strokeDashoffset}
                    className="transition-all duration-700 hover:opacity-80"
                  />
                ))}
              </svg>

              {/* Center Donut Label */}
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-2xl font-black text-white font-mono">{donutData.total}</span>
                <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Reservations</span>
              </div>
            </div>
          </div>

          {/* Legend Items with Status Bars */}
          <div className="space-y-2.5 pt-2 border-t border-slate-800">
            {donutData.segments.map((seg) => (
              <div key={seg.status} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="font-semibold text-slate-300 flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: seg.color }} />
                    {seg.status}
                  </span>
                  <span className="text-slate-400 font-mono">
                    {seg.count} ({seg.percentage}%)
                  </span>
                </div>
                <div className="w-full bg-slate-950 rounded-full h-1.5 overflow-hidden border border-slate-800">
                  <div
                    style={{ width: `${seg.percentage}%`, backgroundColor: seg.color }}
                    className="h-full rounded-full transition-all duration-500"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 2. Fleet Energy & Transmission Breakdown */}
        <div className="p-6 rounded-3xl glass-panel border border-slate-800 space-y-5 flex flex-col justify-between">
          <div>
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <Fuel className="w-4 h-4 text-sky-400" />
              Fleet Energy & Transmission
            </h4>
            <p className="text-xs text-slate-400 mt-1">
              Vehicle powertrain diversity and transmission architecture
            </p>
          </div>

          {/* Fuel Types Cards */}
          <div className="space-y-3">
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between">
              <span>Fuel Types</span>
              <Zap className="w-3.5 h-3.5 text-amber-400" />
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              {Object.entries(fuelDistribution).map(([fuel, count]) => {
                const totalCars = data?.totalVehiclesCount || 1;
                const pct = Math.round((Number(count) / totalCars) * 100);
                const isEv = fuel === 'ELECTRIC';
                const isHybrid = fuel === 'HYBRID';

                return (
                  <div
                    key={fuel}
                    className={`p-3 rounded-2xl bg-slate-950 border transition-all ${
                      isEv
                        ? 'border-emerald-500/30 hover:border-emerald-500/60'
                        : isHybrid
                        ? 'border-cyan-500/30 hover:border-cyan-500/60'
                        : 'border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px] text-slate-400 mb-1">
                      <span className="font-semibold text-slate-300">{fuel}</span>
                      <span className="font-mono text-amber-400 font-bold">{pct}%</span>
                    </div>
                    <p className="text-lg font-extrabold text-white font-mono">{count} cars</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Transmission Distribution Bar */}
          <div className="space-y-2.5 pt-3 border-t border-slate-800">
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between">
              <span>Transmission Split</span>
              <Layers className="w-3.5 h-3.5 text-sky-400" />
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              {Object.entries(transmissionDist).map(([trans, count]) => (
                <div key={trans} className="p-3 rounded-2xl bg-slate-950 border border-slate-800">
                  <span className="text-[10px] text-slate-400">{trans}</span>
                  <p className="text-base font-bold text-sky-400 font-mono mt-0.5">{count} Vehicles</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 3. Multi-City Geographic Distribution */}
        <div className="p-6 rounded-3xl glass-panel border border-slate-800 space-y-5 flex flex-col justify-between">
          <div>
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <MapPin className="w-4 h-4 text-rose-400" />
              Multi-City Garage Hubs
            </h4>
            <p className="text-xs text-slate-400 mt-1">
              Geographic footprint and regional market saturation
            </p>
          </div>

          {/* City Garage Hubs List */}
          <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
            {Object.entries(cityDistribution).map(([city, count]) => {
              const totalGarages = data?.totalGaragesCount || 1;
              const pct = Math.round((Number(count) / totalGarages) * 100);

              return (
                <div
                  key={city}
                  className="p-3 rounded-2xl bg-slate-950 border border-slate-800 hover:border-slate-700 transition-all space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center font-bold text-xs">
                        <MapPin className="w-3.5 h-3.5" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-white">{city}</p>
                        <p className="text-[10px] text-slate-400">Regional Partner Hub</p>
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-xs font-mono font-bold text-cyan-300">
                      {count} Garages
                    </span>
                  </div>

                  {/* Density percentage meter */}
                  <div className="w-full bg-slate-900 rounded-full h-1.5 overflow-hidden border border-slate-800">
                    <div
                      style={{ width: `${pct}%` }}
                      className="h-full bg-gradient-to-r from-rose-500 to-amber-400 rounded-full"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Platform Monetization Take-Rate Interactive Simulator */}
      <div className="p-6 sm:p-8 rounded-3xl glass-panel border border-emerald-500/30 bg-gradient-to-b from-slate-900 via-slate-900 to-emerald-950/20 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 flex items-center justify-center">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-base font-bold text-white flex items-center gap-2">
                Platform Take-Rate Revenue Simulator
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-semibold">
                  15% Take-Rate Model
                </span>
              </h4>
              <p className="text-xs text-slate-400">
                Adjust projected monthly gross rental volume (GMV) to calculate net platform profit and owner disbursements.
              </p>
            </div>
          </div>

          <div className="text-right">
            <span className="text-[11px] text-slate-400 uppercase font-semibold">Simulated GMV</span>
            <p className="text-2xl font-black text-cyan-300 font-mono">₹{targetGmv.toLocaleString()}</p>
          </div>
        </div>

        {/* Range Slider */}
        <div className="space-y-2">
          <input
            type="range"
            min="10000"
            max="500000"
            step="5000"
            value={targetGmv}
            onChange={(e) => setTargetGmv(Number(e.target.value))}
            className="w-full h-2 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-emerald-500 border border-slate-800"
          />
          <div className="flex justify-between text-[10px] text-slate-500 font-mono font-semibold">
            <span>₹10,000 / mo</span>
            <span>₹100,000 / mo</span>
            <span>₹250,000 / mo</span>
            <span>₹500,000 / mo</span>
          </div>
        </div>

        {/* Real-time Calculation Breakdown Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
          <div className="p-4 rounded-2xl bg-slate-950/80 border border-emerald-500/30 space-y-1">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span className="text-emerald-300 font-semibold flex items-center gap-1">
                <DollarSign className="w-3.5 h-3.5 text-emerald-400" /> Platform Revenue (15%)
              </span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold">15%</span>
            </div>
            <p className="text-2xl font-black text-emerald-400 font-mono">
              ₹{(targetGmv * 0.15).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
            <p className="text-[10px] text-slate-400">Net platform retention revenue</p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-950/80 border border-indigo-500/30 space-y-1">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span className="text-indigo-300 font-semibold flex items-center gap-1">
                <Building2 className="w-3.5 h-3.5 text-indigo-400" /> Partner Payouts (85%)
              </span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 font-bold">85%</span>
            </div>
            <p className="text-2xl font-black text-indigo-300 font-mono">
              ₹{(targetGmv * 0.85).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
            <p className="text-[10px] text-slate-400">Disbursed to partner rental garages</p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-950/80 border border-amber-500/30 space-y-1">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span className="text-amber-300 font-semibold flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Est. Net Gross Profit
              </span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold">~12.5%</span>
            </div>
            <p className="text-2xl font-black text-amber-400 font-mono">
              ₹{(targetGmv * 0.125).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
            <p className="text-[10px] text-slate-400">After payment gateway & support costs (~2.5%)</p>
          </div>
        </div>
      </div>
    </div>
  );
};
