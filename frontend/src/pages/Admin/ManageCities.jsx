import React, { useState, useEffect, useCallback } from 'react';
import { adminApi } from '../../api';
import { Pagination } from '../../components/Pagination';
import { ConfirmDialog } from '../../components/owner/ConfirmDialog';
import { MapPin, Plus, Edit2, Trash2, Power, Search, X } from 'lucide-react';

export const ManageCities = () => {
  const [cities, setCities] = useState([]);
  const [pageInfo, setPageInfo] = useState({ page: 0, totalPages: 0, totalElements: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState('');
  const [page, setPage] = useState(0);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCity, setEditingCity] = useState(null);
  const [formData, setFormData] = useState({ name: '', state: '', country: 'India', active: true });
  const [saving, setSaving] = useState(false);
  const [cityToDelete, setCityToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchCities = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await adminApi.getCities({
        search: search.trim() || undefined,
        active: activeFilter === '' ? undefined : activeFilter === 'true',
        page,
        size: 10,
      });
      if (res.success && res.data) {
        setCities(res.data.content || []);
        setPageInfo({
          page: res.data.page ?? 0,
          totalPages: res.data.totalPages ?? 0,
          totalElements: res.data.totalElements ?? 0,
        });
      }
    } catch (err) {
      setError(err.message || 'Failed to load operating cities');
    } finally {
      setLoading(false);
    }
  }, [search, activeFilter, page]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchCities();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchCities]);

  const openAdd = () => {
    setEditingCity(null);
    setFormData({ name: '', state: '', country: 'India', active: true });
    setIsModalOpen(true);
  };

  const openEdit = (city) => {
    setEditingCity(city);
    setFormData({
      name: city.name || '',
      state: city.state || '',
      country: city.country || 'India',
      active: Boolean(city.active),
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      if (editingCity) {
        await adminApi.updateCity(editingCity.id, formData);
        setFeedback(`Updated city "${formData.name}".`);
      } else {
        await adminApi.createCity(formData);
        setFeedback(`Added city "${formData.name}".`);
      }
      setIsModalOpen(false);
      fetchCities();
    } catch (err) {
      setError(err.message || 'Failed to save city');
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (city) => {
    try {
      await adminApi.toggleCity(city.id);
      setFeedback(`Updated "${city.name}" status.`);
      fetchCities();
    } catch (err) {
      setError(err.message || 'Failed to toggle city status');
    }
  };

  const handleDelete = (city) => {
    setCityToDelete(city);
  };

  const confirmDeleteCity = async () => {
    if (!cityToDelete) return;
    setDeleting(true);
    try {
      await adminApi.deleteCity(cityToDelete.id);
      setFeedback(`Deleted city "${cityToDelete.name}".`);
      setCityToDelete(null);
      fetchCities();
    } catch (err) {
      setError(err.message || 'Failed to delete city');
      setCityToDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-amber-400 text-xs font-semibold tracking-wider uppercase mb-1">
            <MapPin className="w-4 h-4" />
            Geographic Expansion Governance
          </div>
          <h1 className="text-3xl font-extrabold text-white">Supported Operating Cities</h1>
          <p className="text-sm text-slate-400 mt-1">
            Control which cities partner garages may register in and customers can browse.
          </p>
        </div>

        <button
          type="button"
          onClick={openAdd}
          className="px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl shadow-lg shadow-amber-500/20 flex items-center gap-2 self-start"
        >
          <Plus className="w-4 h-4" />
          Add Operating City
        </button>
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
            placeholder="Search by city, state, or country..."
            className="w-full pl-10 pr-4 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
          />
        </div>

        <select
          value={activeFilter}
          onChange={(e) => {
            setPage(0);
            setActiveFilter(e.target.value);
          }}
          className="w-full sm:w-auto bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
        >
          <option value="">All City States</option>
          <option value="true">Active Only</option>
          <option value="false">Inactive Only</option>
        </select>
      </div>

      <div className="rounded-3xl glass-panel border border-slate-800 overflow-hidden">
        {loading ? (
          <div className="py-16 flex justify-center">
            <div className="w-8 h-8 border-4 border-amber-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="text-[11px] uppercase tracking-wider text-slate-400 bg-slate-950/80 border-b border-slate-800">
                <tr>
                  <th className="py-3.5 px-4">City Name</th>
                  <th className="py-3.5 px-4">State</th>
                  <th className="py-3.5 px-4">Country</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {cities.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="py-12 text-center text-slate-500">
                      No cities found.
                    </td>
                  </tr>
                ) : (
                  cities.map((c) => (
                    <tr key={c.id} className="hover:bg-slate-800/30 transition-colors">
                      <td className="py-4 px-4 font-bold text-white text-sm">{c.name}</td>
                      <td className="py-4 px-4 text-slate-300">{c.state || '—'}</td>
                      <td className="py-4 px-4 text-slate-400">{c.country || 'India'}</td>
                      <td className="py-4 px-4">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                            c.active
                              ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                              : 'bg-slate-800 text-slate-400 border-slate-700'
                          }`}
                        >
                          {c.active ? 'ACTIVE' : 'DISABLED'}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleToggle(c)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-amber-300 hover:bg-amber-500/10 transition-colors"
                            title={c.active ? 'Disable City' : 'Enable City'}
                          >
                            <Power className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEdit(c)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                            title="Edit City"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(c)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                            title="Delete City"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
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

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-slate-900 border border-slate-800 p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white">
                {editingCity ? `Edit City: ${editingCity.name}` : 'Add Operating City'}
              </h3>
              <button type="button" onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-300 mb-1">City Name *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Hyderabad"
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-300 mb-1">State / Region</label>
                <input
                  type="text"
                  value={formData.state}
                  onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                  placeholder="e.g. Telangana"
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-300 mb-1">Country</label>
                <input
                  type="text"
                  value={formData.country}
                  onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                />
              </div>
              <label className="flex items-center gap-2 text-slate-300 pt-1">
                <input
                  type="checkbox"
                  checked={formData.active}
                  onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
                />
                <span>Active for new garage registrations and public search</span>
              </label>
              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold"
                >
                  {saving ? 'Saving...' : 'Save City'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(cityToDelete)}
        title="Delete Operating City"
        message={`Are you sure you want to delete "${cityToDelete?.name || ''}"? This cannot be undone if no active garages depend on it.`}
        confirmText="Delete City"
        confirmVariant="danger"
        isLoading={deleting}
        onConfirm={confirmDeleteCity}
        onCancel={() => setCityToDelete(null)}
      />
    </div>
  );
};
