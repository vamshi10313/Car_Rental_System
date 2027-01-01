import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { X, AlertCircle, CheckCircle2 } from 'lucide-react';
import { customerApi } from '../api';
import { useAuth } from '../context/AuthContext';

export const BookingModal = ({ car, isOpen = true, initialStartDate, initialEndDate, onClose, onSuccess }) => {
  const { isAuthenticated, isCustomer } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const getTodayStr = () => new Date().toISOString().split('T')[0];
  const getTomorrowStr = () => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  };

  const defaultLocation = car?.garageAddress || `${car?.garageName || 'Main Hub'}, ${car?.garageCity || 'Downtown'}`;

  const [fromDate, setFromDate] = useState(initialStartDate || getTodayStr());
  const [toDate, setToDate] = useState(initialEndDate || getTomorrowStr());
  const [pickupLocation, setPickupLocation] = useState(defaultLocation);
  const [returnLocation, setReturnLocation] = useState(defaultLocation);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [days, setDays] = useState(1);
  const [totalPrice, setTotalPrice] = useState(0);

  useEffect(() => {
    if (isOpen && car) {
      const nextLoc = car.garageAddress || `${car.garageName || 'Main Hub'}, ${car.garageCity || 'Downtown'}`;
      setFromDate(initialStartDate || getTodayStr());
      setToDate(initialEndDate || getTomorrowStr());
      setPickupLocation(nextLoc);
      setReturnLocation(nextLoc);
      setError('');
    }
  }, [car, isOpen, initialStartDate, initialEndDate]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const isInvalidDateOrder = Boolean(fromDate && toDate && toDate < fromDate);

  useEffect(() => {
    if (fromDate && toDate) {
      if (toDate < fromDate) {
        setDays(0);
        setTotalPrice(0);
        return;
      }
      const start = new Date(fromDate);
      const end = new Date(toDate);
      const diffTime = end.getTime() - start.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      const calculatedDays = diffDays > 0 ? diffDays : 1;
      setDays(calculatedDays);

      if (car?.pricePerDay) {
        setTotalPrice(Number((calculatedDays * car.pricePerDay).toFixed(2)));
      }
    }
  }, [fromDate, toDate, car]);

  const checkDateOverlap = (start, end) => {
    if (!car?.bookedDateRanges || !start || !end || end < start) return false;
    const s = new Date(start);
    const e = new Date(end);
    return car.bookedDateRanges.some((range) => {
      const rs = new Date(range.fromDate);
      const re = new Date(range.toDate);
      return !(e < rs || s > re);
    });
  };

  const isRangeBooked = checkDateOverlap(fromDate, toDate);

  if (!isOpen || !car) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/login', { state: { from: location } });
      return;
    }

    if (!isCustomer) {
      setError('Only Customer accounts can reserve vehicles.');
      return;
    }

    if (isInvalidDateOrder) {
      setError('Return date must be on or after the pick-up date.');
      return;
    }

    if (!car.available) {
      setError('This car is currently marked as unavailable for booking.');
      return;
    }

    if (isRangeBooked) {
      setError('Selected dates conflict with an existing reservation. Please select different dates.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const payload = {
        carId: car.id,
        fromDate,
        toDate,
        pickupLocation,
        returnLocation,
        notes,
      };

      const res = await customerApi.createBooking(payload);
      if (res.success) {
        if (onSuccess) onSuccess(res.data);
        onClose();
      }
    } catch (err) {
      setError(err.message || 'Failed to submit booking reservation');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
    >
      <div
        className="relative w-full max-w-lg rounded-2xl bg-slate-900 border border-slate-800 p-6 shadow-2xl max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div>
            <h3 id="booking-modal-title" className="text-xl font-bold text-white">Reserve Vehicle</h3>
            <div className="flex items-center gap-2 mt-0.5">
              <p className="text-xs text-sky-400 font-bold">{car.brandName} {car.name}</p>
              {car.garageName && (
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/20 font-medium">
                  🏢 {car.garageName}
                </span>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close booking dialog"
            className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {(error || isInvalidDateOrder) && (
          <div className="mt-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center gap-2 text-rose-300 text-xs">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error || 'Return date must be on or after the pick-up date.'}</span>
          </div>
        )}

        {isRangeBooked && (
          <div className="mt-4 p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center gap-2 text-amber-300 text-xs">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>Selected dates overlap with an active reservation ({fromDate} to {toDate}). Please select different dates.</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="booking-from-date" className="block text-xs font-semibold text-slate-300 mb-1">Pick-up Date</label>
              <div className="relative">
                <input
                  id="booking-from-date"
                  type="date"
                  min={getTodayStr()}
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                  required
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-500"
                />
              </div>
            </div>

            <div>
              <label htmlFor="booking-to-date" className="block text-xs font-semibold text-slate-300 mb-1">Return Date</label>
              <div className="relative">
                <input
                  id="booking-to-date"
                  type="date"
                  min={fromDate || getTodayStr()}
                  value={toDate}
                  onChange={(e) => setToDate(e.target.value)}
                  required
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-500"
                />
              </div>
            </div>
          </div>

          <div>
            <label htmlFor="booking-pickup-location" className="block text-xs font-semibold text-slate-300 mb-1">Pick-up Location</label>
            <input
              id="booking-pickup-location"
              type="text"
              value={pickupLocation}
              onChange={(e) => setPickupLocation(e.target.value)}
              placeholder="e.g. Airport Terminal 2, T3 IGI or Hotel Lobby"
              required
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-500"
            />
          </div>

          <div>
            <label htmlFor="booking-return-location" className="block text-xs font-semibold text-slate-300 mb-1">Return Location</label>
            <input
              id="booking-return-location"
              type="text"
              value={returnLocation}
              onChange={(e) => setReturnLocation(e.target.value)}
              placeholder="e.g. Airport Terminal 2, T3 IGI or Hotel Lobby"
              required
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-500"
            />
          </div>

          <div>
            <label htmlFor="booking-notes" className="block text-xs font-semibold text-slate-300 mb-1">Special Notes (Optional)</label>
            <textarea
              id="booking-notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Flight details, child car seats, charging preferences..."
              rows={2}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-500 resize-none"
            />
          </div>

          {/* Pricing Calculation Summary */}
          <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-1.5 text-xs">
            <div className="flex justify-between text-slate-400">
              <span>Rate per day:</span>
              <span className="text-white font-mono">₹{car.pricePerDay}</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Rental duration:</span>
              <span className="text-white font-medium">{days} Day(s)</span>
            </div>
            <div className="border-t border-slate-800 pt-1.5 flex justify-between items-baseline font-bold">
              <span className="text-slate-200">Estimated Total:</span>
              <span className="text-lg text-sky-400 font-extrabold font-mono">₹{totalPrice}</span>
            </div>
          </div>

          {/* Actions */}
          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || isRangeBooked || isInvalidDateOrder || !car.available}
              className="px-5 py-2.5 text-xs font-semibold text-white bg-sky-500 hover:bg-sky-400 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl shadow-lg shadow-sky-500/25 transition-all flex items-center gap-2"
            >
              {loading ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Submitting...
                </>
              ) : isRangeBooked ? (
                'Dates Not Available'
              ) : !car.available ? (
                car.isCurrentlyBooked ? 'Currently Booked' : 'Unavailable for Rent'
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  Confirm Reservation
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
