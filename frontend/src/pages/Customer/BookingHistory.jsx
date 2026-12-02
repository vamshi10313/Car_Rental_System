import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar, Clock, CheckCircle2, XCircle, AlertCircle, MapPin,
  Car, CreditCard, Eye, Search, RotateCcw, DollarSign,
  FileText, ArrowRight, Award, History as HistoryIcon, RefreshCw
} from 'lucide-react';
import { customerApi } from '../../api';

export function BookingHistory() {
  const [historyList, setHistoryList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const fetchHistory = async (status) => {
    setLoading(true);
    setError(null);
    try {
      const params = status && status !== 'ALL' ? { status } : {};
      const res = await customerApi.getBookingHistory(params);
      const list = Array.isArray(res) ? res : (res?.data || []);
      setHistoryList(list);
    } catch (err) {
      console.error('Failed to load booking history:', err);
      setError(err.message || 'Failed to load past rental history.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory(filterStatus);
  }, [filterStatus]);

  // Search filter
  const filteredHistory = historyList.filter((b) => {
    if (!searchQuery.trim()) return true;
    const query = searchQuery.toLowerCase();
    const carName = (b.car?.name || b.carName || '').toLowerCase();
    const garageName = (b.car?.garage?.name || b.garageName || '').toLowerCase();
    const bookingId = String(b.id || '');
    return carName.includes(query) || garageName.includes(query) || bookingId.includes(query);
  });

  // Calculate stats
  const completedCount = historyList.filter((b) => (b.status || '').toUpperCase() === 'COMPLETED').length;
  const totalSpent = historyList
    .filter((b) => (b.status || '').toUpperCase() === 'COMPLETED' || (b.paymentStatus || '').toUpperCase() === 'PAID')
    .reduce((sum, b) => sum + (Number(b.totalPrice) || 0), 0);

  const getStatusBadge = (status) => {
    const s = (status || '').toUpperCase();
    if (s === 'COMPLETED') {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
          <Award className="w-3.5 h-3.5 text-indigo-400" /> Completed
        </span>
      );
    }
    if (s === 'CANCELLED') {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-slate-800 text-slate-400 border border-slate-700">
          <XCircle className="w-3.5 h-3.5" /> Cancelled
        </span>
      );
    }
    if (s === 'REJECTED') {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-rose-500/15 text-rose-300 border border-rose-500/30">
          <XCircle className="w-3.5 h-3.5" /> Host Declined
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-slate-800 text-slate-300 border border-slate-700">
        {s}
      </span>
    );
  };

  const getDaysCount = (start, end) => {
    if (!start || !end) return 1;
    const diff = Math.round((new Date(end) - new Date(start)) / (1000 * 60 * 60 * 24));
    return Math.max(1, diff);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header Title */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-sky-400 uppercase tracking-widest mb-1">
              <HistoryIcon className="w-4 h-4" />
              Past Rental Ledger
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Booking History & Receipts
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Review concluded journeys, download tax invoices, and re-book previous favorite cars.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => fetchHistory(filterStatus)}
              className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 transition-colors"
              title="Refresh ledger"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <Link
              to="/cars"
              className="px-4 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-white text-xs font-semibold transition-colors flex items-center gap-1.5 shadow-lg shadow-sky-500/20"
            >
              <Car className="w-4 h-4" /> Browse Fleet
            </Link>
          </div>
        </div>

        {/* Stats Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 backdrop-blur-xl space-y-1">
            <span className="text-xs text-slate-400 font-medium">Total Past Records</span>
            <div className="text-2xl font-black text-white">{historyList.length}</div>
            <p className="text-[11px] text-slate-500">All historical reservations</p>
          </div>

          <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 backdrop-blur-xl space-y-1">
            <span className="text-xs text-slate-400 font-medium">Completed Journeys</span>
            <div className="text-2xl font-black text-indigo-400">{completedCount}</div>
            <p className="text-[11px] text-slate-500">Successfully returned vehicles</p>
          </div>

          <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 backdrop-blur-xl space-y-1">
            <span className="text-xs text-slate-400 font-medium">Lifetime Spent</span>
            <div className="text-2xl font-black text-emerald-400">₹{totalSpent.toLocaleString()}</div>
            <p className="text-[11px] text-slate-500">Completed & paid rentals</p>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900/80 border border-slate-800 p-3 rounded-2xl backdrop-blur-xl">
          <div className="flex items-center gap-1.5">
            {[
              { id: 'ALL', label: 'All History' },
              { id: 'COMPLETED', label: 'Completed' },
              { id: 'CANCELLED', label: 'Cancelled' },
              { id: 'REJECTED', label: 'Declined' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setFilterStatus(tab.id)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-medium transition-all ${
                  filterStatus === tab.id
                    ? 'bg-sky-500 text-white font-semibold'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              type="text"
              placeholder="Search past bookings..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-500 transition-colors"
            />
          </div>
        </div>

        {/* Error Notice */}
        {error && (
          <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Loading Skeleton */}
        {loading && (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-28 bg-slate-900/60 border border-slate-800 rounded-2xl animate-pulse" />
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && filteredHistory.length === 0 && (
          <div className="rounded-3xl bg-slate-900/40 border border-slate-800/80 p-12 text-center space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-slate-800 text-slate-400 flex items-center justify-center mx-auto">
              <HistoryIcon className="w-8 h-8 opacity-75" />
            </div>
            <h3 className="text-lg font-bold text-white">No historical records</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              {searchQuery ? 'No records match your search criteria.' : 'Your completed and past reservations will appear here.'}
            </p>
          </div>
        )}

        {/* History List */}
        {!loading && filteredHistory.length > 0 && (
          <div className="space-y-4">
            {filteredHistory.map((b) => {
              const car = b.car || {};
              const garage = car.garage || {};
              const startDate = b.fromDate || b.startDate;
              const endDate = b.toDate || b.endDate;
              const days = b.days || getDaysCount(startDate, endDate);
              const carId = car.id || b.carId;

              return (
                <div
                  key={b.id}
                  className="rounded-3xl bg-slate-900/80 border border-slate-800 p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:border-slate-700 transition-all backdrop-blur-xl"
                >
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 flex-1">
                    <div className="w-full sm:w-32 h-24 rounded-2xl overflow-hidden bg-slate-950 shrink-0 border border-slate-800">
                      <img
                        src={b.carImageUrl || car.imageUrl || 'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800&auto=format&fit=crop&q=80'}
                        alt={car.name || b.carName}
                        className="w-full h-full object-cover object-center grayscale hover:grayscale-0 transition-all duration-300"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        {getStatusBadge(b.status)}
                        <span className="text-xs font-mono text-slate-400">#{b.id}</span>
                      </div>

                      <h4 className="text-base font-bold text-white">{car.name || b.carName}</h4>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400">
                        <div className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          <span>{startDate} → {endDate}</span>
                          <span className="text-slate-500">({days} days)</span>
                        </div>
                        {(garage.name || b.garageName) && (
                          <div className="flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-rose-400" />
                            <span>{garage.name || b.garageName}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>


                  <div className="flex flex-row md:flex-col items-center md:items-end justify-between border-t md:border-t-0 border-slate-800 pt-4 md:pt-0 gap-3 shrink-0">
                    <div className="text-left md:text-right">
                      <span className="text-lg font-black text-white">₹{b.totalPrice}</span>
                      <span className="text-[11px] text-slate-500 block">Final Billed</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Link
                        to={`/customer/bookings/${b.id}`}
                        className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium transition-colors flex items-center gap-1"
                      >
                        <FileText className="w-3.5 h-3.5 text-slate-400" /> Invoice
                      </Link>

                      {carId && (
                        <Link
                          to={`/cars/${carId}`}
                          className="px-3.5 py-2 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 text-sky-300 text-xs font-semibold transition-colors flex items-center gap-1"
                        >
                          <RotateCcw className="w-3.5 h-3.5" /> Book Again
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
