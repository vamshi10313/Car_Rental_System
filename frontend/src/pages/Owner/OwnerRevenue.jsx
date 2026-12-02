import React, { useState, useEffect } from 'react';
import {
  DollarSign, TrendingUp, CreditCard, ShieldCheck, ArrowUpRight,
  Car, Calendar, AlertTriangle, RefreshCw, Layers, PieChart,
  HelpCircle, Download
} from 'lucide-react';
import { ownerApi } from '../../api';

export function OwnerRevenue() {
  const [revenueData, setRevenueData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchRevenue = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await ownerApi.getMyRevenue();
      const data = res?.data !== undefined ? res.data : res;
      setRevenueData(data);
    } catch (err) {
      console.error('Failed to load revenue data:', err);
      setError(err.message || 'Failed to load financial ledger.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRevenue();
  }, []);

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(val || 0);
  };

  const grossRevenue = Number(revenueData?.grossRevenue ?? revenueData?.totalRevenue ?? 0);
  const platformFee = Number(revenueData?.platformFee ?? grossRevenue * 0.15);
  const netEarnings = Number(revenueData?.netEarnings ?? grossRevenue * 0.85);
  const monthlyRevenue = Number(revenueData?.monthlyRevenue ?? 0);
  const weeklyRevenue = Number(revenueData?.weeklyRevenue ?? 0);
  const carRevenues = revenueData?.carRevenueList || revenueData?.carRevenues || revenueData?.perCarLedger || [];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-slate-900 via-indigo-950/50 to-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-indigo-500/10 border border-indigo-500/20 rounded-xl text-indigo-400">
            <DollarSign className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white tracking-tight">Financial Revenue & Settlements</h1>
            <p className="text-sm text-slate-400 mt-0.5">
              Transparent partner earnings ledger, commission breakdown, and per-vehicle profit rankings
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchRevenue}
            disabled={loading}
            className="p-2.5 bg-slate-800/80 hover:bg-slate-700 text-slate-300 rounded-xl border border-slate-700 transition"
            title="Refresh Revenue"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Revenue Structure Notice */}
      <div className="bg-indigo-950/30 border border-indigo-500/20 p-4 rounded-xl flex items-start gap-3 text-xs text-indigo-200">
        <ShieldCheck className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
        <div>
          <strong className="text-white block mb-0.5">Partner Settlement Policy</strong>
          Garage owners retain <strong className="text-emerald-300">85% of gross reservation fees</strong>. A standard 15% platform fee covers payment processing, driver verification, insurance escrow, and 24/7 roadside assistance dispatch.
        </div>
      </div>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Net Settlement (Main Hero) */}
        <div className="bg-gradient-to-br from-slate-900 to-indigo-950/60 border border-indigo-500/30 p-6 rounded-2xl shadow-xl backdrop-blur-md relative overflow-hidden">
          <div className="absolute top-0 right-0 p-6 opacity-10">
            <DollarSign className="w-28 h-28 text-indigo-400" />
          </div>
          <div className="flex items-center justify-between text-xs font-bold text-emerald-400 uppercase tracking-wider mb-2">
            <span>Net Partner Earnings (85%)</span>
            <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px]">
              Available / Settled
            </span>
          </div>
          <p className="text-3xl font-extrabold text-white tracking-tight">{formatCurrency(netEarnings)}</p>
          <p className="text-xs text-slate-400 mt-2">
            Total accumulated net profits deposited into your settlement balance.
          </p>
        </div>

        {/* Gross Customer GMV */}
        <div className="bg-slate-900/80 border border-slate-800 p-6 rounded-2xl backdrop-blur-md">
          <div className="flex items-center justify-between text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
            <span>Gross Platform Volume</span>
            <TrendingUp className="w-4 h-4 text-indigo-400" />
          </div>
          <p className="text-3xl font-extrabold text-white tracking-tight">{formatCurrency(grossRevenue)}</p>
          <div className="flex items-center justify-between text-xs text-slate-400 mt-2">
            <span>Platform Service Fee (15%):</span>
            <span className="font-semibold text-rose-400">-{formatCurrency(platformFee)}</span>
          </div>
        </div>

        {/* Monthly & Weekly Velocity */}
        <div className="bg-slate-900/80 border border-slate-800 p-6 rounded-2xl backdrop-blur-md flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
              <span>Earnings Velocity</span>
              <Calendar className="w-4 h-4 text-amber-400" />
            </div>
            <div className="space-y-2 mt-1">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">This Month:</span>
                <span className="text-base font-bold text-white">{formatCurrency(monthlyRevenue)}</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">Last 7 Days:</span>
                <span className="text-base font-bold text-indigo-300">{formatCurrency(weeklyRevenue)}</span>
              </div>
            </div>
          </div>
          <div className="pt-2 border-t border-slate-800/80 text-[11px] text-slate-500">
            Real-time calculation from verified completed rentals
          </div>
        </div>
      </div>

      {/* Vehicle Revenue Breakdown Table */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl shadow-xl backdrop-blur-md overflow-hidden">
        <div className="p-6 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-500/10 border border-indigo-500/20 rounded-xl text-indigo-400">
              <Car className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">Revenue by Vehicle</h2>
              <p className="text-xs text-slate-400">Performance rankings and earnings per fleet asset</p>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="p-6 space-y-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-12 bg-slate-800/50 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : error ? (
          <div className="p-8 text-center text-rose-300">
            <AlertTriangle className="w-8 h-8 mx-auto mb-2 text-rose-400" />
            <p className="text-sm">{error}</p>
          </div>
        ) : carRevenues.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            <Car className="w-10 h-10 mx-auto mb-2 text-slate-600" />
            <p className="text-sm font-semibold text-white">No vehicle revenue history recorded yet</p>
            <p className="text-xs text-slate-500 mt-1">Earnings will populate here once reservations are completed.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/60 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800">
                <tr>
                  <th className="py-3.5 px-6">Vehicle Asset</th>
                  <th className="py-3.5 px-6">Completed Bookings</th>
                  <th className="py-3.5 px-6">Gross Volume</th>
                  <th className="py-3.5 px-6">Platform Fee (15%)</th>
                  <th className="py-3.5 px-6 text-right">Net Owner Settlement</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {carRevenues.map((item, idx) => {
                  const gross = Number(item.grossRevenue ?? item.totalEarnings ?? 0);
                  const fee = gross * 0.15;
                  const net = Number(item.netEarnings ?? (gross * 0.85));

                  return (
                    <tr key={idx} className="hover:bg-slate-800/30 transition-colors">
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 font-bold">
                            #{idx + 1}
                          </div>
                          <div>
                            <span className="font-bold text-white text-sm block">
                              {item.brandName || item.carBrand || ''} {item.carName || item.carModel || ''}
                            </span>
                            <span className="text-[11px] font-mono text-slate-400">
                              {item.registrationNumber || item.licensePlate || item.plateNumber || 'ID: ' + (item.carId || item.id || idx + 1)}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-6 text-slate-300 font-medium">
                        {item.completedBookings ?? item.bookingCount ?? item.totalTrips ?? 0} trips
                      </td>
                      <td className="py-4 px-6 text-slate-300">
                        {formatCurrency(gross)}
                      </td>
                      <td className="py-4 px-6 text-rose-400">
                        -{formatCurrency(fee)}
                      </td>
                      <td className="py-4 px-6 text-right font-bold text-emerald-400 text-sm">
                        {formatCurrency(net)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default OwnerRevenue;
