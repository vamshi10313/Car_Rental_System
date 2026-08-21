import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { carApi, bookingApi } from '../api';
import { useAuth } from '../context/AuthContext';
import {
  Car,
  Fuel,
  Gauge,
  Users,
  Calendar,
  DollarSign,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  Sparkles,
} from 'lucide-react';

export const CarDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const [car, setCar] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Booking Form State
  const getTodayStr = () => new Date().toISOString().split('T')[0];
  const getTomorrowStr = () => {
    const d = new Date();
    d.setDate(d.getDate() + 3);
    return d.toISOString().split('T')[0];
  };

  const [fromDate, setFromDate] = useState(getTodayStr());
  const [toDate, setToDate] = useState(getTomorrowStr());
  const [pickupLocation, setPickupLocation] = useState('');
  const [returnLocation, setReturnLocation] = useState('');
  const [notes, setNotes] = useState('');
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingError, setBookingError] = useState('');
  const [bookingSuccess, setBookingSuccess] = useState(false);

  useEffect(() => {
    const fetchCar = async () => {
      try {
        const res = await carApi.getCarById(id);
        if (res.success && res.data) {
          setCar(res.data);
          const defaultLoc = res.data.garageAddress || `${res.data.garageName || 'Main Garage Hub'}, ${res.data.garageCity || 'Downtown'}`;
          setPickupLocation(defaultLoc);
          setReturnLocation(defaultLoc);
        }
      } catch (err) {
        setError(err.message || 'Vehicle not found');
      } finally {
        setLoading(false);
      }
    };
    fetchCar();
  }, [id]);

  const calculateDays = () => {
    if (!fromDate || !toDate) return 1;
    const start = new Date(fromDate);
    const end = new Date(toDate);
    const diffTime = end.getTime() - start.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 1;
  };

  const checkDateOverlap = (start, end) => {
    if (!car?.bookedDateRanges || !start || !end) return false;
    const s = new Date(start);
    const e = new Date(end);
    return car.bookedDateRanges.some((range) => {
      const rs = new Date(range.fromDate);
      const re = new Date(range.toDate);
      return !(e < rs || s > re);
    });
  };

  const isRangeBooked = checkDateOverlap(fromDate, toDate);

  const days = calculateDays();
  const totalCost = car ? (days * car.pricePerDay).toFixed(2) : 0;

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    if (isRangeBooked) {
      setBookingError('Selected dates conflict with an existing reservation. Please pick available dates.');
      return;
    }

    setBookingLoading(true);
    setBookingError('');

    try {
      const payload = {
        carId: Number(id),
        fromDate,
        toDate,
        pickupLocation,
        returnLocation,
        notes,
      };

      const res = await bookingApi.createBooking(payload);
      if (res.success) {
        setBookingSuccess(true);
      }
    } catch (err) {
      setBookingError(err.message || 'Failed to complete booking');
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-sky-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (error || !car) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <AlertCircle className="w-12 h-12 text-rose-400 mx-auto" />
        <h2 className="text-2xl font-bold text-white">Vehicle Not Found</h2>
        <p className="text-sm text-slate-400">{error || 'The requested car listing could not be found.'}</p>
        <Link to="/cars" className="inline-block px-5 py-2.5 bg-sky-500 text-white rounded-xl text-xs font-semibold">
          Return to Fleet
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Back button */}
      <Link
        to="/cars"
        className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to all cars
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: Vehicle Image & Specs */}
        <div className="lg:col-span-2 space-y-6">
          {/* Main Image */}
          <div className="relative rounded-3xl overflow-hidden glass-card border border-slate-800 bg-slate-950 h-96 sm:h-[480px]">
            <img
              src={car.imageUrl || 'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800&auto=format&fit=crop&q=80'}
              alt={car.name}
              className="w-full h-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-90" />

            <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between">
              <div>
                <span className="px-3 py-1 rounded-md text-xs font-bold bg-sky-500/20 text-sky-400 border border-sky-500/30 backdrop-blur-md mb-2 inline-block">
                  {car.brandName}
                </span>
                <h1 className="text-3xl sm:text-4xl font-extrabold text-white">{car.name}</h1>
                <p className="text-xs text-slate-300 mt-1">Model Year: {car.modelYear || 2024} • Color: {car.color || 'Standard'}</p>
              </div>

              <div className="text-right">
                <span className="text-3xl sm:text-4xl font-extrabold text-white">${car.pricePerDay}</span>
                <span className="text-xs text-slate-400 block">/ day</span>
              </div>
            </div>
          </div>

          {/* Vehicle Specifications Grid */}
          <div className="p-6 rounded-2xl glass-panel border border-slate-800 space-y-4">
            <h3 className="text-base font-bold text-white">Technical Specifications</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 flex items-center gap-3">
                <Gauge className="w-6 h-6 text-sky-400" />
                <div>
                  <p className="text-[10px] text-slate-400 uppercase tracking-wider">Transmission</p>
                  <p className="text-sm font-semibold text-white capitalize">{car.transmission?.toLowerCase()}</p>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 flex items-center gap-3">
                <Fuel className="w-6 h-6 text-emerald-400" />
                <div>
                  <p className="text-[10px] text-slate-400 uppercase tracking-wider">Fuel System</p>
                  <p className="text-sm font-semibold text-white capitalize">{car.fuelType?.toLowerCase()}</p>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 flex items-center gap-3">
                <Users className="w-6 h-6 text-purple-400" />
                <div>
                  <p className="text-[10px] text-slate-400 uppercase tracking-wider">Capacity</p>
                  <p className="text-sm font-semibold text-white">{car.seatingCapacity || 5} Passengers</p>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 flex items-center gap-3">
                <ShieldCheck className="w-6 h-6 text-amber-400" />
                <div>
                  <p className="text-[10px] text-slate-400 uppercase tracking-wider">Status</p>
                  <p className="text-sm font-semibold text-white">
                    {car.available ? 'Ready for Rent' : car.isCurrentlyBooked ? 'Currently Booked' : 'In Maintenance'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Active Reservations / Booked Ranges Notice */}
          {car.bookedDateRanges && car.bookedDateRanges.length > 0 && (
            <div className="p-6 rounded-2xl glass-panel border border-amber-500/30 bg-amber-950/10 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-400 uppercase tracking-wider">
                <Calendar className="w-4 h-4" />
                Active Reservations / Reserved Dates
              </div>
              <p className="text-xs text-slate-300">
                This vehicle is reserved for the following periods. Please choose your trip dates outside these intervals:
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                {car.bookedDateRanges.map((range, idx) => (
                  <span
                    key={idx}
                    className="px-3 py-1.5 rounded-xl bg-slate-900 border border-amber-500/30 text-amber-300 text-xs font-mono font-medium flex items-center gap-1.5"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
                    {range.fromDate} → {range.toDate} ({range.status})
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Garage / Rental Shop Details Card */}
          {car.garageName && (
            <div className="p-6 rounded-2xl glass-panel border border-cyan-500/30 bg-gradient-to-r from-slate-950 via-slate-900 to-cyan-950/20 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-bold text-cyan-400 uppercase tracking-wider">
                  <span className="w-2 h-2 rounded-full bg-cyan-400"></span>
                  Rental Shop Location
                </div>
                {car.garageId && (
                  <Link
                    to={`/garages/${car.garageId}`}
                    className="text-xs font-semibold text-cyan-400 hover:underline"
                  >
                    View Garage Profile →
                  </Link>
                )}
              </div>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h4 className="text-lg font-bold text-white">{car.garageName}</h4>
                  <p className="text-xs text-slate-300 flex items-center gap-1.5 mt-1">
                    <span>📍 {car.garageAddress || car.garageCity}</span>
                  </p>
                </div>
                {car.registrationNumber && (
                  <div className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-right">
                    <span className="block text-[10px] text-slate-500 uppercase font-semibold">Plate #</span>
                    <span className="text-xs font-mono text-white font-bold">{car.registrationNumber}</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Description */}
          <div className="p-6 rounded-2xl glass-panel border border-slate-800 space-y-3">
            <h3 className="text-base font-bold text-white">Vehicle Description</h3>
            <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">
              {car.description ||
                'This vehicle provides the perfect balance of prestige, technology, and performance. Features responsive handling, executive leather interior, active driver assistance package, and multi-zone climate control.'}
            </p>
          </div>
        </div>

        {/* Right Col: Interactive Reservation Booking Form */}
        <div className="space-y-6">
          <div className="p-6 rounded-3xl glass-panel border border-slate-800 sticky top-24 space-y-6">
            <div>
              <div className="inline-flex items-center gap-1 text-sky-400 text-xs font-semibold uppercase tracking-wider mb-1">
                <Sparkles className="w-3.5 h-3.5" />
                Direct Reservation
              </div>
              <h2 className="text-xl font-bold text-white">Book This Car</h2>
              <p className="text-xs text-slate-400 mt-0.5">Instant booking with transparent pricing</p>
            </div>

            {bookingSuccess ? (
              <div className="p-6 rounded-2xl bg-emerald-950/80 border border-emerald-500/40 text-center space-y-4">
                <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
                <h3 className="text-lg font-bold text-white">Reservation Confirmed!</h3>
                <p className="text-xs text-emerald-200">
                  Your reservation request has been received and is pending admin approval.
                </p>
                <div className="pt-2 flex flex-col gap-2">
                  <Link
                    to="/my-bookings"
                    className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-400 font-semibold text-xs text-white rounded-xl transition-colors"
                  >
                    View My Bookings
                  </Link>
                  <button
                    onClick={() => setBookingSuccess(false)}
                    className="text-xs text-slate-400 hover:text-white"
                  >
                    Book Another Range
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleBookingSubmit} className="space-y-4">
                {bookingError && (
                  <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center gap-2 text-rose-300 text-xs">
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                    <span>{bookingError}</span>
                  </div>
                )}

                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-300">Pick-up Date</label>
                  <input
                    type="date"
                    min={getTodayStr()}
                    value={fromDate}
                    onChange={(e) => setFromDate(e.target.value)}
                    required
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-300">Return Date</label>
                  <input
                    type="date"
                    min={fromDate || getTodayStr()}
                    value={toDate}
                    onChange={(e) => setToDate(e.target.value)}
                    required
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-300">Pick-up Location</label>
                  <input
                    type="text"
                    value={pickupLocation}
                    onChange={(e) => setPickupLocation(e.target.value)}
                    required
                    placeholder="Terminal or Downtown"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-300">Return Location</label>
                  <input
                    type="text"
                    value={returnLocation}
                    onChange={(e) => setReturnLocation(e.target.value)}
                    required
                    placeholder="Terminal or Downtown"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-300">Special Notes</label>
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Any custom preferences or flight arrival details..."
                    rows={2}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-500 resize-none"
                  />
                </div>

                {isRangeBooked && (
                  <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center gap-2 text-amber-300 text-xs">
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                    <span>Selected dates overlap with an active reservation ({fromDate} to {toDate}). Please select different dates.</span>
                  </div>
                )}

                {/* Price Breakdown */}
                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2 text-xs">
                  <div className="flex justify-between text-slate-400">
                    <span>${car.pricePerDay} × {days} Day(s)</span>
                    <span className="text-white font-mono">${(days * car.pricePerDay).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Insurance & Roadside</span>
                    <span className="text-emerald-400 font-medium">Included ($0)</span>
                  </div>
                  <div className="border-t border-slate-800 pt-2 flex justify-between items-baseline">
                    <span className="font-bold text-white">Estimated Total:</span>
                    <span className="text-xl font-extrabold text-sky-400 font-mono">${totalCost}</span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={bookingLoading || isRangeBooked || !car.available}
                  className="w-full py-3 bg-sky-500 hover:bg-sky-400 disabled:opacity-50 disabled:cursor-not-allowed font-bold text-sm text-white rounded-xl shadow-lg shadow-sky-500/25 transition-all flex items-center justify-center gap-2"
                >
                  {bookingLoading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Processing...
                    </>
                  ) : isRangeBooked ? (
                    'Dates Not Available'
                  ) : !car.available ? (
                    car.isCurrentlyBooked ? 'Currently Booked' : 'Currently Unavailable'
                  ) : (
                    'Reserve Now'
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
