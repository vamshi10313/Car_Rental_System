import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar, Clock, CheckCircle2, XCircle, AlertCircle, MapPin,
  Car, CreditCard, ChevronRight, Search, RotateCcw, DollarSign,
  ShieldCheck, ArrowRight, Eye, RefreshCw, Star, MessageSquareWarning
} from 'lucide-react';
import { customerApi } from '../../api';

export function CustomerBookings() {
  const [bookings, setBookings] = useState([]);
  const [myComplaints, setMyComplaints] = useState([]);
  const [myReviews, setMyReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [feedback, setFeedback] = useState('');
  const [selectedTab, setSelectedTab] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [actionLoading, setActionLoading] = useState(null);
  const [cancelModalBooking, setCancelModalBooking] = useState(null);
  const [paymentModalBooking, setPaymentModalBooking] = useState(null);
  const [modalError, setModalError] = useState('');
  const [reviewTarget, setReviewTarget] = useState(null);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [complaintTarget, setComplaintTarget] = useState(null);
  const [complaintForm, setComplaintForm] = useState({ subject: '', description: '' });
  const [simulatedCardNumber, setSimulatedCardNumber] = useState('4532 •••• •••• 8892');
  const [simulatedCvv, setSimulatedCvv] = useState('123');
  const [simulatedExpiry, setSimulatedExpiry] = useState('12/28');

  const fetchBookings = async (status) => {
    setLoading(true);
    setError(null);
    try {
      const shouldFilterClient = !status || status === 'ALL' || status === 'CANCELLED_REJECTED';
      const params = shouldFilterClient ? {} : { status };
      const [res, compRes, revRes] = await Promise.all([
        customerApi.getMyBookings(params),
        customerApi.getMyComplaints().catch(() => ({ data: [] })),
        customerApi.getMyReviews().catch(() => ({ data: [] })),
      ]);
      setMyComplaints(Array.isArray(compRes?.data) ? compRes.data : []);
      setMyReviews(Array.isArray(revRes?.data) ? revRes.data : []);
      const list = Array.isArray(res) ? res : (res?.data || []);
      if (status === 'CANCELLED_REJECTED') {
        setBookings(list.filter((b) => {
          const s = (b.status || '').toUpperCase();
          return s === 'CANCELLED' || s === 'REJECTED';
        }));
      } else {
        setBookings(list);
      }
    } catch (err) {
      console.error('Failed to load bookings:', err);
      setError(err.message || 'Failed to load bookings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings(selectedTab);
  }, [selectedTab]);

  const handleCancelBooking = async () => {
    if (!cancelModalBooking) return;
    setActionLoading(cancelModalBooking.id);
    setModalError('');
    try {
      await customerApi.cancelBooking(cancelModalBooking.id);
      setFeedback(`Booking #${cancelModalBooking.id} cancelled successfully.`);
      setCancelModalBooking(null);
      fetchBookings(selectedTab);
    } catch (err) {
      setModalError(err.message || 'Failed to cancel booking.');
    } finally {
      setActionLoading(null);
    }
  };

  const handleSimulatePayment = async (e) => {
    e.preventDefault();
    if (!paymentModalBooking) return;
    setActionLoading(paymentModalBooking.id);
    setModalError('');
    try {
      await customerApi.payBooking(paymentModalBooking.id);
      setFeedback(`Payment confirmed for booking #${paymentModalBooking.id}!`);
      setPaymentModalBooking(null);
      fetchBookings(selectedTab);
    } catch (err) {
      setModalError(err.message || 'Payment processing failed.');
    } finally {
      setActionLoading(null);
    }
  };

  // Filtered by search query
  const filteredBookings = bookings.filter((b) => {
    if (!searchQuery.trim()) return true;
    const query = searchQuery.toLowerCase();
    const carName = (b.car?.name || b.carName || '').toLowerCase();
    const garageName = (b.car?.garage?.name || b.garageName || '').toLowerCase();
    const bookingId = String(b.id || '');
    return carName.includes(query) || garageName.includes(query) || bookingId.includes(query);
  });

  const getStatusBadge = (status) => {
    const s = (status || '').toUpperCase();
    if (s === 'PENDING') {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/30">
          <Clock className="w-3.5 h-3.5" /> Pending Review
        </span>
      );
    }
    if (s === 'APPROVED') {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
          <CheckCircle2 className="w-3.5 h-3.5" /> Approved / Confirmed
        </span>
      );
    }
    if (s === 'COMPLETED') {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
          <CheckCircle2 className="w-3.5 h-3.5" /> Completed Trip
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
          <XCircle className="w-3.5 h-3.5" /> Rejected by Host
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
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header Title */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-sky-400 uppercase tracking-widest mb-1">
              <Calendar className="w-4 h-4" />
              Customer Reservation Hub
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              My Rental Bookings
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Monitor reservation statuses, complete payments, track upcoming itineraries, and manage past bookings.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => fetchBookings(selectedTab)}
              className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 transition-colors"
              title="Refresh bookings"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <Link
              to="/cars"
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white text-xs font-semibold shadow-lg shadow-sky-500/20 transition-all flex items-center gap-2"
            >
              <Car className="w-4 h-4" /> Book Another Car
            </Link>
          </div>
        </div>

        {/* Status Filter Tabs & Search Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/80 border border-slate-800 p-3 rounded-2xl backdrop-blur-xl">
          {/* Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
            {[
              { id: 'ALL', label: 'All Bookings' },
              { id: 'PENDING', label: 'Pending Review' },
              { id: 'APPROVED', label: 'Approved & Active' },
              { id: 'COMPLETED', label: 'Completed' },
              { id: 'CANCELLED_REJECTED', label: 'Cancelled / Rejected' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setSelectedTab(tab.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-all ${
                  selectedTab === tab.id
                    ? 'bg-sky-500 text-white font-semibold shadow-md shadow-sky-500/25'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Search */}
          <div className="relative w-full md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              type="text"
              placeholder="Search by vehicle or ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-500 transition-colors"
            />
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
            {error}
          </div>
        )}

        {feedback && (
          <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center justify-between">
            <span>{feedback}</span>
            <button type="button" onClick={() => setFeedback('')} className="text-emerald-400 hover:text-white">
              Dismiss
            </button>
          </div>
        )}

        {/* Loading Skeleton */}
        {loading && (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-32 bg-slate-900/60 border border-slate-800 rounded-2xl animate-pulse" />
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && filteredBookings.length === 0 && (
          <div className="rounded-3xl bg-slate-900/40 border border-slate-800/80 p-12 text-center space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-sky-500/10 border border-sky-500/20 text-sky-400 flex items-center justify-center mx-auto">
              <Calendar className="w-8 h-8 opacity-75" />
            </div>
            <h3 className="text-lg font-bold text-white">No bookings found</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              {searchQuery
                ? 'No reservations matched your search query. Try clearing the filter.'
                : 'You have not made any bookings in this category yet. Find your next ride from our premium fleet!'}
            </p>
            <Link
              to="/cars"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-white text-xs font-semibold transition-all shadow-lg shadow-sky-500/20"
            >
              <Car className="w-4 h-4" /> Browse Fleet Catalog
            </Link>
          </div>
        )}

        {/* Bookings List Cards */}
        {!loading && filteredBookings.length > 0 && (
          <div className="space-y-4">
            {filteredBookings.map((b) => {
              const car = b.car || {};
              const garage = car.garage || {};
              const startDate = b.fromDate || b.startDate;
              const endDate = b.toDate || b.endDate;
              const days = b.days || getDaysCount(startDate, endDate);
              const isPaid = (b.paymentStatus || '').toUpperCase() === 'PAID';
              const canCancel = b.status === 'PENDING' || b.status === 'APPROVED';
              const canPay = b.status === 'APPROVED' && !isPaid;

              return (
                <div
                  key={b.id}
                  className="group rounded-3xl bg-slate-900/80 border border-slate-800 hover:border-slate-700 p-5 sm:p-6 transition-all backdrop-blur-xl shadow-lg hover:shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-6"
                >
                  {/* Left: Car Image & Primary Info */}
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 flex-1">
                    <div className="relative w-full sm:w-36 h-28 rounded-2xl overflow-hidden bg-slate-950 shrink-0 border border-slate-800">
                      <img
                        src={b.carImageUrl || car.imageUrl || 'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800&auto=format&fit=crop&q=80'}
                        alt={car.name || b.carName}
                        className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-slate-950/80 text-[10px] font-mono text-slate-300 border border-slate-700/60">
                        #{b.id}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        {getStatusBadge(b.status)}
                        {isPaid ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
                            <CreditCard className="w-3 h-3" /> PAID
                          </span>
                        ) : (b.paymentStatus || '').toUpperCase() === 'REFUNDED' ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-sky-500/15 text-sky-300 border border-sky-500/30">
                            <RotateCcw className="w-3 h-3" /> REFUNDED
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-slate-800 text-slate-400 border border-slate-700">
                            UNPAID
                          </span>
                        )}
                      </div>

                      <h3 className="text-base font-bold text-white group-hover:text-sky-400 transition-colors">
                        {car.name || b.carName}
                      </h3>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400">
                        <div className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-sky-400" />
                          <span>{startDate} → {endDate}</span>
                          <span className="text-slate-500">({days} {days === 1 ? 'day' : 'days'})</span>
                        </div>


                        {(garage.name || b.garageName) && (
                          <div className="flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-rose-400" />
                            <span>{garage.name || b.garageName}</span>
                            {(garage.city || b.garageCity) && (
                              <span className="text-slate-500">({garage.city || b.garageCity})</span>
                            )}
                          </div>
                        )}
                      </div>

                      {b.notes && (
                        <p className="text-[11px] text-slate-400 italic">
                          "{b.notes}"
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Right: Pricing & Actions */}
                  <div className="flex flex-row lg:flex-col items-center lg:items-end justify-between border-t lg:border-t-0 border-slate-800 pt-4 lg:pt-0 gap-4 shrink-0">
                    <div className="text-left lg:text-right">
                      <span className="text-xl font-black text-white">₹{b.totalPrice}</span>
                      <span className="text-[11px] text-slate-400 block">Total Rental Fee</span>
                    </div>

                    <div className="flex flex-wrap items-center justify-end gap-2">
                      {/* Pay Now Button (if approved & unpaid) */}
                      {canPay && (
                        <button
                          type="button"
                          onClick={() => setPaymentModalBooking(b)}
                          className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-lg shadow-emerald-500/20 transition-all flex items-center gap-1.5"
                        >
                          <CreditCard className="w-3.5 h-3.5" /> Pay Now
                        </button>
                      )}

                      {/* Cancel Button */}
                      {canCancel && (
                        <button
                          type="button"
                          onClick={() => setCancelModalBooking(b)}
                          className="px-3 py-2 rounded-xl bg-slate-900 hover:bg-rose-500/20 border border-slate-700 hover:border-rose-500/40 text-slate-400 hover:text-rose-300 text-xs font-medium transition-colors"
                        >
                          Cancel
                        </button>
                      )}

                      {/* Write Review (Completed trips) */}
                      {(b.status || '').toUpperCase() === 'COMPLETED' && (
                        <button
                          type="button"
                          onClick={() => {
                            setReviewForm({ rating: 5, comment: '' });
                            setReviewTarget(b);
                          }}
                          className="px-3 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 text-xs font-semibold transition-colors flex items-center gap-1"
                        >
                          <Star className="w-3.5 h-3.5" /> Review
                        </button>
                      )}

                      {/* Report Issue */}
                      <button
                        type="button"
                        onClick={() => {
                          setComplaintForm({ subject: '', description: '' });
                          setComplaintTarget(b);
                        }}
                        className="px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 text-xs font-medium transition-colors flex items-center gap-1"
                      >
                        <MessageSquareWarning className="w-3.5 h-3.5 text-amber-400" /> Report
                      </button>

                      {/* View Details Link */}
                      <Link
                        to={`/customer/bookings/${b.id}`}
                        className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-sky-400 hover:text-sky-300 text-xs font-semibold transition-colors flex items-center gap-1"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Details</span>
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Customer Complaints & Reviews Tracker */}
        {(myComplaints.length > 0 || myReviews.length > 0) && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-4">
            <div className="rounded-3xl bg-slate-900/70 border border-slate-800 p-6 space-y-4">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <MessageSquareWarning className="w-4 h-4 text-amber-400" />
                My Complaints & Admin Responses ({myComplaints.length})
              </h2>
              {myComplaints.length === 0 ? (
                <p className="text-xs text-slate-500">No complaints submitted.</p>
              ) : (
                <div className="space-y-3">
                  {myComplaints.map((c) => (
                    <div key={c.id} className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-1.5 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-white">{c.subject}</span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30">
                          {c.status}
                        </span>
                      </div>
                      <p className="text-slate-400">{c.description}</p>
                      {c.adminResponse && (
                        <p className="text-emerald-300 bg-emerald-500/10 border border-emerald-500/20 rounded-xl px-3 py-2 mt-1">
                          <strong>Admin Response:</strong> {c.adminResponse}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-3xl bg-slate-900/70 border border-slate-800 p-6 space-y-4">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <Star className="w-4 h-4 text-amber-400" />
                My Vehicle Reviews ({myReviews.length})
              </h2>
              {myReviews.length === 0 ? (
                <p className="text-xs text-slate-500">You haven't reviewed any completed trips yet.</p>
              ) : (
                <div className="space-y-3">
                  {myReviews.map((r) => (
                    <div key={r.id} className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-1 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-white">{r.carName || `Car #${r.carId}`}</span>
                        <span className="text-amber-400 font-bold">{r.rating} / 5 ★</span>
                      </div>
                      <p className="text-slate-300">{r.comment}</p>
                      {r.hiddenByAdmin && (
                        <p className="text-[10px] text-rose-400">Hidden from public listing by moderator</p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Cancellation Confirmation Modal */}
      {cancelModalBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="max-w-md w-full bg-slate-900 border border-slate-700 rounded-3xl p-6 space-y-5 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="w-14 h-14 rounded-2xl bg-rose-500/10 text-rose-400 flex items-center justify-center mx-auto">
              <AlertCircle className="w-7 h-7" />
            </div>

            <div className="text-center space-y-2">
              <h3 className="text-lg font-bold text-white">Cancel Reservation?</h3>
              <p className="text-xs text-slate-400">
                Are you sure you want to cancel booking <span className="text-white font-mono font-semibold">#{cancelModalBooking.id}</span> for <span className="text-white font-semibold">{cancelModalBooking.car?.name || cancelModalBooking.carName}</span>?
              </p>
            </div>

            {modalError && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
                {modalError}
              </div>
            )}

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => { setModalError(''); setCancelModalBooking(null); }}
                className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium transition-colors"
              >
                Keep Booking
              </button>
              <button
                type="button"
                onClick={handleCancelBooking}
                disabled={actionLoading === cancelModalBooking.id}
                className="flex-1 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-600 text-white text-xs font-bold transition-colors shadow-lg shadow-rose-500/20"
              >
                {actionLoading === cancelModalBooking.id ? 'Cancelling...' : 'Confirm Cancellation'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Payment Simulation Modal */}
      {paymentModalBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="max-w-md w-full bg-slate-900 border border-slate-700 rounded-3xl p-6 sm:p-7 space-y-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div className="flex items-center gap-2 text-white font-bold text-base">
                <CreditCard className="w-5 h-5 text-emerald-400" />
                <span>DriveElite Secure Checkout</span>
              </div>
              <button
                onClick={() => { setModalError(''); setPaymentModalBooking(null); }}
                className="text-slate-400 hover:text-white text-xs"
              >
                Close
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2 text-xs">
              <div className="flex justify-between text-slate-400">
                <span>Reservation:</span>
                <span className="font-semibold text-white">#{paymentModalBooking.id} • {paymentModalBooking.car?.name || paymentModalBooking.carName}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Rental Dates:</span>
                <span className="text-slate-200">{paymentModalBooking.fromDate || paymentModalBooking.startDate} to {paymentModalBooking.toDate || paymentModalBooking.endDate}</span>
              </div>
              <div className="flex justify-between text-slate-400 pt-2 border-t border-slate-800/80">
                <span className="font-bold text-white">Amount Due:</span>
                <span className="font-black text-base text-emerald-400">₹{paymentModalBooking.totalPrice}</span>
              </div>
            </div>

            {modalError && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
                {modalError}
              </div>
            )}

            <form onSubmit={handleSimulatePayment} className="space-y-3">
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-300">Card Number</label>
                <input
                  type="text"
                  value={simulatedCardNumber}
                  onChange={(e) => setSimulatedCardNumber(e.target.value)}
                  required
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white font-mono focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-300">Expiry Date</label>
                  <input
                    type="text"
                    value={simulatedExpiry}
                    onChange={(e) => setSimulatedExpiry(e.target.value)}
                    required
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white font-mono focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-300">CVV</label>
                  <input
                    type="password"
                    maxLength={4}
                    value={simulatedCvv}
                    onChange={(e) => setSimulatedCvv(e.target.value)}
                    required
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white font-mono focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={actionLoading === paymentModalBooking.id}
                className="w-full py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-bold text-xs shadow-lg shadow-emerald-500/25 transition-all flex items-center justify-center gap-2 mt-4"
              >
                {actionLoading === paymentModalBooking.id ? (
                  <>
                    <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                    <span>Processing Payment...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    <span>Pay ₹{paymentModalBooking.totalPrice} & Confirm</span>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Submit Car Review Modal */}
      {reviewTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="max-w-md w-full bg-slate-900 border border-slate-700 rounded-3xl p-6 space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Star className="w-4 h-4 text-amber-400" />
              Rate Your Trip — {reviewTarget.carName || 'Vehicle'}
            </h3>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  await customerApi.submitReview({
                    bookingId: reviewTarget.id,
                    rating: Number(reviewForm.rating),
                    comment: reviewForm.comment,
                  });
                  setReviewTarget(null);
                  setFeedback(`Thank you! Your review for booking #${reviewTarget.id} has been published.`);
                  fetchBookings(selectedTab);
                } catch (err) {
                  setError(err.message || 'Could not submit review');
                }
              }}
              className="space-y-3 text-xs"
            >
              <div>
                <label className="block font-semibold text-slate-300 mb-1">Rating</label>
                <select
                  value={reviewForm.rating}
                  onChange={(e) => setReviewForm({ ...reviewForm, rating: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                >
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>{n} Star{n > 1 ? 's' : ''}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-300 mb-1">Your Review *</label>
                <textarea
                  rows={3}
                  required
                  value={reviewForm.comment}
                  onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                  placeholder="Share vehicle condition, cleanliness, and garage service..."
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setReviewTarget(null)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold"
                >
                  Submit Review
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Submit Complaint Modal */}
      {complaintTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="max-w-md w-full bg-slate-900 border border-slate-700 rounded-3xl p-6 space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <MessageSquareWarning className="w-4 h-4 text-amber-400" />
              Report Issue — Booking #{complaintTarget.id}
            </h3>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  await customerApi.submitComplaint({
                    bookingId: complaintTarget.id,
                    subject: complaintForm.subject,
                    description: complaintForm.description,
                  });
                  setComplaintTarget(null);
                  setFeedback(`Support complaint filed for booking #${complaintTarget.id}.`);
                  fetchBookings(selectedTab);
                } catch (err) {
                  setError(err.message || 'Could not submit complaint');
                }
              }}
              className="space-y-3 text-xs"
            >
              <div>
                <label className="block font-semibold text-slate-300 mb-1">Subject *</label>
                <input
                  type="text"
                  required
                  value={complaintForm.subject}
                  onChange={(e) => setComplaintForm({ ...complaintForm, subject: e.target.value })}
                  placeholder="e.g. Cleanliness issue, billing discrepancy"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-300 mb-1">Description *</label>
                <textarea
                  rows={3}
                  required
                  value={complaintForm.description}
                  onChange={(e) => setComplaintForm({ ...complaintForm, description: e.target.value })}
                  placeholder="Describe the issue in detail for platform support review..."
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setComplaintTarget(null)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold"
                >
                  Submit Complaint
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
