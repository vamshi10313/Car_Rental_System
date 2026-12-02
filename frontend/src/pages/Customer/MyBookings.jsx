import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { bookingApi } from '../../api';
import {
  Calendar,
  Clock,
  MapPin,
  Car,
  CreditCard,
  XCircle,
  CheckCircle2,
  AlertCircle,
  FileText,
  DollarSign,
} from 'lucide-react';

export const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState(null);
  const [invoiceBooking, setInvoiceBooking] = useState(null);

  const fetchBookings = async () => {
    try {
      const res = await bookingApi.getMyBookings();
      if (res.success && res.data) {
        setBookings(res.data);
      }
    } catch (err) {
      setError(err.message || 'Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleCancel = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this reservation?')) return;

    setActionLoading(id);
    try {
      const res = await bookingApi.cancelBooking(id);
      if (res.success) {
        setBookings((prev) => prev.map((b) => (b.id === id ? res.data : b)));
      }
    } catch (err) {
      alert(err.message || 'Failed to cancel booking');
    } finally {
      setActionLoading(null);
    }
  };

  const handlePay = async (id) => {
    setActionLoading(id);
    try {
      const res = await bookingApi.payBooking(id);
      if (res.success) {
        setBookings((prev) => prev.map((b) => (b.id === id ? res.data : b)));
      }
    } catch (err) {
      alert(err.message || 'Payment simulation failed');
    } finally {
      setActionLoading(null);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'APPROVED':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
            Approved
          </span>
        );
      case 'PENDING':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/15 text-amber-400 border border-amber-500/30">
            Pending Approval
          </span>
        );
      case 'REJECTED':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-500/15 text-rose-400 border border-rose-500/30">
            Rejected
          </span>
        );
      case 'CANCELLED':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-700/50 text-slate-400 border border-slate-600">
            Cancelled
          </span>
        );
      case 'COMPLETED':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-sky-500/15 text-sky-400 border border-sky-500/30">
            Completed
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-800 text-slate-300">
            {status}
          </span>
        );
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-sky-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-1.5 text-sky-400 text-xs font-semibold tracking-wider uppercase mb-1">
          <Calendar className="w-4 h-4" />
          Customer Portal
        </div>
        <h1 className="text-3xl font-extrabold text-white">My Reservations</h1>
        <p className="text-sm text-slate-400 mt-1">
          Track the status of your vehicle rental bookings, payments, and receipts.
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4" />
          <span>{error}</span>
        </div>
      )}

      {bookings.length === 0 ? (
        <div className="p-16 rounded-2xl glass-card border border-slate-800 text-center space-y-4">
          <Car className="w-12 h-12 text-slate-600 mx-auto" />
          <h3 className="text-lg font-bold text-white">No Bookings Yet</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            You haven't reserved any vehicles yet. Explore our luxury fleet to get started!
          </p>
          <Link
            to="/cars"
            className="inline-block px-5 py-2.5 bg-sky-500 hover:bg-sky-400 font-semibold text-xs text-white rounded-xl transition-colors shadow-md shadow-sky-500/20"
          >
            Browse Available Cars
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => (
            <div
              key={booking.id}
              className="p-6 rounded-2xl glass-panel border border-slate-800 hover:border-slate-700 transition-all flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6"
            >
              {/* Left: Car Photo & Details */}
              <div className="flex items-center gap-5 w-full lg:w-auto">
                <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-xl overflow-hidden bg-slate-950 flex-shrink-0 border border-slate-800">
                  <img
                    src={booking.carImageUrl || 'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800&auto=format&fit=crop&q=80'}
                    alt={booking.carName}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="space-y-1.5 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-semibold text-sky-400 uppercase">{booking.brandName}</span>
                    <span className="text-xs text-slate-500 font-mono">#{booking.id}</span>
                    {getStatusBadge(booking.status)}
                  </div>
                  <h3 className="text-lg font-bold text-white">{booking.carName}</h3>
                  {booking.garageName && (
                    <p className="text-xs text-cyan-400 font-medium flex items-center gap-1">
                      <span>🏢 {booking.garageName}</span>
                      {booking.garageCity && <span className="text-slate-500">• {booking.garageCity}</span>}
                    </p>
                  )}
                  <div className="flex items-center gap-4 text-xs text-slate-400 flex-wrap">
                    <div className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-sky-400" />
                      <span>{booking.fromDate} → {booking.toDate}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      <span>{booking.days} Day(s)</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 text-[11px] text-slate-400">
                    <MapPin className="w-3.5 h-3.5 text-slate-500" />
                    <span>Pickup: {booking.pickupLocation || booking.garageAddress || 'Main Hub'}</span>
                  </div>
                </div>
              </div>

              {/* Right: Pricing & Actions */}
              <div className="flex flex-row lg:flex-col items-center lg:items-end justify-between w-full lg:w-auto border-t lg:border-t-0 pt-4 lg:pt-0 border-slate-800 gap-3">
                <div className="text-left lg:text-right">
                  <span className="text-xs text-slate-400 block">Total Rental Cost</span>
                  <span className="text-xl font-extrabold text-white font-mono">₹{booking.totalPrice}</span>
                  <span className="text-[10px] text-slate-400 block mt-0.5">
                    Payment: <strong className={booking.paymentStatus === 'PAID' ? 'text-emerald-400' : 'text-amber-400'}>{booking.paymentStatus}</strong>
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setInvoiceBooking(booking)}
                    className="p-2 text-xs font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-xl transition-colors flex items-center gap-1"
                    title="View Receipt"
                  >
                    <FileText className="w-4 h-4" />
                    <span className="hidden sm:inline">Receipt</span>
                  </button>

                  {booking.status === 'APPROVED' && booking.paymentStatus === 'PENDING' && (
                    <button
                      onClick={() => handlePay(booking.id)}
                      disabled={actionLoading === booking.id}
                      className="px-3 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 rounded-xl transition-colors flex items-center gap-1 shadow-md shadow-emerald-600/20"
                    >
                      <CreditCard className="w-3.5 h-3.5" />
                      Pay Now
                    </button>
                  )}

                  {(booking.status === 'PENDING' || booking.status === 'APPROVED') && (
                    <button
                      onClick={() => handleCancel(booking.id)}
                      disabled={actionLoading === booking.id}
                      className="px-3 py-2 text-xs font-semibold text-rose-300 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 rounded-xl transition-colors flex items-center gap-1"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Invoice / Receipt Modal */}
      {invoiceBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="relative w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-lg font-bold text-white">Rental Invoice</h3>
                <p className="text-xs text-sky-400 font-mono">Invoice #{invoiceBooking.id}</p>
              </div>
              <button
                onClick={() => setInvoiceBooking(null)}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                <p className="text-slate-400">Rented Vehicle:</p>
                <p className="text-sm font-bold text-white">{invoiceBooking.brandName} {invoiceBooking.carName}</p>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                  <p className="text-slate-400">Pick-up Date:</p>
                  <p className="font-semibold text-white">{invoiceBooking.fromDate}</p>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                  <p className="text-slate-400">Return Date:</p>
                  <p className="font-semibold text-white">{invoiceBooking.toDate}</p>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                <div className="flex justify-between text-slate-400">
                  <span>Duration:</span>
                  <span className="text-white font-medium">{invoiceBooking.days} Day(s)</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Rate:</span>
                  <span className="text-white font-mono">₹{invoiceBooking.pricePerDay}/day</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Insurance:</span>
                  <span className="text-emerald-400 font-medium">₹0 (Complimentary)</span>
                </div>
                <div className="border-t border-slate-800 pt-1.5 flex justify-between font-bold text-sm">
                  <span className="text-slate-200">Total Amount:</span>
                  <span className="text-sky-400 font-mono">₹{invoiceBooking.totalPrice}</span>
                </div>
              </div>

              <div className="flex justify-between items-center text-slate-400 pt-2 text-[11px]">
                <span>Booking Status: <strong>{invoiceBooking.status}</strong></span>
                <span>Payment: <strong className="text-emerald-400">{invoiceBooking.paymentStatus}</strong></span>
              </div>
            </div>

            <button
              onClick={() => window.print()}
              className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs rounded-xl transition-colors"
            >
              Print Receipt
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
