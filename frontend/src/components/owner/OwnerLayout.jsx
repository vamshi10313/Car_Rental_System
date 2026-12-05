import React, { useState, useEffect } from 'react';
import { Outlet, NavLink, useLocation } from 'react-router-dom';
import { ownerApi } from '../../api';
import { OwnerSidebar } from './OwnerSidebar';
import {
  Menu,
  X,
  Plus,
  Building2,
  Bell,
  ShieldCheck,
  Clock,
  AlertCircle,
} from 'lucide-react';

export const OwnerLayout = () => {
  const location = useLocation();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [garage, setGarage] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchLayoutData = async () => {
    try {
      const [garageRes, statsRes] = await Promise.all([
        ownerApi.getGarage(),
        ownerApi.getDashboardStats(),
      ]);

      if (garageRes.success && garageRes.data) {
        setGarage(garageRes.data);
      }
      if (statsRes.success && statsRes.data) {
        setStats(statsRes.data);
      }
    } catch (err) {
      console.error('Failed to load owner layout metadata:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLayoutData();
  }, [location.pathname]);

  const getStatusBadge = () => {
    const status = garage?.status || 'UNREGISTERED';
    if (status === 'APPROVED' || status === 'VERIFIED') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
          <ShieldCheck className="w-3.5 h-3.5" /> Garage Verified
        </span>
      );
    }
    if (status === 'PENDING') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-500/15 text-amber-400 border border-amber-500/30">
          <Clock className="w-3.5 h-3.5" /> Awaiting Admin Approval
        </span>
      );
    }
    if (status === 'SUSPENDED') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-rose-500/20 text-rose-300 border border-rose-500/40">
          <AlertCircle className="w-3.5 h-3.5" /> Garage Suspended
        </span>
      );
    }
    if (status === 'REJECTED') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-rose-500/15 text-rose-400 border border-rose-500/30">
          <AlertCircle className="w-3.5 h-3.5" /> Verification Rejected
        </span>
      );
    }
    return (
      <NavLink
        to="/owner/garage"
        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-purple-500/20 text-purple-300 border border-purple-500/30 hover:bg-purple-500/30 transition-colors"
      >
        <Building2 className="w-3.5 h-3.5" /> Register Garage
      </NavLink>
    );
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col lg:flex-row">
      {/* Persistent Owner Sidebar */}
      <OwnerSidebar
        garage={garage}
        pendingBookingsCount={stats?.pendingBookings || 0}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
        {/* Owner Portal Top Navigation Header */}
        <header className="sticky top-0 z-30 h-16 bg-slate-950/80 backdrop-blur-xl border-b border-slate-800/80 px-4 sm:px-6 flex items-center justify-between gap-4">
          {/* Left: Mobile Toggle & Shop Title */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white lg:hidden"
            >
              {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            <div className="flex items-center gap-2.5">
              <span className="text-sm sm:text-base font-extrabold text-white hidden sm:inline">
                {garage?.name || 'Owner Dashboard'}
              </span>
              {getStatusBadge()}
            </div>
          </div>

          {/* Right: Actions, Notifications */}
          <div className="flex items-center gap-3">
            {garage?.status !== 'SUSPENDED' && (
              <NavLink
                to="/owner/cars"
                className="px-3 py-1.5 rounded-xl text-xs font-bold bg-purple-600 hover:bg-purple-500 text-white flex items-center gap-1.5 shadow-md shadow-purple-600/20 transition-all"
              >
                <Plus className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Manage Fleet</span>
                <span className="sm:hidden">Cars</span>
              </NavLink>
            )}

            {stats?.pendingBookings > 0 && (
              <NavLink
                to="/owner/bookings"
                className="relative p-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 hover:bg-amber-500/20 transition-colors"
                title={`${stats.pendingBookings} pending booking requests requiring your approval`}
              >
                <Bell className="w-4 h-4" />
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-amber-400 rounded-full animate-ping" />
              </NavLink>
            )}
          </div>
        </header>

        {/* Dynamic Nested Page Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
          {garage?.status === 'SUSPENDED' && (
            <div className="p-4 rounded-2xl bg-rose-950/60 border border-rose-500/40 text-rose-200 flex items-start gap-3 shadow-lg">
              <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
              <div className="text-xs space-y-0.5">
                <p className="font-bold text-rose-300 uppercase tracking-wider">Garage Account Suspended</p>
                <p className="text-rose-200/90">
                  Your garage has been suspended by platform administration. Your vehicles are hidden from customers, and adding/editing fleet vehicles or approving new bookings is disabled until an administrator restores your garage.
                </p>
              </div>
            </div>
          )}
          <Outlet context={{ garage, stats, refreshLayout: fetchLayoutData }} />
        </main>
      </div>
    </div>
  );
};

export default OwnerLayout;
