import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Car, Calendar, MapPin, Search, Clock, CheckCircle2,
  XCircle, DollarSign, Heart, ArrowRight, ShieldCheck,
  Zap, Star, Award, Sparkles, RefreshCw, ChevronRight
} from 'lucide-react';
import { customerApi, garageApi } from '../../api';
import { useAuth } from '../../context/AuthContext';

export function CustomerHome() {
  const { user, selectedCity } = useAuth();
  const navigate = useNavigate();

  const [dashboardData, setDashboardData] = useState(null);
  const [cities, setCities] = useState(['All Cities', 'Hyderabad', 'Bengaluru', 'Mumbai', 'Delhi NCR', 'Chennai']);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Quick Search state
  const [searchCity, setSearchCity] = useState(selectedCity || 'All Cities');

  useEffect(() => {
    setSearchCity(selectedCity || 'All Cities');
  }, [selectedCity]);
  const [fromDate, setFromDate] = useState(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  });
  const [toDate, setToDate] = useState(() => {
    const future = new Date();
    future.setDate(future.getDate() + 4);
    return future.toISOString().split('T')[0];
  });

  const fetchDashboard = async () => {
    setLoading(true);
    setError(null);
    try {
      const [dashRes, citiesRes] = await Promise.all([
        customerApi.getDashboard(),
        garageApi.getCities().catch(() => ({ data: [] }))
      ]);

      const data = dashRes?.data !== undefined ? dashRes.data : dashRes;
      setDashboardData(data);

      const cityList = Array.isArray(citiesRes) ? citiesRes : (citiesRes?.data || []);
      if (cityList.length > 0) {
        setCities(['All Cities', ...cityList]);
      }
    } catch (err) {
      console.error('Failed to load customer dashboard:', err);
      setError(err.message || 'Failed to load customer portal.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchCity && searchCity !== 'All Cities') params.append('city', searchCity);
    if (fromDate) params.append('fromDate', fromDate);
    if (toDate) params.append('toDate', toDate);
    navigate(`/cars?${params.toString()}`);
  };

  const favoriteCarIds = new Set(
    (dashboardData?.favoriteCars || []).map((c) => c.id || c.carId)
  );

  const handleToggleFavorite = async (carId, e) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      if (favoriteCarIds.has(carId)) {
        await customerApi.removeFavorite(carId);
      } else {
        await customerApi.addFavorite(carId);
      }
      fetchDashboard();
    } catch (err) {
      console.error('Failed to toggle favorite:', err);
    }
  };

  const getStatusBadge = (status) => {
    const s = (status || '').toUpperCase();
    if (s === 'PENDING') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/30">
          <Clock className="w-3 h-3" /> Pending Review
        </span>
      );
    }
    if (s === 'APPROVED') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
          <CheckCircle2 className="w-3 h-3" /> Approved / Confirmed
        </span>
      );
    }
    if (s === 'COMPLETED') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
          <Award className="w-3 h-3" /> Completed
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-500/15 text-rose-300 border border-rose-500/30">
        <XCircle className="w-3 h-3" /> {s}
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 space-y-12 pb-16">
      {/* Hero Search Section */}
      <section className="relative pt-8 pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="relative rounded-3xl overflow-hidden border border-slate-800 bg-gradient-to-br from-slate-900 via-indigo-950/40 to-slate-900 p-8 sm:p-12 shadow-2xl">
          {/* Subtle Glows */}
          <div className="absolute top-0 right-0 w-96 h-96 bg-sky-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="max-w-3xl space-y-4 mb-8">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-500/10 border border-sky-500/20 text-sky-400 text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Premium Car Rental Experience</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight leading-tight">
              Welcome back, <span className="bg-gradient-to-r from-sky-400 to-cyan-300 bg-clip-text text-transparent">{user?.name || 'Driver'}</span>!
            </h1>
            <p className="text-sm sm:text-base text-slate-300">
              Find verified luxury sedans, performance sports cars, and family SUVs from verified local garages.
            </p>
          </div>

          {/* Quick Search Card */}
          <form
            onSubmit={handleSearchSubmit}
            className="bg-slate-900/90 border border-slate-800 p-5 sm:p-6 rounded-2xl shadow-xl backdrop-blur-md grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end"
          >
            {/* Location */}
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-rose-400" />
                Pick-up Location
              </label>
              <select
                value={searchCity}
                onChange={(e) => setSearchCity(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-xs sm:text-sm text-white focus:outline-none focus:border-sky-500"
              >
                {cities.map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            {/* Pickup Date */}
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-sky-400" />
                Pick-up Date
              </label>
              <input
                type="date"
                min={new Date().toISOString().split('T')[0]}
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-xs sm:text-sm text-white focus:outline-none focus:border-sky-500"
              />
            </div>

            {/* Return Date */}
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-indigo-400" />
                Return Date
              </label>
              <input
                type="date"
                min={fromDate || new Date().toISOString().split('T')[0]}
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-xs sm:text-sm text-white focus:outline-none focus:border-sky-500"
              />
            </div>

            {/* Submit Button */}
            <div>
              <button
                type="submit"
                className="w-full py-3 bg-gradient-to-r from-sky-500 to-cyan-500 hover:from-sky-400 hover:to-cyan-400 text-white font-bold text-sm rounded-xl shadow-lg shadow-sky-500/25 transition transform active:scale-95 flex items-center justify-center gap-2"
              >
                <Search className="w-4 h-4" />
                <span>Search Available Fleet</span>
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* Error / Loading Feedback */}
      {error && (
        <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex flex-wrap items-center justify-between gap-3">
            <span>{error}</span>
            <button
              type="button"
              onClick={fetchDashboard}
              className="px-3 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 font-semibold transition-colors"
            >
              Retry
            </button>
          </div>
        </section>
      )}

      {/* Customer Quick KPI Row */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        {loading && !dashboardData ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 animate-pulse">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-28 bg-slate-900/60 border border-slate-800 rounded-2xl" />
            ))}
          </div>
        ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Link
            to="/customer/upcoming"
            className="bg-slate-900/80 border border-slate-800 hover:border-sky-500/50 p-5 rounded-2xl backdrop-blur-md transition-all group"
          >
            <div className="flex items-center justify-between text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
              <span>Upcoming Rentals</span>
              <Calendar className="w-4 h-4 text-sky-400 group-hover:scale-110 transition-transform" />
            </div>
            <p className="text-3xl font-extrabold text-white">{dashboardData?.upcomingRentalsCount || 0}</p>
            <span className="text-[11px] text-sky-400 mt-1 block font-medium">View scheduled trips →</span>
          </Link>

          <Link
            to="/customer/bookings?status=PENDING"
            className="bg-slate-900/80 border border-slate-800 hover:border-amber-500/50 p-5 rounded-2xl backdrop-blur-md transition-all group"
          >
            <div className="flex items-center justify-between text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
              <span>Pending Requests</span>
              <Clock className="w-4 h-4 text-amber-400 group-hover:scale-110 transition-transform" />
            </div>
            <p className="text-3xl font-extrabold text-amber-400">{dashboardData?.pendingBookingsCount || 0}</p>
            <span className="text-[11px] text-slate-400 mt-1 block">Awaiting owner review</span>
          </Link>

          <Link
            to="/customer/history?status=COMPLETED"
            className="bg-slate-900/80 border border-slate-800 hover:border-emerald-500/50 p-5 rounded-2xl backdrop-blur-md transition-all group"
          >
            <div className="flex items-center justify-between text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
              <span>Completed Trips</span>
              <Award className="w-4 h-4 text-emerald-400 group-hover:scale-110 transition-transform" />
            </div>
            <p className="text-3xl font-extrabold text-white">{dashboardData?.completedRentalsCount || 0}</p>
            <span className="text-[11px] text-slate-400 mt-1 block">Past rental milestones</span>
          </Link>

          <Link
            to="/customer/favorites"
            className="bg-slate-900/80 border border-slate-800 hover:border-rose-500/50 p-5 rounded-2xl backdrop-blur-md transition-all group"
          >
            <div className="flex items-center justify-between text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
              <span>Saved Favorites</span>
              <Heart className="w-4 h-4 text-rose-400 group-hover:scale-110 transition-transform" />
            </div>
            <p className="text-3xl font-extrabold text-rose-400">{dashboardData?.favoritesCount || 0}</p>
            <span className="text-[11px] text-slate-400 mt-1 block">Quick access wishlist</span>
          </Link>
        </div>
        )}
      </section>

      {/* Recent Bookings Section */}
      {dashboardData?.recentBookings && dashboardData.recentBookings.length > 0 && (
        <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-white tracking-tight">Recent Reservations</h2>
              <p className="text-xs text-slate-400">Track current status and owner decisions in real-time</p>
            </div>
            <Link
              to="/customer/bookings"
              className="text-xs font-bold text-sky-400 hover:text-sky-300 flex items-center gap-1"
            >
              <span>View All ({dashboardData.recentBookings.length})</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {dashboardData.recentBookings.map((b) => (
              <div
                key={b.id}
                className="bg-slate-900/80 border border-slate-800 hover:border-slate-700 p-5 rounded-2xl backdrop-blur-md space-y-3 transition shadow-lg"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-[10px] font-mono font-bold text-sky-400">#{b.id}</span>
                    <h3 className="text-sm font-bold text-white leading-snug">
                      {b.brandName} {b.carName}
                    </h3>
                    <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3 h-3 text-rose-400" />
                      {b.garageName} ({b.garageCity || 'Local'})
                    </p>
                  </div>
                  {getStatusBadge(b.status)}
                </div>

                <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-300">
                  <span>{b.fromDate} → {b.toDate} ({b.days}d)</span>
                  <span className="font-bold text-emerald-400">₹{b.totalPrice}</span>
                </div>

                <div className="pt-1">
                  <Link
                    to={`/customer/bookings/${b.id}`}
                    className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl text-center block transition"
                  >
                    View Reservation Details
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Featured & Recommended Vehicles */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight">Recommended Vehicles</h2>
            <p className="text-xs text-slate-400">Available luxury and economy rides from top verified shops</p>
          </div>
          <Link
            to="/cars"
            className="text-xs font-bold text-sky-400 hover:text-sky-300 flex items-center gap-1"
          >
            <span>Explore Full Catalog</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        {dashboardData?.recommendedCars && dashboardData.recommendedCars.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {dashboardData.recommendedCars.map((car) => (
              <div
                key={car.id}
                className="group bg-slate-900/80 border border-slate-800 hover:border-slate-700 rounded-2xl overflow-hidden backdrop-blur-md flex flex-col justify-between shadow-xl transition-all"
              >
                {/* Image */}
                <div className="relative h-48 bg-slate-950 overflow-hidden">
                  <img
                    src={car.imageUrl || 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=800&auto=format&fit=crop&q=80'}
                    alt={car.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=800&auto=format&fit=crop&q=80';
                    }}
                  />
                  <div className="absolute top-3 right-3">
                    <button
                      onClick={(e) => handleToggleFavorite(car.id, e)}
                      className="p-2 bg-slate-900/80 hover:bg-slate-900 rounded-full text-rose-400 backdrop-blur-md transition shadow"
                      title={favoriteCarIds.has(car.id) ? 'Remove from Favorites' : 'Save to Favorites'}
                    >
                      <Heart className={`w-4 h-4 ${favoriteCarIds.has(car.id) ? 'fill-rose-400' : ''}`} />
                    </button>
                  </div>
                  <div className="absolute bottom-3 left-3">
                    <span className="px-2.5 py-1 rounded-md text-[11px] font-bold bg-slate-900/90 text-sky-300 backdrop-blur-md border border-slate-700 shadow">
                      {car.brandName}
                    </span>
                  </div>
                  <div className="absolute bottom-3 right-3 bg-indigo-950/90 backdrop-blur-md px-3 py-1 rounded-xl text-white font-bold text-sm border border-indigo-500/30 shadow">
                    ₹{car.pricePerDay}<span className="text-xs font-normal text-indigo-300">/day</span>
                  </div>
                </div>

                {/* Details */}
                <div className="p-5 space-y-4">
                  <div>
                    <h3 className="text-base font-bold text-white group-hover:text-sky-400 transition-colors">
                      {car.name}
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-rose-400" />
                      {car.garageName} • {car.garageCity || 'Main Hub'}
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-[11px] text-slate-300 py-2 border-y border-slate-800">
                    <span className="truncate">{car.transmission || 'Automatic'}</span>
                    <span className="truncate">{car.fuelType || 'Petrol'}</span>
                    <span className="truncate">{car.seatingCapacity || 5} Seats</span>
                  </div>

                  <Link
                    to={`/cars/${car.id}`}
                    className="w-full py-2.5 bg-sky-500 hover:bg-sky-400 text-white font-bold text-xs rounded-xl text-center block shadow-md shadow-sky-500/20 transition"
                  >
                    Select Dates & Book
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-slate-900/40 border border-slate-800 p-8 rounded-2xl text-center text-slate-400">
            <Car className="w-10 h-10 mx-auto mb-2 text-slate-600" />
            <p className="text-sm font-semibold text-white">No recommended vehicles loaded yet</p>
            <p className="text-xs text-slate-500 mt-1">Browse our complete vehicle catalog across multiple cities.</p>
          </div>
        )}
      </section>

      {/* How DriveElite Works */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="bg-slate-900/60 border border-slate-800 p-8 sm:p-10 rounded-3xl backdrop-blur-md space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-bold text-sky-400 uppercase tracking-wider">Simple & Transparent</span>
            <h2 className="text-2xl font-bold text-white">How DriveElite Rental Workflow Operates</h2>
            <p className="text-xs text-slate-400">From selecting your ride to picking up the keys, our 3-step lifecycle gives you full visibility.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-5 bg-slate-900/80 border border-slate-800 rounded-2xl space-y-3">
              <div className="w-10 h-10 rounded-xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-400 font-extrabold text-sm">
                01
              </div>
              <h3 className="text-base font-bold text-white">1. Select Dates & Submit Request</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Choose pickup & return dates. The backend checks availability and calculates the authoritative rental amount.
              </p>
            </div>

            <div className="p-5 bg-slate-900/80 border border-slate-800 rounded-2xl space-y-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 font-extrabold text-sm">
                02
              </div>
              <h3 className="text-base font-bold text-white">2. Garage Owner Review</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                The garage owner confirms vehicle prep and approves your booking request in real-time.
              </p>
            </div>

            <div className="p-5 bg-slate-900/80 border border-slate-800 rounded-2xl space-y-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 font-extrabold text-sm">
                03
              </div>
              <h3 className="text-base font-bold text-white">3. Confirm, Pay & Drive</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Complete secure simulated settlement, receive instant confirmation, and pick up your vehicle from the garage.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default CustomerHome;
