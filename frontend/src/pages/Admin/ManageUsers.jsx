import React, { useState, useEffect } from 'react';
import { adminApi } from '../../api';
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
} from 'lucide-react';

export const ManageUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('');

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await adminApi.getAllUsers();
      if (res.success && res.data) {
        setUsers(res.data);
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch platform users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const filteredUsers = users.filter((u) => {
    const query = searchQuery.toLowerCase();
    const matchesSearch =
      u.name?.toLowerCase().includes(query) ||
      u.email?.toLowerCase().includes(query) ||
      u.phone?.toLowerCase().includes(query);
    const uRole = String(u.role || '').toUpperCase();
    const matchesRole = !roleFilter || uRole.includes(roleFilter);
    return matchesSearch && matchesRole;
  });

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

  const adminCount = users.filter((u) => String(u.role || '').toUpperCase().includes('ADMIN')).length;
  const ownerCount = users.filter((u) => String(u.role || '').toUpperCase().includes('OWNER')).length;
  const customerCount = users.filter((u) => String(u.role || '').toUpperCase().includes('CUSTOMER')).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-amber-400 text-xs font-semibold tracking-wider uppercase mb-1">
            <Users className="w-4 h-4" />
            User Identity Governance
          </div>
          <h1 className="text-3xl font-extrabold text-white">Registered Accounts & Roles</h1>
          <p className="text-sm text-slate-400 mt-1">
            Overview of all registered platform accounts with role-based access assignments.
          </p>
        </div>

        {/* Quick Stats */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 text-xs font-bold">
            Total: {users.length}
          </span>
          <span className="px-3 py-1.5 rounded-xl bg-purple-500/10 border border-purple-500/30 text-purple-400 text-xs font-bold">
            {ownerCount} Garage Owners
          </span>
          <span className="px-3 py-1.5 rounded-xl bg-sky-500/10 border border-sky-500/30 text-sky-400 text-xs font-bold">
            {customerCount} Customers
          </span>
          <span className="px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-bold">
            {adminCount} Admins
          </span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-center justify-between p-4 rounded-2xl glass-panel border border-slate-800">
        <div className="relative w-full sm:w-96">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by name, email, or phone..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-950/80 border border-slate-700/80 rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Filter className="w-4 h-4 text-slate-400" />
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="w-full sm:w-auto bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
          >
            <option value="">All Roles</option>
            <option value="CUSTOMER">Customers Only</option>
            <option value="GARAGE_OWNER">Garage Owners Only</option>
            <option value="ADMIN">Administrators Only</option>
          </select>
        </div>
      </div>

      {/* Users Table */}
      <div className="rounded-3xl glass-panel border border-slate-800 overflow-hidden">
        {loading ? (
          <div className="p-16 flex items-center justify-center">
            <div className="w-8 h-8 border-4 border-amber-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="p-16 text-center text-slate-400 space-y-2">
            <Users className="w-10 h-10 text-slate-600 mx-auto" />
            <p className="text-sm font-semibold text-slate-300">No users found</p>
            <p className="text-xs text-slate-500">Try modifying your search or role filter.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="text-[11px] uppercase tracking-wider text-slate-400 bg-slate-950/80 border-b border-slate-800">
                <tr>
                  <th className="py-3.5 px-4">User</th>
                  <th className="py-3.5 px-4">Contact Information</th>
                  <th className="py-3.5 px-4">Assigned Role</th>
                  <th className="py-3.5 px-4">Address / Location</th>
                  <th className="py-3.5 px-4 text-right">Registration Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filteredUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-9 h-9 rounded-xl text-white flex items-center justify-center font-bold text-xs shadow ${
                            String(u.role).includes('ADMIN')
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

                    <td className="py-4 px-4">{getRoleBadge(u.role)}</td>

                    <td className="py-4 px-4 text-slate-400">
                      {u.address ? (
                        <span className="flex items-center gap-1 truncate max-w-xs">
                          <MapPin className="w-3.5 h-3.5 text-rose-400 flex-shrink-0" />
                          {u.address}
                        </span>
                      ) : (
                        <span className="text-slate-600 italic">Not provided</span>
                      )}
                    </td>

                    <td className="py-4 px-4 text-right text-slate-400 font-mono">
                      {u.createdAt ? (
                        <span className="inline-flex items-center gap-1 text-[11px]">
                          <Calendar className="w-3 h-3 text-slate-500" />
                          {new Date(u.createdAt).toLocaleDateString()}
                        </span>
                      ) : (
                        '—'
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
