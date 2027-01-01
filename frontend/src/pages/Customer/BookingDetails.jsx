import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  Calendar, Clock, CheckCircle2, XCircle, AlertCircle, MapPin,
  Car, CreditCard, ArrowLeft, Printer, ShieldCheck, Phone,
  Building2, ChevronRight, DollarSign, FileText, Info, RotateCcw
} from 'lucide-react';
import { customerApi } from '../../api';

export function BookingDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionError, setActionError] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [showPayModal, setShowPayModal] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);

  // Simulated card form
  const [cardNumber, setCardNumber] = useState('4532 •••• •••• 8892');
  const [expiry, setExpiry] = useState('12/28');
  const [cvv, setCvv] = useState('123');

  const fetchBooking = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await customerApi.getBookingById(id);
      const data = res?.data !== undefined ? res.data : res;
      setBooking(data);
    } catch (err) {
      console.error('Failed to load booking details:', err);
      setError(err.message || 'Failed to load booking information.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchBooking();
    }
  }, [id]);

  const handleCancel = async () => {
    setActionLoading(true);
    setActionError('');
    try {
      await customerApi.cancelBooking(id);
      setShowCancelModal(false);
      fetchBooking();
    } catch (err) {
      setActionError(err.message || 'Failed to cancel reservation.');
    } finally {
      setActionLoading(false);
    }
  };

  const handlePay = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    setActionError('');
    try {
      await customerApi.payBooking(id);
      setShowPayModal(false);
      fetchBooking();
    } catch (err) {
      setActionError(err.message || 'Payment simulation failed.');
    } finally {
      setActionLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6">
        <div className="flex flex-col items-center gap-4 text-slate-400">
          <div className="w-10 h-10 border-4 border-sky-500/20 border-t-sky-500 rounded-full animate-spin" />
          <p className="text-xs font-medium">Loading booking invoice #{id}...</p>
        </div>
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-3xl p-8 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-rose-500/10 text-rose-400 flex items-center justify-center mx-auto">
            <AlertCircle className="w-7 h-7" />
          </div>
          <h2 className="text-lg font-bold text-white">Booking Not Found</h2>
          <p className="text-xs text-slate-400">{error || 'This booking could not be located.'}</p>
          <Link
            to="/customer/bookings"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-sky-500 text-white text-xs font-semibold hover:bg-sky-400 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Bookings
          </Link>
        </div>
      </div>
    );
  }

  const car = booking.car || {};
  const garage = car.garage || {};
  const isPaid = (booking.paymentStatus || '').toUpperCase() === 'PAID';
  const status = (booking.status || '').toUpperCase();
  const canPay = status === 'APPROVED' && !isPaid;
  const canCancel = status === 'PENDING' || status === 'APPROVED';

  const startDate = booking.fromDate || booking.startDate;
  const endDate = booking.toDate || booking.endDate;

  // Duration in days
  const getDaysCount = () => {
    if (!startDate || !endDate) return booking.days || 1;
    const diff = Math.round((new Date(endDate) - new Date(startDate)) / (1000 * 60 * 60 * 24));
    return Math.max(1, diff);
  };
  const durationDays = booking.days || getDaysCount();
  const dailyRate = car.pricePerDay || booking.pricePerDay || (booking.totalPrice / durationDays);
  const catalogCarId = car.id || booking.carId;

  // Lifecycle steps
  const steps = [
    { label: 'Request Submitted', state: 'PENDING', desc: 'Awaiting host confirmation' },
    { label: 'Host Approved', state: 'APPROVED', desc: 'Vehicle reserved by garage' },
    { label: 'Payment Confirmed', state: 'PAID', desc: isPaid ? 'Rental fee paid' : 'Ready for payment' },
    { label: 'Trip Completed', state: 'COMPLETED', desc: 'Vehicle returned' }
  ];

  const getStepStatus = (index) => {
    if (status === 'CANCELLED' || status === 'REJECTED') return 'failed';
    if (status === 'COMPLETED') return 'completed';
    if (status === 'APPROVED') {
      if (index === 0 || index === 1) return 'completed';
      if (index === 2) return isPaid ? 'completed' : 'current';
      return 'upcoming';
    }
    if (status === 'PENDING') {
      if (index === 0) return 'completed';
      if (index === 1) return 'current';
      return 'upcoming';
    }
    return 'upcoming';
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Navigation & Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <nav className="flex items-center gap-2 text-xs text-slate-400">
            <Link to="/customer/home" className="hover:text-white transition-colors">
              Dashboard
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
            <Link to="/customer/bookings" className="hover:text-white transition-colors">
              Bookings
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
            <span className="text-sky-400 font-medium">#{booking.id}</span>
          </nav>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 text-xs font-medium transition-colors flex items-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5 text-slate-400" /> Print Invoice
            </button>
            <Link
              to="/customer/bookings"
              className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 text-xs font-medium transition-colors flex items-center gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> All Bookings
            </Link>
          </div>
        </div>

        {/* Invoice Title Card */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 backdrop-blur-xl shadow-2xl space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-800">
            <div>
              <div className="flex items-center gap-2 text-xs font-mono text-sky-400 uppercase tracking-wider mb-1">
                <FileText className="w-4 h-4" />
                Reservation Invoice #{booking.id}
              </div>
              <h1 className="text-2xl font-extrabold text-white">
                {car.name || booking.carName}
              </h1>
              {booking.createdAt && (
                <p className="text-xs text-slate-400 mt-1">
                  Booked on {new Date(booking.createdAt).toLocaleString()}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {/* Status Badge */}
              {status === 'PENDING' && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30">
                  <Clock className="w-4 h-4" /> PENDING OWNER REVIEW
                </span>
              )}
              {status === 'APPROVED' && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                  <CheckCircle2 className="w-4 h-4" /> APPROVED & CONFIRMED
                </span>
              )}
              {status === 'COMPLETED' && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
                  <CheckCircle2 className="w-4 h-4" /> COMPLETED
                </span>
              )}
              {status === 'CANCELLED' && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-slate-800 text-slate-400 border border-slate-700">
                  <XCircle className="w-4 h-4" /> CANCELLED
                </span>
              )}
              {status === 'REJECTED' && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-rose-500/15 text-rose-300 border border-rose-500/30">
                  <XCircle className="w-4 h-4" /> REJECTED BY HOST
                </span>
              )}

              {/* Payment Badge */}
              {isPaid ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  <CreditCard className="w-4 h-4" /> PAID IN FULL
                </span>
              ) : (booking.paymentStatus || '').toUpperCase() === 'REFUNDED' ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-sky-500/15 text-sky-300 border border-sky-500/30">
                  <RotateCcw className="w-4 h-4" /> REFUNDED
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-slate-800 text-slate-400 border border-slate-700">
                  UNPAID
                </span>
              )}
            </div>
          </div>

          {/* Lifecycle Stepper */}
          {status !== 'CANCELLED' && status !== 'REJECTED' && (
            <div className="py-2">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">
                Booking Progression Timeline
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                {steps.map((step, idx) => {
                  const s = getStepStatus(idx);
                  return (
                    <div
                      key={step.label}
                      className={`p-3.5 rounded-2xl border transition-all ${
                        s === 'completed'
                          ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                          : s === 'current'
                          ? 'bg-sky-500/10 border-sky-500/40 text-sky-300 shadow-lg shadow-sky-500/5'
                          : 'bg-slate-950/40 border-slate-800 text-slate-500'
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        {s === 'completed' ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        ) : s === 'current' ? (
                          <div className="w-2.5 h-2.5 rounded-full bg-sky-400 animate-ping" />
                        ) : (
                          <div className="w-2.5 h-2.5 rounded-full bg-slate-700" />
                        )}
                        <span className="text-xs font-bold">{step.label}</span>
                      </div>
                      <p className="text-[11px] opacity-80 pl-4">{step.desc}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Grid: Car Details & Itinerary + Garage Station */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
            {/* Left: Car & Itinerary */}
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 flex gap-4">
                <div className="w-28 h-24 rounded-xl overflow-hidden bg-slate-900 shrink-0">
                  <img
                    src={booking.carImageUrl || car.imageUrl || 'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800&auto=format&fit=crop&q=80'}
                    alt={car.name || booking.carName}
                    className="w-full h-full object-cover object-center"
                  />
                </div>
                <div className="space-y-1">
                  <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-900 text-sky-400 border border-slate-700">
                    {booking.brandName || car.brandName || car.brand?.name || 'Verified Fleet'}
                  </span>
                  <h4 className="text-sm font-bold text-white">{car.name || booking.carName}</h4>
                  {(car.transmission || car.fuelType) && (
                    <p className="text-xs text-slate-400">
                      {[car.transmission, car.fuelType, car.seatingCapacity ? `${car.seatingCapacity} Seats` : null].filter(Boolean).join(' • ')}
                    </p>
                  )}
                  <p className="text-xs font-bold text-sky-400">₹{dailyRate} / day</p>
                </div>
              </div>

              {/* Rental Schedule Card */}
              <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-3">
                <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                  Rental Itinerary Schedule
                </h4>
                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div>
                    <span className="text-slate-400 block mb-0.5">Pickup Date:</span>
                    <span className="font-semibold text-white flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-sky-400" />
                      {startDate}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block mb-0.5">Return Date:</span>
                    <span className="font-semibold text-white flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-sky-400" />
                      {endDate}
                    </span>
                  </div>
                </div>
                <div className="pt-2 border-t border-slate-800/80 flex justify-between text-xs text-slate-400">
                  <span>Total Duration:</span>
                  <span className="font-mono text-white font-bold">{durationDays} {durationDays === 1 ? 'day' : 'days'}</span>
                </div>
                {(booking.pickupLocation || booking.returnLocation) && (
                  <div className="pt-2 border-t border-slate-800/80 space-y-1 text-xs">
                    {booking.pickupLocation && (
                      <p className="text-slate-400">
                        Pickup: <span className="text-slate-200">{booking.pickupLocation}</span>
                      </p>
                    )}
                    {booking.returnLocation && (
                      <p className="text-slate-400">
                        Return: <span className="text-slate-200">{booking.returnLocation}</span>
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>


            {/* Right: Garage Host & Pickup Station */}
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 text-sky-400" />
                    Pickup Station & Host
                  </h4>
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-400">
                    <ShieldCheck className="w-3 h-3" /> Certified Garage
                  </span>
                </div>

                <div className="space-y-1.5 text-xs">
                  <p className="font-bold text-white text-sm">
                    {garage.name || booking.garageName || 'DriveElite Certified Station'}
                  </p>
                  <p className="text-slate-400 flex items-start gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
                    <span>{garage.address || booking.garageAddress || 'Verified Station'}, {garage.city || booking.garageCity}</span>
                  </p>
                  {garage.phone && (
                    <p className="text-slate-400 flex items-center gap-1.5 pt-1">
                      <Phone className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                      <a href={`tel:${garage.phone}`} className="hover:text-white transition-colors">{garage.phone}</a>
                    </p>
                  )}
                </div>

                <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 text-[11px] text-slate-400 space-y-1">
                  <p className="font-semibold text-slate-300">Station Instructions:</p>
                  <p>• Present your driving license and booking #{booking.id} upon arrival.</p>
                  <p>• Vehicle inspection report will be countersigned before keys handover.</p>
                </div>
              </div>

              {/* Special Customer Notes */}
              {booking.notes && (
                <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 text-xs space-y-1">
                  <span className="font-bold text-slate-300 uppercase tracking-wider text-[10px]">Your Booking Notes</span>
                  <p className="text-slate-400 italic">"{booking.notes}"</p>
                </div>
              )}
            </div>
          </div>

          {/* Itemized Financial Ledger */}
          <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
            <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
              Financial Summary & Ledger
            </h4>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between text-slate-400">
                <span>Base Rate (₹{dailyRate} × {durationDays} days)</span>
                <span className="font-mono text-slate-200">₹{booking.totalPrice}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Comprehensive Insurance Protection</span>
                <span className="text-emerald-400 font-medium">Included (₹0)</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>24/7 Roadside Assistance & Breakdown Support</span>
                <span className="text-emerald-400 font-medium">Included (₹0)</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Applicable GST / Local Service Taxes</span>
                <span className="text-emerald-400 font-medium">Included in rate</span>
              </div>
              <div className="pt-3 border-t border-slate-800 flex justify-between text-sm">
                <span className="font-extrabold text-white">Total Amount</span>
                <span className="font-black text-xl text-sky-400">₹{booking.totalPrice}</span>
              </div>
            </div>
          </div>

          {/* Actions Bar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-800">
            <div className="text-xs text-slate-400 flex items-center gap-1.5">
              <Info className="w-4 h-4 text-sky-400 shrink-0" />
              <span>DriveElite guarantee: Flexible cancellation prior to trip start.</span>
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto">
              {canPay && (
                <button
                  type="button"
                  onClick={() => setShowPayModal(true)}
                  className="flex-1 sm:flex-none px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-lg shadow-emerald-500/20 transition-all flex items-center justify-center gap-1.5"
                >
                  <CreditCard className="w-4 h-4" /> Pay ₹{booking.totalPrice} Now
                </button>
              )}

              {canCancel && (
                <button
                  type="button"
                  onClick={() => setShowCancelModal(true)}
                  className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-rose-500/20 border border-slate-700 hover:border-rose-500/40 text-slate-400 hover:text-rose-300 text-xs font-medium transition-colors"
                >
                  Cancel Booking
                </button>
              )}

              {catalogCarId && (
                <Link
                  to={`/cars/${catalogCarId}`}
                  className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 border border-sky-500/30 text-sky-300 text-xs font-semibold text-center transition-colors"
                >
                  View Vehicle Catalog
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Cancellation Modal */}
      {showCancelModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="max-w-md w-full bg-slate-900 border border-slate-700 rounded-3xl p-6 space-y-5 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="w-14 h-14 rounded-2xl bg-rose-500/10 text-rose-400 flex items-center justify-center mx-auto">
              <AlertCircle className="w-7 h-7" />
            </div>

            <div className="text-center space-y-2">
              <h3 className="text-lg font-bold text-white">Confirm Cancellation</h3>
              <p className="text-xs text-slate-400">
                Are you sure you want to cancel booking <span className="text-white font-mono font-semibold">#{booking.id}</span>? The reserved vehicle slot will be released back to the garage fleet.
              </p>
            </div>

            {actionError && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
                {actionError}
              </div>
            )}

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => { setActionError(''); setShowCancelModal(false); }}
                className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium transition-colors"
              >
                Go Back
              </button>
              <button
                type="button"
                onClick={handleCancel}
                disabled={actionLoading}
                className="flex-1 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-600 text-white text-xs font-bold transition-colors shadow-lg shadow-rose-500/20"
              >
                {actionLoading ? 'Cancelling...' : 'Confirm Cancellation'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Pay Online Modal */}
      {showPayModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="max-w-md w-full bg-slate-900 border border-slate-700 rounded-3xl p-6 sm:p-7 space-y-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div className="flex items-center gap-2 text-white font-bold text-base">
                <CreditCard className="w-5 h-5 text-emerald-400" />
                <span>Complete Reservation Payment</span>
              </div>
              <button
                onClick={() => { setActionError(''); setShowPayModal(false); }}
                className="text-slate-400 hover:text-white text-xs"
              >
                Close
              </button>
            </div>

            {actionError && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
                {actionError}
              </div>
            )}

            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2 text-xs">
              <div className="flex justify-between text-slate-400">
                <span>Booking Reference:</span>
                <span className="font-semibold text-white">#{booking.id}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Vehicle:</span>
                <span className="text-slate-200">{car.name || booking.carName}</span>
              </div>
              <div className="flex justify-between text-slate-400 pt-2 border-t border-slate-800/80">
                <span className="font-bold text-white">Total Charge:</span>
                <span className="font-black text-lg text-emerald-400">₹{booking.totalPrice}</span>
              </div>
            </div>

            <form onSubmit={handlePay} className="space-y-3">
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-300">Card Number</label>
                <input
                  type="text"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  required
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white font-mono focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-300">Expiry Date</label>
                  <input
                    type="text"
                    value={expiry}
                    onChange={(e) => setExpiry(e.target.value)}
                    required
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white font-mono focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-300">CVV</label>
                  <input
                    type="password"
                    maxLength={4}
                    value={cvv}
                    onChange={(e) => setCvv(e.target.value)}
                    required
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white font-mono focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={actionLoading}
                className="w-full py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-bold text-xs shadow-lg shadow-emerald-500/25 transition-all flex items-center justify-center gap-2 mt-4"
              >
                {actionLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                    <span>Processing Payment...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    <span>Pay ₹{booking.totalPrice} & Confirm</span>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
