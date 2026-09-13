import React, { useState, useEffect } from 'react';
import { adminApi } from '../../api';
import {
  Building2,
  CheckCircle,
  XCircle,
  AlertTriangle,
  MapPin,
  Mail,
  Phone,
  Search,
  Filter,
  Car,
  ShieldCheck,
  ShieldAlert,
} from 'lucide-react';

export const ManageGarages = () => {
  const [garages, setGarages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [actionLoading, setActionLoading] = useState(null);

  const fetchGarages = async () => {
    try {
      setLoading(true);
      const res = await adminApi.getGarages(statusFilter || undefined);
      if (res.success && res.data) {
        setGarages(res.data);
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch garages');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGarages();
  }, [statusFilter]);

  const handleUpdateStatus = async (garageId, newStatus) => {
    setActionLoading(garageId);
    try {
      await adminApi.updateGarageStatus(garageId, newStatus);
      await fetchGarages();
    } catch (err) {
      alert(err.message || 'Failed to update garage status');
    } finally {
      setActionLoading(null);
    }
  };

  const filteredGarages = garages.filter((g) => {
    const query = searchQuery.toLowerCase();
    const nameMatch = g.name?.toLowerCase().includes(query);
    const cityMatch = g.city?.toLowerCase().includes(query);
    const ownerMatch = g.ownerName?.toLowerCase().includes(query) || g.ownerEmail?.toLowerCase().includes(query);
    return nameMatch || cityMatch || ownerMatch;
  });

  const pendingCount = garages.filter((g) => g.status === 'PENDING').length;
  const approvedCount = garages.filter((g) => g.status === 'APPROVED').length;
  const suspendedCount = garages.filter((g) => g.status === 'SUSPENDED').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-amber-400 text-xs font-semibold tracking-wider uppercase mb-1">
            <Building2 className="w-4 h-4" />
            Partner Garage Management
          </div>
          <h1 className="text-3xl font-extrabold text-white">Rental Garages & Verification</h1>
          <p className="text-sm text-slate-400 mt-1">
            Review partner registration applications, verify shops, and manage multi-city fleet agencies.
          </p>
        </div>

        {/* Quick Stats Badges */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className="px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-bold flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5" />
            {pendingCount} Pending Verification
          </span>
          <span className="px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5" />
            {approvedCount} Verified
          </span>
          {suspendedCount > 0 && (
            <span className="px-3 py-1.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-bold flex items-center gap-1.5">
              <ShieldAlert className="w-3.5 h-3.5" />
              {suspendedCount} Suspended
            </span>
          )}
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-center justify-between p-4 rounded-2xl glass-panel border border-slate-800">
        <div className="relative w-full sm:w-96">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by garage name, city, or owner..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-950/80 border border-slate-700/80 rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Filter className="w-4 h-4 text-slate-400" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full sm:w-auto bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
          >
            <option value="">All Statuses</option>
            <option value="PENDING">Pending Review</option>
            <option value="APPROVED">Verified / Approved</option>
            <option value="REJECTED">Rejected</option>
            <option value="SUSPENDED">Suspended</option>
          </select>
        </div>
      </div>

      {/* Garages Table */}
      <div className="rounded-3xl glass-panel border border-slate-800 overflow-hidden">
        {loading ? (
          <div className="p-16 flex items-center justify-center">
            <div className="w-8 h-8 border-4 border-amber-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : filteredGarages.length === 0 ? (
          <div className="p-16 text-center text-slate-400 space-y-2">
            <Building2 className="w-10 h-10 text-slate-600 mx-auto" />
            <p className="text-sm font-semibold text-slate-300">No rental garages found</p>
            <p className="text-xs text-slate-500">Try adjusting your filter or search criteria.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="text-[11px] uppercase tracking-wider text-slate-400 bg-slate-950/80 border-b border-slate-800">
                <tr>
                  <th className="py-3.5 px-4">Garage Details</th>
                  <th className="py-3.5 px-4">Location & Address</th>
                  <th className="py-3.5 px-4">Owner & Contact</th>
                  <th className="py-3.5 px-4 text-center">Fleet Size</th>
                  <th className="py-3.5 px-4 text-center">Status</th>
                  <th className="py-3.5 px-4 text-right">Verification Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filteredGarages.map((g) => (
                  <tr key={g.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-sky-500/10 border border-sky-500/20 text-sky-400 flex items-center justify-center font-bold">
                          {g.name?.charAt(0) || 'G'}
                        </div>
                        <div>
                          <p className="font-bold text-white text-sm">{g.name}</p>
                          <p className="text-[10px] text-slate-500">ID: #{g.id}</p>
                        </div>
                      </div>
                    </td>

                    <td className="py-4 px-4">
                      <div className="space-y-0.5">
                        <p className="font-semibold text-cyan-300 flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-rose-400" />
                          {g.city}
                        </p>
                        <p className="text-[11px] text-slate-400 max-w-xs truncate">{g.address}</p>
                      </div>
                    </td>

                    <td className="py-4 px-4">
                      <div className="space-y-0.5">
                        <p className="text-white font-medium">{g.ownerName}</p>
                        <p className="text-[11px] text-slate-400 flex items-center gap-1">
                          <Mail className="w-3 h-3 text-slate-500" />
                          {g.ownerEmail}
                        </p>
                        {g.phone && (
                          <p className="text-[10px] text-slate-500 flex items-center gap-1">
                            <Phone className="w-3 h-3" />
                            {g.phone}
                          </p>
                        )}
                      </div>
                    </td>

                    <td className="py-4 px-4 text-center">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-xs font-semibold text-slate-200">
                        <Car className="w-3.5 h-3.5 text-sky-400" />
                        {g.totalCars || 0}
                      </span>
                    </td>

                    <td className="py-4 px-4 text-center">
                      <span
                        className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                          g.status === 'APPROVED'
                            ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                            : g.status === 'PENDING'
                            ? 'bg-amber-500/15 text-amber-400 border-amber-500/30'
                            : g.status === 'SUSPENDED'
                            ? 'bg-rose-500/15 text-rose-400 border-rose-500/30'
                            : 'bg-slate-800 text-slate-400 border-slate-700'
                        }`}
                      >
                        {g.status}
                      </span>
                    </td>

                    <td className="py-4 px-4 text-right">
                      {g.status === 'PENDING' ? (
                        <div className="inline-flex items-center gap-2">
                          <button
                            onClick={() => handleUpdateStatus(g.id, 'APPROVED')}
                            disabled={actionLoading === g.id}
                            className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-xl text-xs flex items-center gap-1 shadow-md shadow-emerald-600/20 transition-all"
                          >
                            <CheckCircle className="w-3.5 h-3.5" />
                            Verify & Approve
                          </button>
                          <button
                            onClick={() => handleUpdateStatus(g.id, 'REJECTED')}
                            disabled={actionLoading === g.id}
                            className="px-3 py-1.5 bg-rose-600/80 hover:bg-rose-600 text-white font-semibold rounded-xl text-xs flex items-center gap-1 transition-all"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            Reject
                          </button>
                        </div>
                      ) : g.status === 'APPROVED' ? (
                        <button
                          onClick={() => handleUpdateStatus(g.id, 'SUSPENDED')}
                          disabled={actionLoading === g.id}
                          className="px-3 py-1.5 bg-slate-800 hover:bg-rose-500/20 text-slate-300 hover:text-rose-400 border border-slate-700 hover:border-rose-500/30 font-semibold rounded-xl text-xs transition-all"
                        >
                          Suspend Garage
                        </button>
                      ) : (
                        <button
                          onClick={() => handleUpdateStatus(g.id, 'APPROVED')}
                          disabled={actionLoading === g.id}
                          className="px-3 py-1.5 bg-emerald-600/80 hover:bg-emerald-500 text-white font-semibold rounded-xl text-xs transition-all"
                        >
                          Re-Activate
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
