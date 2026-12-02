import React, { useState, useEffect } from 'react';
import {
  User, Mail, Phone, MapPin, ShieldCheck, CheckCircle2,
  AlertCircle, Save, Calendar, Heart, Award, Sparkles, KeyRound
} from 'lucide-react';
import { customerApi } from '../../api';
import { useAuth } from '../../context/AuthContext';

export function CustomerProfile() {
  const { user, updateUser } = useAuth();

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saving, setSaving] = useState(false);

  // Form fields
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');

  const fetchProfile = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await customerApi.getProfile();
      const data = res?.data !== undefined ? res.data : res;
      setProfile(data);
      setName(data.name || '');
      setPhone(data.phone || '');
      setAddress(data.address || '');
    } catch (err) {
      console.error('Failed to load customer profile:', err);
      setError(err.message || 'Failed to load user profile.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSaveSuccess(false);
    try {
      const res = await customerApi.updateProfile({
        name: name.trim(),
        phone: phone.trim(),
        address: address.trim()
      });
      const updated = res?.data !== undefined ? res.data : res;
      setProfile(updated);
      if (updated) {
        updateUser({ name: updated.name, phone: updated.phone, address: updated.address });
      }
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 4000);
    } catch (err) {
      console.error('Failed to update profile:', err);
      setError(err.message || 'Failed to update contact details.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6">
        <div className="flex flex-col items-center gap-4 text-slate-400">
          <div className="w-10 h-10 border-4 border-sky-500/20 border-t-sky-500 rounded-full animate-spin" />
          <p className="text-xs font-medium">Loading profile credentials...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header Title */}
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-sky-400 uppercase tracking-widest mb-1">
            <User className="w-4 h-4" />
            Customer Account Credentials
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Personal Profile & Contact Settings
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Manage your verified contact info for smooth vehicle handover and host communications.
          </p>
        </div>

        {/* Status Alerts */}
        {saveSuccess && (
          <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2.5 animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Profile details updated successfully!</span>
          </div>
        )}

        {error && (
          <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Profile Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Left Column: Account Card */}
          <div className="md:col-span-1 space-y-6">
            <div className="rounded-3xl bg-slate-900/80 border border-slate-800 p-6 text-center space-y-4 backdrop-blur-xl">
              <div className="relative w-20 h-20 rounded-3xl bg-gradient-to-tr from-sky-600 to-blue-500 flex items-center justify-center text-white text-2xl font-black mx-auto shadow-xl shadow-sky-500/20">
                {name ? name.charAt(0).toUpperCase() : 'U'}
              </div>

              <div>
                <h3 className="text-lg font-bold text-white">{name || 'DriveElite Customer'}</h3>
                <p className="text-xs text-slate-400 mt-0.5">{profile?.email || user?.email}</p>
              </div>

              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-sky-500/10 text-sky-300 border border-sky-500/30">
                <ShieldCheck className="w-3.5 h-3.5" /> ROLE_CUSTOMER
              </div>

              <div className="pt-4 border-t border-slate-800/80 text-left space-y-2.5 text-xs text-slate-400">
                <div className="flex items-center justify-between">
                  <span>Account Status:</span>
                  <span className="text-emerald-400 font-semibold flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> Active & Verified
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Security Level:</span>
                  <span className="text-sky-300 font-medium">JWT Authenticated</span>
                </div>
                {profile?.createdAt && (
                  <div className="flex items-center justify-between">
                    <span>Member Since:</span>
                    <span className="text-slate-200">{new Date(profile.createdAt).toLocaleDateString()}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Platform Perks */}
            <div className="rounded-3xl bg-slate-900/60 border border-slate-800 p-5 space-y-3 backdrop-blur-md">
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-sky-400" />
                DriveElite Member Perks
              </h4>
              <ul className="text-xs text-slate-400 space-y-2">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Free Roadside Breakdown Support</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span>0% Cancellation Fees up to 24h prior</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Instant Availability Verification</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Right Column: Edit Profile Form */}
          <div className="md:col-span-2">
            <div className="rounded-3xl bg-slate-900/80 border border-slate-800 p-6 sm:p-8 backdrop-blur-xl shadow-2xl space-y-6">
              <div className="pb-4 border-b border-slate-800">
                <h3 className="text-base font-bold text-white">Edit Contact Details</h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Keep your phone and address updated for pickup identification and emergency contact.
                </p>
              </div>

              <form onSubmit={handleSaveProfile} className="space-y-4">
                {/* Full Name */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-sky-400" /> Full Name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    placeholder="Enter your full legal name"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-sky-500 transition-colors"
                  />
                </div>

                {/* Email (Read-Only) */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300 flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-slate-400" /> Email Address
                    </span>
                    <span className="text-[10px] text-slate-500 font-normal">Primary Login Identifier (Read-only)</span>
                  </label>
                  <input
                    type="email"
                    value={profile?.email || user?.email || ''}
                    disabled
                    className="w-full bg-slate-950/60 border border-slate-800/80 rounded-xl px-3.5 py-2.5 text-xs text-slate-400 cursor-not-allowed"
                  />
                </div>

                {/* Phone Number */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-sky-400" /> Contact Phone Number
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-sky-500 transition-colors"
                  />
                </div>

                {/* Home / Residential Address */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-rose-400" /> Residential Address
                  </label>
                  <textarea
                    rows={3}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Enter street, apartment/house number, city, and pincode"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-sky-500 transition-colors resize-none"
                  />
                </div>

                {/* Submit Action */}
                <div className="pt-4 border-t border-slate-800 flex justify-end">
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 disabled:opacity-50 text-white font-bold text-xs shadow-lg shadow-sky-500/20 transition-all flex items-center gap-2 hover:scale-[1.02]"
                  >
                    {saving ? (
                      <>
                        <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        <span>Saving Changes...</span>
                      </>
                    ) : (
                      <>
                        <Save className="w-3.5 h-3.5" />
                        <span>Save Profile Details</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
