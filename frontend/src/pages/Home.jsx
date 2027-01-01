import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { carApi, garageApi } from '../api';
import { CarCard } from '../components/CarCard';
import { GarageCard } from '../components/GarageCard';
import { BookingModal } from '../components/BookingModal';
import { useAuth } from '../context/AuthContext';
import {
  Search,
  MapPin,
  Calendar,
  Building2,
  Zap,
  ArrowRight,
  CheckCircle,
  Sparkles,
} from 'lucide-react';

export const Home = () => {
  const { selectedCity, setSelectedCity } = useAuth();
  const [featuredCars, setFeaturedCars] = useState([]);
  const [featuredGarages, setFeaturedGarages] = useState([]);
  const [cities, setCities] = useState(['All Cities', 'Hyderabad', 'Bengaluru', 'Mumbai']);
  const [loading, setLoading] = useState(true);
  const [selectedCar, setSelectedCar] = useState(null);
  const [bookingSuccessMsg, setBookingSuccessMsg] = useState('');

  // Hero Search state
  const [searchCity, setSearchCity] = useState(selectedCity || 'All Cities');
  const [searchQuery, setSearchQuery] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    setSearchCity(selectedCity);
  }, [selectedCity]);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [carsRes, garagesRes, citiesRes] = await Promise.all([
          carApi.getFeaturedCars({ city: selectedCity !== 'All Cities' ? selectedCity : undefined }),
          garageApi.getGarages({ city: selectedCity !== 'All Cities' ? selectedCity : undefined }),
          garageApi.getCities(),
        ]);

        if (carsRes.success && carsRes.data) {
          setFeaturedCars(carsRes.data);
        }
        if (garagesRes.success && garagesRes.data) {
          setFeaturedGarages(garagesRes.data.slice(0, 3));
        }
        if (citiesRes.success && citiesRes.data) {
          setCities(['All Cities', ...citiesRes.data]);
        }
      } catch (err) {
        console.error('Failed to load homepage data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [selectedCity]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchCity && searchCity !== 'All Cities') {
      setSelectedCity(searchCity);
    }
    const params = new URLSearchParams();
    if (searchCity && searchCity !== 'All Cities') params.append('city', searchCity);
    if (searchQuery) params.append('search', searchQuery);
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);

    navigate(`/cars?${params.toString()}`);
  };

  return (
    <div className="space-y-24 pb-20">
      {/* Toast Notification */}
      {bookingSuccessMsg && (
        <div className="fixed bottom-6 right-6 z-50 p-4 rounded-2xl bg-emerald-950 border border-emerald-500/50 shadow-2xl flex items-center gap-3 text-emerald-200 text-sm animate-in slide-in-from-bottom-5">
          <CheckCircle className="w-5 h-5 text-emerald-400 flex-shrink-0" />
          <span>{bookingSuccessMsg}</span>
          <button
            onClick={() => setBookingSuccessMsg('')}
            className="ml-2 text-xs text-emerald-400 hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Hero Section with Multi-Param Location & Date Search */}
      <section className="relative pt-10 pb-20 md:py-24 overflow-hidden">
        {/* Background Glows */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[350px] bg-sky-500/15 blur-[130px] rounded-full pointer-events-none" />
        <div className="absolute top-1/3 left-1/4 w-[400px] h-[300px] bg-cyan-500/10 blur-[110px] rounded-full pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-3xl mx-auto space-y-6">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-sky-500/10 border border-sky-500/20 text-sky-400 text-xs font-semibold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              Multi-Tenant • Location-Based • Instant Booking Engine
            </div>

            <h1 className="text-4xl sm:text-6xl font-extrabold text-white tracking-tight leading-tight sm:leading-none">
              Rent Premium Cars From <br className="hidden sm:block" />
              <span className="bg-gradient-to-r from-sky-400 via-cyan-300 to-indigo-400 bg-clip-text text-transparent">
                Top Local Garages
              </span>
            </h1>

            <p className="text-slate-300 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
              Select your city, pick your rental dates, and browse available vehicles from verified local rental shops with zero booking friction.
            </p>

            {/* Smart Location & Date Range Search Bar */}
            <form
              onSubmit={handleSearchSubmit}
              className="mt-8 p-3 sm:p-4 rounded-3xl glass-panel border border-slate-700/80 shadow-2xl space-y-3"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-left">
                {/* 1. Location Selector */}
                <div className="p-2.5 rounded-2xl bg-slate-950 border border-slate-800">
                  <label className="block text-[10px] uppercase tracking-wider font-bold text-slate-400 mb-1 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-rose-400" />
                    City / Location
                  </label>
                  <select
                    value={searchCity}
                    onChange={(e) => setSearchCity(e.target.value)}
                    className="w-full bg-transparent text-xs font-semibold text-white focus:outline-none cursor-pointer"
                  >
                    {cities.map((city) => (
                      <option key={city} value={city} className="bg-slate-900 text-white">
                        {city}
                      </option>
                    ))}
                  </select>
                </div>

                {/* 2. Pick-up Date */}
                <div className="p-2.5 rounded-2xl bg-slate-950 border border-slate-800">
                  <label className="block text-[10px] uppercase tracking-wider font-bold text-slate-400 mb-1 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-sky-400" />
                    Pick-up Date
                  </label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full bg-transparent text-xs font-semibold text-white focus:outline-none cursor-pointer"
                  />
                </div>

                {/* 3. Return Date */}
                <div className="p-2.5 rounded-2xl bg-slate-950 border border-slate-800">
                  <label className="block text-[10px] uppercase tracking-wider font-bold text-slate-400 mb-1 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-cyan-400" />
                    Return Date
                  </label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full bg-transparent text-xs font-semibold text-white focus:outline-none cursor-pointer"
                  />
                </div>

                {/* 4. Search Query / Keyword */}
                <div className="p-2.5 rounded-2xl bg-slate-950 border border-slate-800">
                  <label className="block text-[10px] uppercase tracking-wider font-bold text-slate-400 mb-1 flex items-center gap-1">
                    <Search className="w-3.5 h-3.5 text-purple-400" />
                    Keyword / Model
                  </label>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Innova, Swift, Creta, SUV..."
                    className="w-full bg-transparent text-xs font-semibold text-white placeholder-slate-500 focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 rounded-2xl font-bold text-sm text-white bg-gradient-to-r from-sky-500 via-cyan-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 shadow-lg shadow-sky-500/25 transition-all flex items-center justify-center gap-2"
              >
                <Search className="w-4 h-4" />
                Find Available Cars in {searchCity}
              </button>
            </form>

            {/* Quick Cities shortcut tags */}
            <div className="flex items-center justify-center gap-2 pt-3 flex-wrap">
              <span className="text-xs text-slate-400 font-medium">Active hubs:</span>
              {cities.filter((c) => c !== 'All Cities').slice(0, 6).map((city) => (
                <button
                  key={city}
                  type="button"
                  onClick={() => {
                    setSelectedCity(city);
                    setSearchCity(city);
                  }}
                  className={`px-3 py-1 rounded-full text-xs font-semibold border transition-all ${
                    selectedCity === city
                      ? 'bg-sky-500/20 text-sky-300 border-sky-500/50'
                      : 'bg-slate-900/60 text-slate-400 border-slate-800 hover:text-white'
                  }`}
                >
                  📍 {city}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Featured Garages & Rental Shops */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8">
          <div>
            <div className="inline-flex items-center gap-1.5 text-cyan-400 text-xs font-semibold tracking-wider uppercase mb-1">
              <Building2 className="w-4 h-4" />
              Verified Local Partners
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
              Featured Rental Garages in {selectedCity}
            </h2>
          </div>
          <Link
            to="/garages"
            className="mt-4 sm:mt-0 inline-flex items-center gap-1.5 text-sm font-semibold text-cyan-400 hover:text-cyan-300 transition-colors"
          >
            Explore all shops <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-80 rounded-3xl bg-slate-900 animate-pulse border border-slate-800" />
            ))}
          </div>
        ) : featuredGarages.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredGarages.map((garage) => (
              <GarageCard key={garage.id} garage={garage} />
            ))}
          </div>
        ) : (
          <div className="glass-panel p-8 text-center rounded-3xl border border-slate-800">
            <p className="text-xs text-slate-400">No rental shops listed in {selectedCity} yet.</p>
          </div>
        )}
      </section>

      {/* Featured Vehicles Available in Selected City */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8">
          <div>
            <div className="inline-flex items-center gap-1.5 text-sky-400 text-xs font-semibold tracking-wider uppercase mb-1">
              <Zap className="w-4 h-4" />
              Ready for immediate reservation
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
              Available Vehicles ({selectedCity})
            </h2>
          </div>
          <Link
            to="/cars"
            className="mt-4 sm:mt-0 inline-flex items-center gap-1.5 text-sm font-semibold text-sky-400 hover:text-sky-300 transition-colors"
          >
            View all available fleet <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-96 rounded-2xl bg-slate-900 animate-pulse border border-slate-800" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredCars.map((car) => (
              <CarCard
                key={car.id}
                car={car}
                onQuickBook={(selected) => setSelectedCar(selected)}
              />
            ))}
          </div>
        )}
      </section>

      {/* Multi-Role Platform Value Props */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <p className="text-xs font-semibold text-sky-400 uppercase tracking-widest">A Platform For Everyone</p>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">Built For Drivers, Owners & Fleet Operators</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="p-8 rounded-3xl glass-card border border-slate-800 relative space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-sky-500/10 border border-sky-500/20 text-sky-400 flex items-center justify-center font-bold text-lg">
              🚗
            </div>
            <h3 className="text-lg font-bold text-white">For Customers</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Filter by city, select specific pickup hubs, and check real-time date availability with instant booking confirmation.
            </p>
            <Link to="/cars" className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-400 hover:underline">
              Rent a car <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="p-8 rounded-3xl glass-card border border-purple-500/30 relative space-y-4 bg-purple-950/10">
            <div className="w-12 h-12 rounded-2xl bg-purple-500/10 border border-purple-500/20 text-purple-400 flex items-center justify-center font-bold text-lg">
              🏪
            </div>
            <h3 className="text-lg font-bold text-white">For Garage Owners</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Register your rental shop, list your fleet, manage customer booking requests, and grow your car rental earnings.
            </p>
            <Link to="/register" className="inline-flex items-center gap-1.5 text-xs font-semibold text-purple-400 hover:underline">
              Register your garage <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="p-8 rounded-3xl glass-card border border-amber-500/30 relative space-y-4 bg-amber-950/10">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center font-bold text-lg">
              🛡️
            </div>
            <h3 className="text-lg font-bold text-white">For Platform Admins</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Approve garage applications, monitor global fleet availability, oversee bookings, and manage platform safety.
            </p>
            <Link to="/login" className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-400 hover:underline">
              Admin login <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Booking Modal */}
      {selectedCar && (
        <BookingModal
          car={selectedCar}
          isOpen={!!selectedCar}
          onClose={() => setSelectedCar(null)}
          onSuccess={(booking) => {
            setBookingSuccessMsg(`Booking #${booking.id} created! The garage owner has received your request.`);
          }}
        />
      )}
    </div>
  );
};
