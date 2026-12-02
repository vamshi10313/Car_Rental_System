import React, { useState, useEffect } from 'react';
import {
  User, Mail, Phone, MapPin, ShieldCheck, Lock,
  Save, AlertTriangle, CheckCircle2, RefreshCw, KeyRound, Building2
} from 'lucide-react';
import { ownerApi } from '../../api';
import { useAuth } from '../../context/AuthContext';

export function OwnerProfile() {
  const { updateUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [garage, setGarage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    address: ''
  });
  const [saving, setSaving] = useState(false);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const fetchProfile = async () => {
    setLoading(true);
    setError(null);
    try {
      const [profileRes, garageRes] = await Promise.all([
        ownerApi.getMyProfile(),
        ownerApi.getMyGarage().catch(() => ({ data: null }))
      ]);
      const data = profileRes?.data !== undefined ? profileRes.data : profileRes || {};
      setProfile(data);
      setFormData({
        name: data.name || data.fullName || '',
        phone: data.phone || '',
        address: data.address || ''
      });
      const gData = garageRes?.data !== undefined ? garageRes.data : garageRes;
      setGarage(gData);
    } catch (err) {
      console.error('Failed to load profile:', err);
      setError(err.message || 'Failed to load profile details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await ownerApi.updateMyProfile({
        name: formData.name.trim(),
        phone: formData.phone.trim(),
        address: formData.address.trim()
      });
      const updated = res?.data !== undefined ? res.data : res;
      setProfile(updated);
      if (updated) {
        updateUser({ name: updated.name, phone: updated.phone, address: updated.address });
      }
      showToast('Profile contact information updated successfully!');
    } catch (err) {
      console.error('Failed to update profile:', err);
      showToast(err.message || err.response?.data?.message || 'Failed to update profile.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Toast */}
      {toast && (
        <div className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-3.5 rounded-xl shadow-2xl backdrop-blur-md border animate-bounce ${
          toast.type === 'error'
            ? 'bg-rose-950/90 border-rose-500/30 text-rose-200'
            : 'bg-emerald-950/90 border-emerald-500/30 text-emerald-200'
        }`}>
          {toast.type === 'error' ? <AlertTriangle className="w-5 h-5 text-rose-400" /> : <CheckCircle2 className="w-5 h-5 text-emerald-400" />}
          <span className="text-sm font-medium">{toast.message}</span>
        </div>
      )}

      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-slate-900 via-indigo-950/50 to-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-indigo-500/10 border border-indigo-500/20 rounded-xl text-indigo-400">
            <User className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white tracking-tight">Owner Account & Identity</h1>
            <p className="text-sm text-slate-400 mt-0.5">Manage your personal credentials, contact numbers, and security info</p>
          </div>
        </div>

        <button
          onClick={fetchProfile}
          disabled={loading}
          className="p-2.5 bg-slate-800/80 hover:bg-slate-700 text-slate-300 rounded-xl border border-slate-700 transition"
          title="Refresh Profile"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {loading ? (
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl h-80 animate-pulse" />
      ) : error ? (
        <div className="bg-rose-950/30 border border-rose-800/50 rounded-2xl p-8 text-center text-rose-300">
          <AlertTriangle className="w-8 h-8 mx-auto mb-2 text-rose-400" />
          <p className="text-sm">{error}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Left Column: Account Badge & Garage Summary */}
          <div className="space-y-4">
            {/* Identity Card */}
            <div className="bg-slate-900/80 border border-slate-800 p-6 rounded-2xl backdrop-blur-md text-center">
              <div className="w-20 h-20 mx-auto rounded-2xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400 text-2xl font-bold mb-4 shadow-inner">
                {(profile?.name || profile?.fullName) ? (profile.name || profile.fullName).charAt(0).toUpperCase() : 'O'}
              </div>
              <h2 className="text-lg font-bold text-white">{profile?.name || profile?.fullName || 'Garage Partner'}</h2>
              <p className="text-xs text-slate-400 mt-0.5">{profile?.email}</p>
              
              <div className="mt-4 pt-4 border-t border-slate-800">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
                  Verified Garage Owner
                </span>
              </div>
            </div>

            {/* Garage Association */}
            <div className="bg-slate-900/80 border border-slate-800 p-5 rounded-2xl backdrop-blur-md space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider">
                <Building2 className="w-4 h-4 text-indigo-400" />
                <span>Associated Business</span>
              </div>
              <div>
                <p className="text-sm font-bold text-white">{garage?.name || 'No Garage Registered Yet'}</p>
                <p className="text-xs text-slate-400 mt-0.5">{garage?.city ? `${garage.city}, ${garage.state || ''}` : 'Location unassigned'}</p>
              </div>
              <div className="text-[11px] text-slate-500 pt-1">
                Garage ID: #{garage?.id || 'N/A'} • Status: <span className="font-semibold text-emerald-400">{garage?.status || 'PENDING'}</span>
              </div>
            </div>
          </div>

          {/* Right Column: Edit Contact Details Form */}
          <div className="md:col-span-2 bg-slate-900/80 border border-slate-800 p-6 rounded-2xl backdrop-blur-md shadow-xl space-y-5">
            <div className="pb-4 border-b border-slate-800">
              <h3 className="text-base font-bold text-white">Contact & Profile Information</h3>
              <p className="text-xs text-slate-400">Keep your contact details up to date for platform notifications and customer communication</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Full Name */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="Your full legal name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-800/80 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              {/* Email (Read Only) */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-semibold text-slate-300">
                    Email Address
                  </label>
                  <span className="text-[10px] text-slate-500 flex items-center gap-1">
                    <Lock className="w-3 h-3" /> Managed by platform
                  </span>
                </div>
                <input
                  type="email"
                  disabled
                  value={profile?.email || ''}
                  className="w-full px-3.5 py-2.5 bg-slate-800/40 border border-slate-700/50 rounded-xl text-sm text-slate-400 cursor-not-allowed"
                />
              </div>

              {/* Phone Number */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Phone Number
                </label>
                <div className="relative">
                  <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="tel"
                    placeholder="+91 98765 43210"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-800/80 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              {/* Physical Address */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Mailing / Business Address
                </label>
                <div className="relative">
                  <MapPin className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
                  <textarea
                    rows="3"
                    placeholder="Enter full street address, city, state, and zip code"
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-800/80 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:border-indigo-500 resize-none"
                  />
                </div>
              </div>

              {/* Save Button */}
              <div className="pt-3 border-t border-slate-800 flex justify-end">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm font-semibold shadow-lg shadow-indigo-600/20 transition disabled:opacity-50"
                >
                  {saving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  <span>Save Profile</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default OwnerProfile;
