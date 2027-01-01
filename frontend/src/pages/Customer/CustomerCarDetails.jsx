import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Car, Calendar, MapPin, Fuel, Gauge, Users, ShieldCheck, Heart,
  ArrowLeft, Clock, CheckCircle2, AlertCircle, Sparkles, Building2,
  Phone, Mail, FileText, ChevronRight, DollarSign, Info, Star
} from 'lucide-react';
import { customerApi, carApi } from '../../api';
import { useAuth } from '../../context/AuthContext';

export function CustomerCarDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user, isAuthenticated, isCustomer } = useAuth();

  const [car, setCar] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isFavorite, setIsFavorite] = useState(false);

  // Booking Widget State
  const [fromDate, setFromDate] = useState(() => {
    return searchParams.get('fromDate') || '';
  });
  const [toDate, setToDate] = useState(() => {
    return searchParams.get('toDate') || '';
  });
  const [specialNotes, setSpecialNotes] = useState('');
  const [checkingAvailability, setCheckingAvailability] = useState(false);
  const [availabilityResult, setAvailabilityResult] = useState(null);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingSuccessModal, setBookingSuccessModal] = useState(null);
  const [bookingError, setBookingError] = useState(null);

  // Fetch Car Details
  const fetchCar = async () => {
    setLoading(true);
    setError(null);
    try {
      const [carRes, favRes, reviewsRes] = await Promise.all([
        customerApi.getCarDetails(id),
        isAuthenticated && isCustomer ? customerApi.getFavorites().catch(() => ({ data: [] })) : Promise.resolve({ data: [] }),
        carApi.getCarReviews(id).catch(() => ({ data: [] }))
      ]);

      const carData = carRes?.data !== undefined ? carRes.data : carRes;
      setCar(carData);
      setReviews(Array.isArray(reviewsRes?.data) ? reviewsRes.data : (Array.isArray(reviewsRes) ? reviewsRes : []));

      const favList = Array.isArray(favRes) ? favRes : (favRes?.data || []);
      const isFav = favList.some((f) => String(f.carId || f.id || f.car?.id) === String(id));
      setIsFavorite(isFav);
    } catch (err) {
      console.error('Failed to load car details:', err);
      setError(err.message || 'Failed to load vehicle specifications.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchCar();
    }
  }, [id]);

  // Check Availability when dates change
  const handleCheckAvailability = async () => {
    if (!fromDate || !toDate) {
      setBookingError('Please specify both Pickup and Return dates.');
      return;
    }
    if (new Date(fromDate) > new Date(toDate)) {
      setBookingError('Return date must be equal to or after pickup date.');
      return;
    }

    setCheckingAvailability(true);
    setBookingError(null);
    try {
      const res = await customerApi.checkAvailability({
        carId: Number(id),
        fromDate: fromDate,
        toDate: toDate
      });
      const result = res?.data !== undefined ? res.data : res;
      setAvailabilityResult(result);
    } catch (err) {
      console.error('Availability check error:', err);
      setBookingError(err.message || 'Failed to verify live schedule availability.');
    } finally {
      setCheckingAvailability(false);
    }
  };

  useEffect(() => {
    if (!car) return;
    if (fromDate && toDate) {
      if (toDate < fromDate) {
        setAvailabilityResult(null);
        setBookingError('Return date must be equal to or after pickup date.');
        return;
      }
      handleCheckAvailability();
    } else {
      setAvailabilityResult(null);
    }
  }, [fromDate, toDate, car]);

  // Handle Favorite Toggle
  const handleToggleFavorite = async () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/cars/${id}` } });
      return;
    }
    try {
      if (isFavorite) {
        await customerApi.removeFavorite(id);
        setIsFavorite(false);
      } else {
        await customerApi.addFavorite(id);
        setIsFavorite(true);
      }
    } catch (err) {
      console.error('Failed to toggle favorite:', err);
    }
  };

  // Calculate Duration and Price (matches backend ChronoUnit.DAYS.between with minimum 1 day)
  const calculateDuration = () => {
    if (!fromDate || !toDate) return 0;
    const start = new Date(fromDate);
    const end = new Date(toDate);
    const diffDays = Math.round((end - start) / (1000 * 60 * 60 * 24));
    return Math.max(1, diffDays);
  };

  const days = availabilityResult?.days || calculateDuration();
  const estimatedTotal = availabilityResult?.totalAmount > 0
    ? availabilityResult.totalAmount
    : (car ? (days * (car.pricePerDay || 0)) : 0);

  // Handle Booking Creation
  const todayStr = new Date().toISOString().split('T')[0];
  const isInvalidDates = !fromDate || !toDate || fromDate < todayStr || toDate < fromDate;

  const handleCreateBooking = async (e) => {
    e.preventDefault();
    if (!car?.available) {
      setBookingError('This vehicle is currently marked as unavailable.');
      return;
    }
    if (isInvalidDates) {
      setBookingError('Please select valid pickup and return dates (today or later).');
      return;
    }
    if (availabilityResult && !availabilityResult.available) {
      setBookingError(availabilityResult.message || 'Vehicle is unavailable for selected dates.');
      return;
    }

    setBookingLoading(true);
    setBookingError(null);
    try {
      const payload = {
        carId: Number(id),
        fromDate: fromDate,
        toDate: toDate,
        pickupLocation: car.garage?.address || car.garageAddress || undefined,
        returnLocation: car.garage?.address || car.garageAddress || undefined,
        notes: specialNotes.trim() || undefined
      };

      const res = await customerApi.createBooking(payload);
      const createdBooking = res?.data !== undefined ? res.data : res;
      setBookingSuccessModal(createdBooking);
    } catch (err) {
      console.error('Failed to create booking:', err);
      setBookingError(err.message || 'Booking submission failed. Please check availability.');
    } finally {
      setBookingLoading(false);
    }
  };


  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6">
        <div className="flex flex-col items-center gap-4 text-slate-400">
          <div className="w-10 h-10 border-4 border-sky-500/20 border-t-sky-500 rounded-full animate-spin" />
          <p className="text-xs font-medium">Loading vehicle details...</p>
        </div>
      </div>
    );
  }

  if (error || !car) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-3xl p-8 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-rose-500/10 text-rose-400 flex items-center justify-center mx-auto">
            <AlertCircle className="w-7 h-7" />
          </div>
          <h2 className="text-lg font-bold text-white">Vehicle Not Found</h2>
          <p className="text-xs text-slate-400">{error || 'The requested car is unavailable or does not exist.'}</p>
          <Link
            to="/cars"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-sky-500 text-white text-xs font-semibold hover:bg-sky-400 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Fleet
          </Link>
        </div>
      </div>
    );
  }

  const isElectric = car.fuelType === 'ELECTRIC';

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Breadcrumb Navigation */}
        <nav className="flex items-center gap-2 text-xs text-slate-400">
          <Link to={isAuthenticated ? '/customer/home' : '/'} className="hover:text-white transition-colors">
            {isAuthenticated ? 'Dashboard' : 'Home'}
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
          <Link to="/cars" className="hover:text-white transition-colors">
            Fleet Catalog
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
          <span className="text-sky-400 font-medium truncate max-w-xs">{car.name}</span>
        </nav>

        {/* Main Grid: Details (Left 7 cols) + Booking Widget (Right 5 cols) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: Vehicle Visuals & Specs */}
          <div className="lg:col-span-7 space-y-6">
            {/* Main Visual Card */}
            <div className="relative rounded-3xl overflow-hidden bg-slate-900 border border-slate-800 shadow-2xl">
              <div className="relative h-80 sm:h-96 w-full bg-slate-950 overflow-hidden">
                <img
                  src={car.imageUrl || 'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800&auto=format&fit=crop&q=80'}
                  alt={car.name}
                  className="w-full h-full object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-90" />

                {/* Top Badges */}
                <div className="absolute top-4 left-4 flex items-center gap-2">
                  <span className="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-900/90 text-sky-300 border border-slate-700 backdrop-blur-md">
                    {car.brandName || car.brand?.name || 'DriveElite'}
                  </span>
                  {car.modelYear && (
                    <span className="px-2.5 py-1.5 rounded-xl text-xs font-mono font-semibold bg-slate-900/80 text-slate-300 border border-slate-700/60 backdrop-blur-md">
                      {car.modelYear}
                    </span>
                  )}
                </div>

                {/* Favorite Button — only for authenticated customers */}
                {isAuthenticated && isCustomer && (
                  <button
                    onClick={handleToggleFavorite}
                    className={`absolute top-4 right-4 p-3 rounded-2xl backdrop-blur-md transition-all ${
                      isFavorite
                        ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40'
                        : 'bg-slate-900/80 text-slate-300 border border-slate-700/80 hover:text-white hover:bg-slate-800'
                    }`}
                    title={isFavorite ? 'Remove from wishlist' : 'Save to wishlist'}
                  >
                    <Heart className={`w-5 h-5 ${isFavorite ? 'fill-rose-500 text-rose-500' : ''}`} />
                  </button>
                )}

                {/* Bottom Overlay Title */}
                <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between">
                  <div>
                    <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                      {car.name}
                    </h1>
                    <p className="text-xs sm:text-sm text-slate-300 mt-1">
                      {car.carType} • {car.transmission} • {car.seatingCapacity || 5} Passenger
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-3xl font-black text-sky-400">₹{car.pricePerDay}</span>
                    <span className="text-xs text-slate-400 block font-medium">/ day standard rate</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Comprehensive Specifications */}
            <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 space-y-4 backdrop-blur-xl">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-sky-400" />
                Vehicle Specifications & Features
              </h2>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800/80">
                  <span className="text-[11px] text-slate-400 font-medium block mb-1">Transmission</span>
                  <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                    <Gauge className="w-4 h-4 text-sky-400" />
                    <span className="capitalize">{car.transmission?.toLowerCase()}</span>
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800/80">
                  <span className="text-[11px] text-slate-400 font-medium block mb-1">Fuel Type</span>
                  <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                    <Fuel className={`w-4 h-4 ${isElectric ? 'text-emerald-400' : 'text-amber-400'}`} />
                    <span className="capitalize">{car.fuelType?.toLowerCase()}</span>
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800/80">
                  <span className="text-[11px] text-slate-400 font-medium block mb-1">Seating</span>
                  <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                    <Users className="w-4 h-4 text-purple-400" />
                    <span>{car.seatingCapacity || 5} Passengers</span>
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800/80">
                  <span className="text-[11px] text-slate-400 font-medium block mb-1">Body Category</span>
                  <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                    <Car className="w-4 h-4 text-cyan-400" />
                    <span>{car.carType || 'Sedan'}</span>
                  </div>
                </div>
              </div>

              {/* Description */}
              <div className="pt-3 border-t border-slate-800/80">
                <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">Description</h3>
                <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                  {car.description ||
                    'DriveElite certified luxury vehicle. Meticulously inspected, sanitised, and serviced to meet the highest safety and performance standards for your journey.'}
                </p>
              </div>
            </div>

            {/* Garage & Pickup Location Card */}
            {(car.garage || car.garageName) && (
              <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 space-y-4 backdrop-blur-xl">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-sky-400" />
                    <h2 className="text-base font-bold text-white">Operating Garage & Host</h2>
                  </div>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-300 border border-emerald-500/30">
                    <ShieldCheck className="w-3.5 h-3.5" /> Verified Partner
                  </span>
                </div>

                <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <h3 className="text-sm font-bold text-white">
                      {car.garage?.name || car.garageName}
                    </h3>
                    <div className="flex items-center gap-1.5 text-xs text-slate-400">
                      <MapPin className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                      <span>{car.garage?.address || car.garageAddress || 'Verified Garage Station'}, {car.garage?.city || car.garageCity}</span>
                    </div>
                  </div>

                  {(car.garage?.phone || car.garagePhone) && (
                    <div className="flex items-center gap-2">
                      <a
                        href={`tel:${car.garage?.phone || car.garagePhone}`}
                        className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-medium text-slate-300 flex items-center gap-1.5 transition-colors"
                      >
                        <Phone className="w-3.5 h-3.5 text-sky-400" /> Contact Host
                      </a>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Verified Customer Reviews */}
            <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 space-y-4 backdrop-blur-xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                  <h2 className="text-base font-bold text-white">Customer Reviews</h2>
                </div>
                <span className="text-xs text-slate-400 font-semibold">{reviews.length} verified review(s)</span>
              </div>
              {reviews.length === 0 ? (
                <p className="text-xs text-slate-500">No public customer reviews for this vehicle yet.</p>
              ) : (
                <div className="space-y-3">
                  {reviews.map((r) => (
                    <div key={r.id} className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800/80 space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-white">{r.userName || r.customerName || 'Verified Customer'}</span>
                        <span className="inline-flex items-center gap-1 text-amber-400 font-bold">
                          <Star className="w-3.5 h-3.5 fill-amber-400" /> {r.rating}/5
                        </span>
                      </div>
                      <p className="text-xs text-slate-300">{r.comment}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Live Rental Booking & Availability Calculator */}
          <div className="lg:col-span-5 space-y-6">
            <div className="sticky top-24 bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-7 shadow-2xl backdrop-blur-xl space-y-6">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold text-sky-400 uppercase tracking-wider mb-1">
                  <Calendar className="w-3.5 h-3.5" />
                  Instant Reservation
                </div>
                <h2 className="text-xl font-bold text-white">Select Rental Period</h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Confirm your itinerary to check real-time availability and request reservation.
                </p>
              </div>

              {/* Guest CTA or Booking Form based on auth */}
              {!isAuthenticated ? (
                <div className="space-y-4 text-center">
                  <div className="p-6 rounded-2xl bg-sky-500/5 border border-sky-500/20 space-y-3">
                    <div className="w-12 h-12 rounded-2xl bg-sky-500/10 border border-sky-500/30 flex items-center justify-center mx-auto">
                      <Car className="w-6 h-6 text-sky-400" />
                    </div>
                    <h3 className="text-sm font-bold text-white">Ready to Rent?</h3>
                    <p className="text-xs text-slate-400">Sign in to check real-time availability and submit your booking request instantly.</p>
                    <Link
                      to={`/login?redirect=/cars/${id}`}
                      className="w-full py-3 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white font-bold text-sm shadow-xl shadow-sky-500/25 transition-all flex items-center justify-center gap-2 hover:scale-[1.01]"
                    >
                      Sign In to Book
                      <ChevronRight className="w-4 h-4" />
                    </Link>
                    <Link to="/register" className="block text-xs text-slate-400 hover:text-sky-400 transition-colors">
                      New here? Create a free account →
                    </Link>
                  </div>
                  <p className="text-[11px] text-slate-500 flex items-center justify-center gap-1.5">
                    <Info className="w-3.5 h-3.5" />
                    No charge until the garage owner confirms.
                  </p>
                </div>
              ) : !isCustomer ? (
                <div className="p-6 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-center space-y-2">
                  <p className="text-sm font-bold text-amber-300">
                    {user?.role === 'ROLE_ADMIN' ? 'Administrator Oversight Mode' : 'Garage Owner Account'}
                  </p>
                  <p className="text-xs text-slate-300">
                    Only Customer accounts can reserve vehicles. Use a Customer account to place bookings.
                  </p>
                </div>
              ) : (
              <form onSubmit={handleCreateBooking} className="space-y-4">
                {/* Dates Selector */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-300">
                      Pickup Date
                    </label>
                    <input
                      type="date"
                      value={fromDate}
                      min={new Date().toISOString().split('T')[0]}
                      onChange={(e) => setFromDate(e.target.value)}
                      required
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-sky-500 transition-colors"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-300">
                      Return Date
                    </label>
                    <input
                      type="date"
                      value={toDate}
                      min={fromDate || new Date().toISOString().split('T')[0]}
                      onChange={(e) => setToDate(e.target.value)}
                      required
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-sky-500 transition-colors"
                    />
                  </div>
                </div>

                {/* Live Availability Status Indicator */}
                {checkingAvailability && (
                  <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 flex items-center gap-2 text-xs text-slate-400">
                    <div className="w-3.5 h-3.5 border-2 border-sky-400 border-t-transparent rounded-full animate-spin" />
                    <span>Checking garage vehicle calendar...</span>
                  </div>
                )}

                {!checkingAvailability && availabilityResult && (
                  <div
                    className={`p-3.5 rounded-xl border text-xs flex items-start gap-2.5 ${
                      availabilityResult.available
                        ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                        : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
                    }`}
                  >
                    {availabilityResult.available ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    ) : (
                      <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                    )}
                    <div>
                      <p className="font-semibold">
                        {availabilityResult.available ? 'Vehicle Available' : 'Date Range Conflict'}
                      </p>
                      <p className="text-[11px] opacity-90 mt-0.5">
                        {availabilityResult.message || (availabilityResult.available ? 'Ready for booking request' : 'Selected dates are already booked.')}
                      </p>
                    </div>
                  </div>
                )}

                {/* Special Notes */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300 flex items-center justify-between">
                    <span>Special Notes / Requests</span>
                    <span className="text-[10px] text-slate-500 font-normal">Optional</span>
                  </label>
                  <textarea
                    rows={2}
                    placeholder="e.g. Airport terminal pickup, child seat required, etc."
                    value={specialNotes}
                    onChange={(e) => setSpecialNotes(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-sky-500 transition-colors resize-none"
                  />
                </div>

                {/* Price Breakdown Ledger */}
                {days > 0 && (
                  <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800/80 space-y-2.5 text-xs">
                    <div className="flex items-center justify-between text-slate-400">
                      <span>Rate per day</span>
                      <span className="font-mono text-slate-200">₹{car.pricePerDay}</span>
                    </div>
                    <div className="flex items-center justify-between text-slate-400">
                      <span>Total Rental Duration</span>
                      <span className="font-mono text-slate-200">{days} {days === 1 ? 'day' : 'days'}</span>
                    </div>
                    <div className="flex items-center justify-between text-slate-400">
                      <span>Platform Protection & Service Fee</span>
                      <span className="text-emerald-400 font-medium">Included (₹0)</span>
                    </div>
                    <div className="pt-2.5 border-t border-slate-800 flex items-center justify-between text-sm">
                      <span className="font-bold text-white">Estimated Total</span>
                      <span className="font-black text-lg text-sky-400">₹{estimatedTotal}</span>
                    </div>
                  </div>
                )}

                {/* Error Banner */}
                {bookingError && (
                  <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{bookingError}</span>
                  </div>
                )}

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={bookingLoading || !car.available || isInvalidDates || (availabilityResult && !availabilityResult.available)}
                  className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-sm shadow-xl shadow-sky-500/25 transition-all flex items-center justify-center gap-2 hover:scale-[1.01]"
                >
                  {bookingLoading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Submitting Request...</span>
                    </>
                  ) : !car.available ? (
                    <span>Currently Unavailable</span>
                  ) : (
                    <>
                      <span>Request Booking</span>
                      <ChevronRight className="w-4 h-4" />
                    </>
                  )}
                </button>

                <p className="text-[11px] text-slate-500 text-center flex items-center justify-center gap-1.5">
                  <Info className="w-3.5 h-3.5 text-slate-400" />
                  No immediate charge. Garage owner will review and confirm request.
                </p>
              </form>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Booking Success Modal */}
      {bookingSuccessModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="max-w-md w-full bg-slate-900 border border-slate-700 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl animate-in fade-in zoom-in-95">
            <div className="w-16 h-16 rounded-3xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div className="text-center space-y-2">
              <h3 className="text-xl font-extrabold text-white">Booking Request Submitted!</h3>
              <p className="text-xs text-slate-400">
                Your reservation request for <span className="text-white font-semibold">{car.name}</span> has been sent to <span className="text-sky-300 font-semibold">{car.garageName || car.garage?.name}</span> for host review.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-2 text-xs">
              <div className="flex justify-between text-slate-400">
                <span>Booking Reference:</span>
                <span className="font-mono text-white font-semibold">#{bookingSuccessModal.id}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Rental Dates:</span>
                <span className="text-slate-200">{fromDate} to {toDate}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Total Amount:</span>
                <span className="font-bold text-sky-400">₹{bookingSuccessModal.totalPrice || estimatedTotal}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Current Status:</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/20 text-amber-300">
                  PENDING REVIEW
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <Link
                to={`/customer/bookings/${bookingSuccessModal.id}`}
                className="flex-1 py-3 rounded-xl bg-sky-500 hover:bg-sky-400 text-white font-semibold text-xs text-center transition-colors shadow-lg shadow-sky-500/20"
              >
                View Booking Details
              </Link>
              <Link
                to="/customer/bookings"
                className="py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium text-center transition-colors"
              >
                My Bookings List
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
