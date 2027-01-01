import React, { useState, useEffect, useCallback } from 'react';
import { adminApi } from '../../api';
import { ConfirmDialog } from '../../components/owner/ConfirmDialog';
import { Pagination } from '../../components/Pagination';
import { Sparkles, Plus, Edit2, Trash2, Globe, AlertCircle, Search, X } from 'lucide-react';

export const ManageBrands = () => {
  const [brands, setBrands] = useState([]);
  const [pageInfo, setPageInfo] = useState({ page: 0, totalPages: 0, totalElements: 0 });
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBrand, setEditingBrand] = useState(null);
  const [formData, setFormData] = useState({ name: '', logoUrl: '', country: '' });
  const [error, setError] = useState('');
  const [formLoading, setFormLoading] = useState(false);
  const [brandToDelete, setBrandToDelete] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const fetchBrands = useCallback(async () => {
    setPageError('');
    setLoading(true);
    try {
      const res = await adminApi.getAdminBrands({
        search: search.trim() || undefined,
        page,
        size: 12,
      });
      if (res.success && res.data) {
        setBrands(res.data.content || []);
        setPageInfo({
          page: res.data.page ?? 0,
          totalPages: res.data.totalPages ?? 0,
          totalElements: res.data.totalElements ?? 0,
        });
      }
    } catch (err) {
      console.error('Failed to load brands:', err);
      setPageError(err.message || 'Failed to load car brands.');
    } finally {
      setLoading(false);
    }
  }, [search, page]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchBrands();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchBrands]);

  useEffect(() => {
    if (!isModalOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isModalOpen]);

  const handleOpenAdd = () => {
    setEditingBrand(null);
    setFormData({ name: '', logoUrl: '', country: '' });
    setError('');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (brand) => {
    setEditingBrand(brand);
    setFormData({
      name: brand.name,
      logoUrl: brand.logoUrl || '',
      country: brand.country || '',
    });
    setError('');
    setIsModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!brandToDelete) return;
    setDeleteLoading(true);
    setPageError('');
    try {
      await adminApi.deleteBrand(brandToDelete.id);
      setBrands((prev) => prev.filter((b) => b.id !== brandToDelete.id));
      setBrandToDelete(null);
    } catch (err) {
      setPageError(err.message || 'Failed to delete brand');
      setBrandToDelete(null);
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormLoading(true);
    setError('');

    try {
      if (editingBrand) {
        const res = await adminApi.updateBrand(editingBrand.id, formData);
        if (res.success) {
          setIsModalOpen(false);
          fetchBrands();
        }
      } else {
        const res = await adminApi.createBrand(formData);
        if (res.success) {
          setIsModalOpen(false);
          fetchBrands();
        }
      }
    } catch (err) {
      setError(err.message || 'Failed to save brand');
    } finally {
      setFormLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-sky-400 text-xs font-semibold tracking-wider uppercase mb-1">
            <Sparkles className="w-4 h-4" />
            Manufacturers
          </div>
          <h1 className="text-3xl font-extrabold text-white">Car Brands</h1>
          <p className="text-sm text-slate-400 mt-1">Manage partner automotive manufacturers and brand categories.</p>
        </div>

        <button
          type="button"
          onClick={handleOpenAdd}
          className="px-5 py-2.5 bg-sky-500 hover:bg-sky-400 text-white font-bold text-xs rounded-xl shadow-lg shadow-sky-500/20 transition-all flex items-center gap-2 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Add New Brand
        </button>
      </div>

      {pageError && (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{pageError}</span>
        </div>
      )}

      <div className="p-4 rounded-2xl glass-panel border border-slate-800 flex items-center justify-between gap-4">
        <div className="relative w-full sm:w-96">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setPage(0);
              setSearch(e.target.value);
            }}
            placeholder="Search brand name or country..."
            className="w-full pl-10 pr-4 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-500"
          />
        </div>
        <span className="text-xs text-slate-400 font-semibold hidden sm:inline">
          Total: {pageInfo.totalElements}
        </span>
      </div>

      {/* Brands Grid */}
      {loading ? (
        <div className="py-20 flex justify-center">
          <div className="w-10 h-10 border-4 border-sky-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {brands.map((brand) => (
            <div
              key={brand.id}
              className="p-6 rounded-2xl glass-panel border border-slate-800 hover:border-sky-500/40 transition-all flex flex-col justify-between space-y-4"
            >
              <div className="flex items-start justify-between">
                <div className="w-14 h-14 rounded-2xl bg-slate-950 border border-slate-800 overflow-hidden flex items-center justify-center p-2">
                  {brand.logoUrl ? (
                    <img src={brand.logoUrl} alt={brand.name} className="w-full h-full object-cover rounded-xl" />
                  ) : (
                    <Sparkles className="w-6 h-6 text-sky-400" />
                  )}
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleOpenEdit(brand)}
                    aria-label={`Edit ${brand.name}`}
                    title={`Edit ${brand.name}`}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setBrandToDelete(brand)}
                    aria-label={`Delete ${brand.name}`}
                    title={`Delete ${brand.name}`}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div>
                <h3 className="text-base font-bold text-white">{brand.name}</h3>
                <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                  <Globe className="w-3.5 h-3.5 text-slate-500" />
                  {brand.country || 'Global'}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="rounded-2xl glass-panel border border-slate-800 overflow-hidden">
        <Pagination
          page={pageInfo.page}
          totalPages={pageInfo.totalPages}
          totalElements={pageInfo.totalElements}
          onPageChange={setPage}
        />
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          onClick={() => setIsModalOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="brand-modal-title"
        >
          <div
            className="relative w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 id="brand-modal-title" className="text-lg font-bold text-white">
                {editingBrand ? 'Edit Brand' : 'Add New Brand'}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                aria-label="Close brand modal"
                className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3 text-xs">
              <div>
                <label htmlFor="brand-name-input" className="block font-semibold text-slate-300 mb-1">Brand Name</label>
                <input
                  id="brand-name-input"
                  type="text"
                  required
                  placeholder="e.g. Porsche, Ferrari"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-sky-500"
                />
              </div>

              <div>
                <label htmlFor="brand-country-input" className="block font-semibold text-slate-300 mb-1">Origin Country</label>
                <input
                  id="brand-country-input"
                  type="text"
                  placeholder="e.g. Germany, Italy, USA"
                  value={formData.country}
                  onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-sky-500"
                />
              </div>

              <div>
                <label htmlFor="brand-logo-input" className="block font-semibold text-slate-300 mb-1">Logo / Image URL</label>
                <input
                  id="brand-logo-input"
                  type="url"
                  placeholder="https://images.unsplash.com/..."
                  value={formData.logoUrl}
                  onChange={(e) => setFormData({ ...formData, logoUrl: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-sky-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-slate-400 hover:text-white bg-slate-800 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={formLoading}
                  className="px-5 py-2 bg-sky-500 hover:bg-sky-400 text-white font-bold rounded-xl shadow-md transition-colors"
                >
                  {formLoading ? 'Saving...' : editingBrand ? 'Update Brand' : 'Create Brand'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      <ConfirmDialog
        isOpen={Boolean(brandToDelete)}
        title="Delete Brand"
        message={`Are you sure you want to delete "${brandToDelete?.name || 'this brand'}"? This cannot be undone.`}
        confirmText="Delete Brand"
        confirmVariant="danger"
        isLoading={deleteLoading}
        onConfirm={handleConfirmDelete}
        onCancel={() => setBrandToDelete(null)}
      />
    </div>
  );
};
