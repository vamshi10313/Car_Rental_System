import React, { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import { ownerApi, garageApi } from '../../api';
import {
  Building2,
  MapPin,
  Phone,
  Mail,
  Edit2,
  ShieldCheck,
  Clock,
  AlertCircle,
  Car,
  CheckCircle,
  CalendarCheck,
  DollarSign,
  Info,
} from 'lucide-react';

export const OwnerGarage = () => {
  const { garage: layoutGarage, refreshLayout } = useOutletContext() || {};
  const [garage, setGarage] = useState(null);
  const [stats, setStats] = useState(null);
  const [cities, setCities] = useState(['Hyderabad', 'Bengaluru', 'Mumbai', 'Delhi NCR', 'Chennai']);
  const [loading, setLoading] = useState(true);
  const [showEditModal, setShowEditModal] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [saveLoading, setSaveLoading] = useState(false);

  const [form, setForm] = useState({
    name: '',
    description: '',
    address: '',
    city: 'Hyderabad',
    state: 'Telangana',
    pincode: '500081',
    phone: '',
    email: '',
    imageUrl: '',
  });

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [garageRes, statsRes, citiesRes] = await Promise.all([
        ownerApi.getGarage(),
        ownerApi.getDashboardStats(),
        garageApi.getCities().catch(() => ({ data: [] })),
      ]);
      const cityList = Array.isArray(citiesRes?.data) ? citiesRes.data : [];
      if (cityList.length > 0) setCities(cityList);

      const gData = garageRes?.data !== undefined ? garageRes.data : garageRes;
      if (gData && gData.name) {
        setGarage(gData);
        setForm({
          name: gData.name || '',
          description: gData.description || '',
          address: gData.address || '',
          city: gData.city || 'Hyderabad',
          state: gData.state || 'Telangana',
          pincode: gData.pincode || '',
          phone: gData.phone || '',
          email: gData.email || '',
          imageUrl: gData.imageUrl || '',
        });
      }
      const sData = statsRes?.data !== undefined ? statsRes.data : statsRes;
      if (sData) setStats(sData);
    } catch (err) {
      console.error('Failed to load garage details:', err);
      setError(err.message || 'Failed to load garage profile.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaveLoading(true);
    setError('');
    setMessage('');
    try {
      const res = await ownerApi.saveGarage(form);
      if (res.success) {
        setMessage('Garage profile updated successfully!');
        setShowEditModal(false);
        loadData();
        if (refreshLayout) refreshLayout();
      }
    } catch (err) {
      setError(err.message || 'Failed to save garage profile');
    } finally {
      setSaveLoading(false);
    }
  };

  const getStatusBadge = () => {
    const status = garage?.status || 'UNREGISTERED';
    if (status === 'APPROVED' || status === 'VERIFIED') {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
          <ShieldCheck className="w-4 h-4" /> VERIFIED & APPROVED
        </span>
      );
    }
    if (status === 'PENDING') {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
          <Clock className="w-4 h-4" /> PENDING ADMIN APPROVAL
        </span>
      );
    }
    if (status === 'SUSPENDED') {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-500/20 text-rose-300 border border-rose-500/40">
          <AlertCircle className="w-4 h-4" /> SUSPENDED BY ADMIN
        </span>
      );
    }
    if (status === 'REJECTED') {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30">
          <AlertCircle className="w-4 h-4" /> VERIFICATION REJECTED
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-slate-800 text-slate-400 border border-slate-700">
        NOT REGISTERED
      </span>
    );
  };

  if (loading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-purple-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Toast Messages */}
      {message && (
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4" />
            <span>{message}</span>
          </div>
          <button onClick={() => setMessage('')} className="text-slate-400 hover:text-white">✕</button>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4" />
            <span>{error}</span>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={loadData} className="px-2.5 py-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 font-semibold">Retry</button>
            <button onClick={() => setError('')} className="text-slate-400 hover:text-white">✕</button>
          </div>
        </div>
      )}

      {/* Header & Verification Status Banner */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 bg-slate-900/80 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-purple-500/10 border border-purple-500/30 text-purple-400 flex items-center justify-center flex-shrink-0 shadow-lg shadow-purple-500/10">
              <Building2 className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-2xl font-extrabold text-white">{garage?.name || 'Register Your Garage'}</h1>
                {getStatusBadge()}
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                {garage?.city ? `${garage.city}, ${garage.state || ''} • Pincode: ${garage.pincode || 'N/A'}` : 'Manage your storefront and location information'}
              </p>
            </div>
          </div>

          <button
            onClick={() => setShowEditModal(true)}
            disabled={garage?.status === 'SUSPENDED'}
            title={garage?.status === 'SUSPENDED' ? 'Suspended garages cannot edit profile details' : 'Edit Garage Details'}
            className="px-4 py-2.5 rounded-xl text-xs font-bold bg-purple-600 hover:bg-purple-500 disabled:opacity-40 disabled:cursor-not-allowed text-white flex items-center gap-2 shadow-lg shadow-purple-600/20 transition-all self-start sm:self-auto"
          >
            <Edit2 className="w-3.5 h-3.5" />
            <span>Edit Garage Details</span>
          </button>
        </div>

        {/* Verification Status Explanation Alert */}
        {garage?.status === 'SUSPENDED' && (
          <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-200 flex items-start gap-3">
            <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-rose-300">Garage Suspended by Platform Administration</p>
              <p className="text-rose-200/80 mt-0.5">
                Your rental shop is currently <strong>SUSPENDED</strong>. Your vehicles have been removed from customer search and new bookings or fleet modifications are blocked until an administrator re-approves your garage.
              </p>
              {garage?.statusReason && (
                <p className="text-rose-300 font-semibold mt-1.5">
                  Admin Reason: {garage.statusReason}
                </p>
              )}
            </div>
          </div>
        )}
        {garage?.status === 'REJECTED' && (
          <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-200 flex items-start gap-3">
            <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-rose-300">Garage Application Rejected</p>
              <p className="text-rose-200/80 mt-0.5">
                Your garage verification was rejected. Please update your details and contact support or await re-review.
              </p>
              {garage?.statusReason && (
                <p className="text-rose-300 font-semibold mt-1.5">
                  Rejection Reason: {garage.statusReason}
                </p>
              )}
            </div>
          </div>
        )}
        {garage?.status === 'PENDING' && (
          <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200 flex items-start gap-3">
            <Info className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-amber-300">Awaiting Platform Administrator Approval</p>
              <p className="text-amber-200/80 mt-0.5">
                Your garage is currently in <strong>PENDING</strong> review status. Once verified by an administrator, your vehicles will be visible to customers in public search catalogs. You can continue adding cars to your fleet in the meantime.
              </p>
            </div>
          </div>
        )}

        {garage?.status === 'APPROVED' && (
          <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-200 flex items-center gap-2.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400 flex-shrink-0" />
            <span>
              <strong>Verified Partner Shop:</strong> Your garage is fully approved. Vehicles listed under your fleet are publicly searchable and bookable by customers.
            </span>
          </div>
        )}
      </div>

      {/* Main Garage Details Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Garage Profile & Contact Card */}
        <div className="lg:col-span-2 space-y-6">
          {/* Cover Image & Description */}
          <div className="glass-panel rounded-3xl border border-slate-800 overflow-hidden bg-slate-900/60">
            <div className="relative h-60 w-full bg-slate-950">
              <img
                src={garage?.imageUrl || 'https://images.unsplash.com/photo-1580273916550-e323be2ae537?w=1000&auto=format&fit=crop&q=80'}
                alt={garage?.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-80" />
              <div className="absolute bottom-4 left-6 right-6">
                <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-purple-500/20 text-purple-300 border border-purple-500/40 backdrop-blur-md">
                  Official Storefront
                </span>
                <h3 className="text-xl font-bold text-white mt-1">{garage?.name}</h3>
              </div>
            </div>

            <div className="p-6 space-y-4">
              <h4 className="text-sm font-bold text-white">About the Shop & Fleet</h4>
              <p className="text-xs text-slate-300 leading-relaxed">
                {garage?.description || 'No description provided. Click "Edit Garage Details" to describe your luxury rental services, pickup amenities, and customer policies.'}
              </p>
            </div>
          </div>

          {/* Contact & Address Information */}
          <div className="glass-panel p-6 rounded-3xl border border-slate-800 bg-slate-900/60 space-y-4">
            <h4 className="text-sm font-bold text-white border-b border-slate-800 pb-3">Location & Customer Handover Contacts</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800/80 space-y-1">
                <span className="text-slate-400 font-medium flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-emerald-400" /> Street Address
                </span>
                <p className="text-white font-semibold">{garage?.address || 'Not specified'}</p>
                <p className="text-slate-400">{garage?.city}, {garage?.state} - {garage?.pincode}</p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800/80 space-y-1">
                <span className="text-slate-400 font-medium flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-sky-400" /> Shop Direct Phone
                </span>
                <p className="text-white font-semibold font-mono">{garage?.phone || 'Not specified'}</p>
                <p className="text-slate-400">Available for customer pickup coordination</p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800/80 space-y-1">
                <span className="text-slate-400 font-medium flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-purple-400" /> Business Email
                </span>
                <p className="text-white font-semibold">{garage?.email || 'Not specified'}</p>
                <p className="text-slate-400">Direct booking inquiries</p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800/80 space-y-1">
                <span className="text-slate-400 font-medium flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-amber-400" /> Governance Status
                </span>
                <p className="text-white font-semibold">Controlled by Admin</p>
                <p className="text-slate-400">Platform status is governed by DriveElite Admin</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Col: Shop Statistics */}
        <div className="space-y-4">
          <div className="glass-panel p-6 rounded-3xl border border-slate-800 bg-slate-900/60 space-y-4">
            <h4 className="text-sm font-bold text-white border-b border-slate-800 pb-3">Shop Performance</h4>

            <div className="space-y-3">
              <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800/80">
                <div className="flex items-center gap-2.5">
                  <Car className="w-4 h-4 text-purple-400" />
                  <span className="text-xs text-slate-300">Total Cars Listed</span>
                </div>
                <span className="text-base font-extrabold text-white font-mono">{stats?.totalCars || 0}</span>
              </div>

              <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800/80">
                <div className="flex items-center gap-2.5">
                  <CheckCircle className="w-4 h-4 text-emerald-400" />
                  <span className="text-xs text-slate-300">Active & Ready</span>
                </div>
                <span className="text-base font-extrabold text-emerald-400 font-mono">{stats?.availableCars || 0}</span>
              </div>

              <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800/80">
                <div className="flex items-center gap-2.5">
                  <Clock className="w-4 h-4 text-amber-400" />
                  <span className="text-xs text-slate-300">Pending Requests</span>
                </div>
                <span className="text-base font-extrabold text-amber-400 font-mono">{stats?.pendingBookings || 0}</span>
              </div>

              <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800/80">
                <div className="flex items-center gap-2.5">
                  <CalendarCheck className="w-4 h-4 text-sky-400" />
                  <span className="text-xs text-slate-300">Active Rentals</span>
                </div>
                <span className="text-base font-extrabold text-sky-400 font-mono">{stats?.activeBookings || 0}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Edit Garage Modal */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="glass-panel max-w-lg w-full p-6 sm:p-8 rounded-3xl border border-slate-700 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto bg-slate-900/95">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Building2 className="w-5 h-5 text-purple-400" />
                Edit Garage Profile
              </h3>
              <button onClick={() => setShowEditModal(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleSave} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Garage / Shop Name *</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Apex Elite Rentals"
                  className="w-full px-3.5 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-purple-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Active City *</label>
                  <select
                    required
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    className="w-full px-3.5 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-purple-500"
                  >
                    {!cities.includes(form.city) && form.city && (
                      <option value={form.city}>{form.city}</option>
                    )}
                    {cities.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">State *</label>
                  <input
                    type="text"
                    required
                    value={form.state}
                    onChange={(e) => setForm({ ...form, state: e.target.value })}
                    className="w-full px-3.5 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-purple-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Phone *</label>
                  <input
                    type="text"
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+91-98765-43210"
                    className="w-full px-3.5 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-purple-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Email *</label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="shop@example.com"
                    className="w-full px-3.5 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-purple-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Street Address *</label>
                <input
                  type="text"
                  required
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  placeholder="Plot 42, Hitech City Main Rd"
                  className="w-full px-3.5 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-purple-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Pincode *</label>
                <input
                  type="text"
                  required
                  value={form.pincode}
                  onChange={(e) => setForm({ ...form, pincode: e.target.value })}
                  placeholder="500081"
                  className="w-full px-3.5 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-purple-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Storefront Image URL</label>
                <input
                  type="url"
                  value={form.imageUrl}
                  onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full px-3.5 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-purple-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Description / About</label>
                <textarea
                  rows="3"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Describe your garage location, fleet amenities, and policies..."
                  className="w-full px-3.5 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-purple-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saveLoading}
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-purple-600 hover:bg-purple-500 text-white shadow-lg disabled:opacity-50"
                >
                  {saveLoading ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default OwnerGarage;
