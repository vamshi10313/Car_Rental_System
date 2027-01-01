import React, { useState, useEffect, useCallback } from 'react';
import { adminApi } from '../../api';
import { Pagination } from '../../components/Pagination';
import { ReasonModal } from '../../components/ReasonModal';
import {
  Users,
  Search,
  Filter,
  Shield,
  Building2,
  UserCheck,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Ban,
  CheckCircle2,
} from 'lucide-react';

export const ManageUsers = () => {
  const [users, setUsers] = useState([]);
  const [pageInfo, setPageInfo] = useState({ page: 0, totalPages: 0, totalElements: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [blockedFilter, setBlockedFilter] = useState('');
  const [page, setPage] = useState(0);
  const [blockTarget, setBlockTarget] = useState(null);

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const res = await adminApi.getAllUsers({
        search: searchQuery.trim() || undefined,
        role: roleFilter || undefined,
        blocked: blockedFilter === '' ? undefined : blockedFilter === 'true',
        page,
        size: 10,
      });
      if (res.success && res.data) {
        setUsers(res.data.content || []);
        setPageInfo({
          page: res.data.page ?? 0,
          totalPages: res.data.totalPages ?? 0,
          totalElements: res.data.totalElements ?? 0,
        });
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch platform users');
    } finally {
      setLoading(false);
    }
  }, [searchQuery, roleFilter, blockedFilter, page]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchUsers();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchUsers]);

  const handleConfirmBlock = async (reason) => {
    if (!blockTarget) return;
    const res = await adminApi.blockUser(blockTarget.id, reason);
    if (res.success) {
      setFeedback(`Blocked user ${blockTarget.email}. Existing sessions invalidated.`);
      fetchUsers();
    }
  };

  const handleUnblock = async (u) => {
    try {
      const res = await adminApi.unblockUser(u.id);
      if (res.success) {
        setFeedback(`Unblocked user ${u.email}.`);
        fetchUsers();
      }
    } catch (err) {
      setError(err.message || 'Failed to unblock user');
    }
  };

  const getRoleBadge = (role) => {
    const r = String(role || '').toUpperCase();
    if (r.includes('ADMIN')) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-400 border border-amber-500/30">
          <Shield className="w-3 h-3" />
          ADMINISTRATOR
        </span>
      );
    }
    if (r.includes('OWNER')) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-purple-500/15 text-purple-400 border border-purple-500/30">
          <Building2 className="w-3 h-3" />
          GARAGE OWNER
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-sky-500/15 text-sky-400 border border-sky-500/30">
        <UserCheck className="w-3 h-3" />
        CUSTOMER
      </span>
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-amber-400 text-xs font-semibold tracking-wider uppercase mb-1">
            <Users className="w-4 h-4" />
            User Identity Governance
          </div>
          <h1 className="text-3xl font-extrabold text-white">Registered Accounts & Access Control</h1>
          <p className="text-sm text-slate-400 mt-1">
            Search, audit, block, and unblock customer and garage owner accounts across the platform.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <span className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 text-xs font-bold">
            Matching Accounts: {pageInfo.totalElements}
          </span>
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

      <div className="flex flex-col lg:flex-row gap-3 items-center justify-between p-4 rounded-2xl glass-panel border border-slate-800">
        <div className="relative w-full lg:w-96">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by name, email, or phone..."
            value={searchQuery}
            onChange={(e) => {
              setPage(0);
              setSearchQuery(e.target.value);
            }}
            className="w-full bg-slate-950/80 border border-slate-700/80 rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
          <Filter className="w-4 h-4 text-slate-400" />
          <select
            value={roleFilter}
            onChange={(e) => {
              setPage(0);
              setRoleFilter(e.target.value);
            }}
            className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
          >
            <option value="">All Roles</option>
            <option value="ROLE_CUSTOMER">Customers Only</option>
            <option value="ROLE_GARAGE_OWNER">Garage Owners Only</option>
            <option value="ROLE_ADMIN">Administrators Only</option>
          </select>

          <select
            value={blockedFilter}
            onChange={(e) => {
              setPage(0);
              setBlockedFilter(e.target.value);
            }}
            className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
          >
            <option value="">All Account States</option>
            <option value="false">Active Only</option>
            <option value="true">Blocked Only</option>
          </select>
        </div>
      </div>

      <div className="rounded-3xl glass-panel border border-slate-800 overflow-hidden">
        {loading ? (
          <div className="p-16 flex items-center justify-center">
            <div className="w-8 h-8 border-4 border-amber-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : users.length === 0 ? (
          <div className="p-16 text-center text-slate-400 space-y-2">
            <Users className="w-10 h-10 text-slate-600 mx-auto" />
            <p className="text-sm font-semibold text-slate-300">No users found</p>
            <p className="text-xs text-slate-500">Try modifying your search or filters.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="text-[11px] uppercase tracking-wider text-slate-400 bg-slate-950/80 border-b border-slate-800">
                <tr>
                  <th className="py-3.5 px-4">User</th>
                  <th className="py-3.5 px-4">Contact</th>
                  <th className="py-3.5 px-4">Role & Status</th>
                  <th className="py-3.5 px-4">Location / Registered</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {users.map((u) => {
                  const isAdminAccount = String(u.role || '').toUpperCase().includes('ADMIN');
                  return (
                    <tr key={u.id} className="hover:bg-slate-800/30 transition-colors">
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-9 h-9 rounded-xl text-white flex items-center justify-center font-bold text-xs shadow ${
                              isAdminAccount
                                ? 'bg-gradient-to-tr from-amber-600 to-orange-500 border border-amber-400/40'
                                : String(u.role).includes('OWNER')
                                ? 'bg-gradient-to-tr from-purple-600 to-indigo-500 border border-purple-400/40'
                                : 'bg-gradient-to-tr from-sky-600 to-cyan-500 border border-sky-400/40'
                            }`}
                          >
                            {u.name?.charAt(0) || 'U'}
                          </div>
                          <div>
                            <p className="font-bold text-white">{u.name}</p>
                            <p className="text-[10px] text-slate-500 font-mono">UID #{u.id}</p>
                          </div>
                        </div>
                      </td>

                      <td className="py-4 px-4">
                        <div className="space-y-0.5">
                          <p className="text-slate-200 flex items-center gap-1.5 font-medium">
                            <Mail className="w-3.5 h-3.5 text-sky-400" />
                            {u.email}
                          </p>
                          {u.phone && (
                            <p className="text-[11px] text-slate-400 flex items-center gap-1.5">
                              <Phone className="w-3 h-3 text-slate-500" />
                              {u.phone}
                            </p>
                          )}
                        </div>
                      </td>

                      <td className="py-4 px-4 space-y-1.5">
                        <div>{getRoleBadge(u.role)}</div>
                        {u.blocked ? (
                          <div>
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/15 text-rose-400 border border-rose-500/30">
                              <Ban className="w-2.5 h-2.5" />
                              BLOCKED
                            </span>
                            {u.blockReason && (
                              <p className="text-[10px] text-rose-300/80 mt-0.5 max-w-xs">{u.blockReason}</p>
                            )}
                          </div>
                        ) : (
                          <div>
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                              ACTIVE
                            </span>
                          </div>
                        )}
                      </td>

                      <td className="py-4 px-4 text-slate-400 space-y-1">
                        {u.address ? (
                          <span className="flex items-center gap-1 truncate max-w-xs">
                            <MapPin className="w-3.5 h-3.5 text-rose-400 flex-shrink-0" />
                            {u.address}
                          </span>
                        ) : (
                          <span className="text-slate-600 italic">Not provided</span>
                        )}
                        {u.createdAt && (
                          <p className="text-[10px] text-slate-500 font-mono flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {new Date(u.createdAt).toLocaleDateString()}
                          </p>
                        )}
                      </td>

                      <td className="py-4 px-4 text-right">
                        {isAdminAccount ? (
                          <span className="text-[11px] text-slate-500 italic">Protected Admin</span>
                        ) : u.blocked ? (
                          <button
                            type="button"
                            onClick={() => handleUnblock(u)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 font-semibold text-xs transition-colors"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Unblock
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setBlockTarget(u)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-300 font-semibold text-xs transition-colors"
                          >
                            <Ban className="w-3.5 h-3.5" />
                            Block
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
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
        isOpen={Boolean(blockTarget)}
        title={`Block ${blockTarget?.name || 'User'}`}
        subtitle={`Email: ${blockTarget?.email || ''} • Immediately revokes login & hides owner garages`}
        confirmLabel="Block Account"
        confirmTone="danger"
        placeholder="Reason for blocking (e.g. Fraudulent activity, unsafe vehicle reports)..."
        onClose={() => setBlockTarget(null)}
        onConfirm={handleConfirmBlock}
      />
    </div>
  );
};
