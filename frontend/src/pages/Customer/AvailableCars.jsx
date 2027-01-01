import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Car as CarIcon, Search, MapPin, Calendar, Filter, Sparkles,
  Fuel, Gauge, Users, Heart, ArrowRight, CheckCircle2, RotateCcw,
  SlidersHorizontal, ShieldCheck, ChevronRight, X
} from 'lucide-react';
import { customerApi, brandApi, garageApi } from '../../api';
import { useAuth } from '../../context/AuthContext';

export function AvailableCars() {
  const { selectedCity, setSelectedCity, isAuthenticated, isCustomer } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const [cars, setCars] = useState([]);
  const [brands, setBrands] = useState([]);
  const [cities, setCities] = useState(['All Cities', 'Hyderabad', 'Bengaluru', 'Mumbai', 'Delhi NCR', 'Chennai']);
  const [favoriteIds, setFavoriteIds] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');
  const [filterCity, setFilterCity] = useState(searchParams.get('city') || selectedCity || 'All Cities');
  const [selectedBrand, setSelectedBrand] = useState(searchParams.get('brandId') || '');
  const [selectedCarType, setSelectedCarType] = useState(searchParams.get('carType') || '');
  const [selectedFuel, setSelectedFuel] = useState(searchParams.get('fuelType') || '');
  const [selectedTransmission, setSelectedTransmission] = useState(searchParams.get('transmission') || '');
  const [maxPrice, setMaxPrice] = useState(Number(searchParams.get('maxPrice')) || 10000);
  const [fromDate, setFromDate] = useState(searchParams.get('fromDate') || searchParams.get('startDate') || '');
  const [toDate, setToDate] = useState(searchParams.get('toDate') || searchParams.get('endDate') || '');
  const [sortBy, setSortBy] = useState('featured');
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  useEffect(() => {
    if (!searchParams.get('city') && selectedCity && selectedCity !== filterCity) {
      setFilterCity(selectedCity);
    }
  }, [selectedCity]);

  // Load initial filter metadata & favorites (customers only)
  useEffect(() => {
    const loadMetadata = async () => {
      try {
        const [brandsRes, citiesRes, favRes] = await Promise.all([
          brandApi.getBrands().catch(() => ({ data: [] })),
          garageApi.getCities().catch(() => ({ data: [] })),
          isAuthenticated && isCustomer
            ? customerApi.getFavorites().catch(() => ({ data: [] }))
            : Promise.resolve({ data: [] })
        ]);

        const brandList = Array.isArray(brandsRes) ? brandsRes : (brandsRes?.data || []);
        setBrands(brandList);

        const cityList = Array.isArray(citiesRes) ? citiesRes : (citiesRes?.data || []);
        if (cityList.length > 0) {
          setCities(['All Cities', ...cityList]);
        }

        const favList = Array.isArray(favRes) ? favRes : (favRes?.data || []);
        const favSet = new Set(favList.map((f) => f.carId || f.id || (f.car && f.car.id)));
        setFavoriteIds(favSet);
      } catch (err) {
        console.error('Failed to load filter metadata:', err);
      }
    };
    loadMetadata();
  }, [isAuthenticated, isCustomer]);

  // Fetch cars when filters change
  const fetchCars = async () => {
    setLoading(true);
    setError(null);
    try {
      const params = {};
      if (filterCity && filterCity !== 'All Cities') params.city = filterCity;
      if (searchQuery.trim()) params.search = searchQuery.trim();
      if (selectedBrand) {
        params.brandId = selectedBrand;
        params.brand = selectedBrand;
      }
      if (selectedCarType) params.carType = selectedCarType;
      if (selectedFuel) params.fuelType = selectedFuel;
      if (selectedTransmission) params.transmission = selectedTransmission;
      if (maxPrice) params.maxPrice = maxPrice;
      if (fromDate) {
        params.fromDate = fromDate;
        params.startDate = fromDate;
      }
      if (toDate) {
        params.toDate = toDate;
        params.endDate = toDate;
      }

      const res = await customerApi.getAvailableCars(params);

      const carList = Array.isArray(res) ? res : (res?.data || []);
      setCars(carList);
    } catch (err) {
      console.error('Failed to load available cars:', err);
      setError(err.message || 'Failed to load fleet.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCars();
  }, [filterCity, selectedBrand, selectedCarType, selectedFuel, selectedTransmission, maxPrice, fromDate, toDate]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchCars();
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setFilterCity('All Cities');
    setSelectedBrand('');
    setSelectedCarType('');
    setSelectedFuel('');
    setSelectedTransmission('');
    setMaxPrice(10000);
    setFromDate('');
    setToDate('');
    setSortBy('featured');
  };

  const handleToggleFavorite = async (carId, e) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      const isFav = favoriteIds.has(carId);
      if (isFav) {
        await customerApi.removeFavorite(carId);
        setFavoriteIds((prev) => {
          const next = new Set(prev);
          next.delete(carId);
          return next;
        });
      } else {
        await customerApi.addFavorite(carId);
        setFavoriteIds((prev) => {
          const next = new Set(prev);
          next.add(carId);
          return next;
        });
      }
    } catch (err) {
      console.error('Failed to toggle favorite:', err);
    }
  };

  // Fallback images per car type
  const getCarImage = (car) => {
    if (car.imageUrl) return car.imageUrl;
    const fallbacks = {
      SUV:         'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=800&auto=format&fit=crop&q=80',
      SEDAN:       'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800&auto=format&fit=crop&q=80',
      LUXURY:      'https://images.unsplash.com/photo-1563720223185-11003d516935?w=800&auto=format&fit=crop&q=80',
      HATCHBACK:   'https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?w=800&auto=format&fit=crop&q=80',
      CONVERTIBLE: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=800&auto=format&fit=crop&q=80',
    };
    return fallbacks[car.carType] || fallbacks.SEDAN;
  };

  // Sorting
  const sortedCars = [...cars].sort((a, b) => {
    if (sortBy === 'priceAsc') return (a.pricePerDay || 0) - (b.pricePerDay || 0);
    if (sortBy === 'priceDesc') return (b.pricePerDay || 0) - (a.pricePerDay || 0);
    if (sortBy === 'seats') return (b.seatingCapacity || 0) - (a.seatingCapacity || 0);
    if (sortBy === 'name') return (a.name || '').localeCompare(b.name || '');
    return 0; // featured / default
  });

  const activeFiltersCount = [
    filterCity !== 'All Cities',
    Boolean(selectedBrand),
    Boolean(selectedCarType),
    Boolean(selectedFuel),
    Boolean(selectedTransmission),
    maxPrice < 10000,
    Boolean(fromDate),
    Boolean(toDate),
    Boolean(searchQuery.trim()),
  ].filter(Boolean).length;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header Banner */}
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-sky-900/40 via-slate-900 to-indigo-900/30 border border-sky-500/20 p-6 sm:p-8 backdrop-blur-xl shadow-2xl">
          <div className="absolute top-0 right-0 w-96 h-96 bg-sky-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />
          
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-sky-400 uppercase tracking-widest mb-2">
                <Sparkles className="w-4 h-4" />
                DriveElite Verified Fleet
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                Explore Available Cars
              </h1>
              <p className="text-sm text-slate-400 mt-1 max-w-xl">
                Browse premium verified vehicles from top certified garages across India. Real-time availability, instant quotes, and transparent rates.
              </p>
            </div>

            {/* Quick Summary Pill */}
            <div className="flex items-center gap-3 bg-slate-900/80 border border-slate-700/80 rounded-2xl p-3 sm:p-4 backdrop-blur-md">
              <div className="w-12 h-12 rounded-xl bg-sky-500/20 border border-sky-500/30 flex items-center justify-center text-sky-400 font-bold text-lg">
                {cars.length}
              </div>
              <div>
                <p className="text-xs text-slate-400 font-medium">Cars Ready for Booking</p>
                <p className="text-sm font-semibold text-white">
                  {filterCity === 'All Cities' ? 'All Locations' : `In ${filterCity}`}
                </p>
              </div>
            </div>
          </div>

          {/* Integrated Search Bar */}
          <form onSubmit={handleSearchSubmit} className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 bg-slate-950/70 p-3 rounded-2xl border border-slate-800">
            {/* City */}
            <div className="relative">
              <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-sky-400" />
              <select
                value={filterCity}
                onChange={(e) => {
                  setFilterCity(e.target.value);
                  setSelectedCity(e.target.value);
                }}
                className="w-full bg-slate-900 border border-slate-700/70 rounded-xl pl-10 pr-4 py-2.5 text-xs font-medium text-white focus:outline-none focus:border-sky-500 transition-colors"
              >
                {cities.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            {/* Search query */}
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search model, brand, or features..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700/70 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-500 transition-colors"
              />
            </div>

            {/* Pickup Date */}
            <div className="relative">
              <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="date"
                aria-label="Pickup date"
                value={fromDate}
                min={new Date().toISOString().split('T')[0]}
                onChange={(e) => setFromDate(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700/70 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white focus:outline-none focus:border-sky-500 transition-colors"
              />
            </div>

            {/* Return Date */}
            <div className="relative">
              <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="date"
                aria-label="Return date"
                value={toDate}
                min={fromDate || new Date().toISOString().split('T')[0]}
                onChange={(e) => setToDate(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700/70 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white focus:outline-none focus:border-sky-500 transition-colors"
              />
            </div>

            {/* Submit & Filter Trigger */}
            <div className="flex items-center gap-2">
              <button
                type="submit"
                className="flex-1 bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white font-semibold rounded-xl py-2.5 text-xs flex items-center justify-center gap-2 shadow-lg shadow-sky-500/20 transition-all hover:scale-[1.02]"
              >
                <Search className="w-3.5 h-3.5" /> Search Fleet
              </button>
              <button
                type="button"
                onClick={() => setShowMobileFilters(!showMobileFilters)}
                className="lg:hidden p-2.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-300 hover:text-white"
              >
                <SlidersHorizontal className="w-4 h-4" />
              </button>
            </div>
          </form>
        </div>

        {/* Layout: Sidebar Filters + Car Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar Filter Panel (Desktop & Mobile Drawer) */}
          <aside className={`lg:block ${showMobileFilters ? 'block fixed inset-0 z-50 p-4 bg-slate-950/95 overflow-y-auto' : 'hidden'} lg:static`}>
            <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5 space-y-6 backdrop-blur-xl">
              {/* Header */}
              <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <Filter className="w-4 h-4 text-sky-400" />
                  <h3 className="text-sm font-bold text-white">Filter Vehicle Fleet</h3>
                </div>
                {activeFiltersCount > 0 && (
                  <button
                    onClick={handleResetFilters}
                    className="text-xs text-slate-400 hover:text-sky-400 flex items-center gap-1 transition-colors"
                  >
                    <RotateCcw className="w-3 h-3" /> Reset ({activeFiltersCount})
                  </button>
                )}
                {showMobileFilters && (
                  <button
                    onClick={() => setShowMobileFilters(false)}
                    className="lg:hidden p-1 text-slate-400 hover:text-white"
                  >
                    <X className="w-5 h-5" />
                  </button>
                )}
              </div>

              {/* Brand Filter */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                  Brand / Manufacturer
                </label>
                <select
                  value={selectedBrand}
                  onChange={(e) => setSelectedBrand(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-500"
                >
                  <option value="">All Brands</option>
                  {brands.map((b) => (
                    <option key={b.id} value={b.id}>{b.name}</option>
                  ))}
                </select>
              </div>

              {/* Car Body Type */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                  Vehicle Type
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {['', 'SEDAN', 'SUV', 'COUPE', 'LUXURY', 'HATCHBACK', 'CONVERTIBLE'].map((type) => (
                    <button
                      key={type || 'all'}
                      type="button"
                      onClick={() => setSelectedCarType(type)}
                      className={`px-3 py-2 rounded-xl text-xs font-medium border transition-all text-center ${
                        selectedCarType === type
                          ? 'bg-sky-500/20 text-sky-300 border-sky-500/40 shadow-sm'
                          : 'bg-slate-950/60 text-slate-400 border-slate-800 hover:bg-slate-800 hover:text-slate-200'
                      }`}
                    >
                      {type || 'All Types'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Fuel Type */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                  Fuel / Propulsion
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { val: '', label: 'All' },
                    { val: 'PETROL', label: 'Petrol' },
                    { val: 'DIESEL', label: 'Diesel' },
                    { val: 'ELECTRIC', label: 'Electric' },
                    { val: 'HYBRID', label: 'Hybrid' }
                  ].map((f) => (
                    <button
                      key={f.val}
                      type="button"
                      onClick={() => setSelectedFuel(f.val)}
                      className={`px-3 py-2 rounded-xl text-xs font-medium border transition-all text-center ${
                        selectedFuel === f.val
                          ? 'bg-sky-500/20 text-sky-300 border-sky-500/40'
                          : 'bg-slate-950/60 text-slate-400 border-slate-800 hover:bg-slate-800 hover:text-slate-200'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Transmission */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                  Transmission
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { val: '', label: 'Any' },
                    { val: 'AUTOMATIC', label: 'Automatic' },
                    { val: 'MANUAL', label: 'Manual' }
                  ].map((t) => (
                    <button
                      key={t.val}
                      type="button"
                      onClick={() => setSelectedTransmission(t.val)}
                      className={`px-3 py-2 rounded-xl text-xs font-medium border transition-all text-center ${
                        selectedTransmission === t.val
                          ? 'bg-sky-500/20 text-sky-300 border-sky-500/40'
                          : 'bg-slate-950/60 text-slate-400 border-slate-800 hover:bg-slate-800 hover:text-slate-200'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Max Price Slider */}
              <div className="space-y-2 pt-2 border-t border-slate-800">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-300 uppercase tracking-wider">Max Price / Day</span>
                  <span className="font-bold text-sky-400">₹{maxPrice}/day</span>
                </div>
                <input
                  type="range"
                  min="500"
                  max="10000"
                  step="500"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  className="w-full accent-sky-500 bg-slate-800 rounded-lg cursor-pointer h-1.5"
                />
                <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                  <span>₹500</span>
                  <span>₹5,000</span>
                  <span>₹10,000+</span>
                </div>
              </div>

              {showMobileFilters && (
                <button
                  type="button"
                  onClick={() => setShowMobileFilters(false)}
                  className="w-full py-3 rounded-xl bg-sky-500 text-white font-semibold text-sm shadow-lg shadow-sky-500/20"
                >
                  Apply Filters ({cars.length} vehicles)
                </button>
              )}
            </div>
          </aside>

          {/* Main Grid Area */}
          <div className="lg:col-span-3 space-y-6">
            {/* Sort & Results Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900/50 border border-slate-800/80 px-4 py-3 rounded-2xl backdrop-blur-md">
              <div className="text-xs text-slate-400">
                Showing <span className="font-bold text-white">{sortedCars.length}</span> luxury & economy cars
              </div>

              <div className="flex items-center gap-3">
                <label className="text-xs text-slate-400 font-medium">Sort By:</label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-sky-500"
                >
                  <option value="featured">Featured / Best Match</option>
                  <option value="priceAsc">Price: Low to High</option>
                  <option value="priceDesc">Price: High to Low</option>
                  <option value="seats">Capacity (High to Low)</option>
                  <option value="name">Vehicle Name (A-Z)</option>
                </select>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm">
                {error}
              </div>
            )}

            {/* Loading Skeleton */}
            {loading && (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div key={i} className="rounded-2xl bg-slate-900/60 border border-slate-800 p-4 space-y-4 animate-pulse">
                    <div className="h-44 bg-slate-800/60 rounded-xl" />
                    <div className="h-4 bg-slate-800/60 rounded w-3/4" />
                    <div className="h-3 bg-slate-800/40 rounded w-1/2" />
                    <div className="grid grid-cols-3 gap-2 pt-2">
                      <div className="h-10 bg-slate-800/40 rounded" />
                      <div className="h-10 bg-slate-800/40 rounded" />
                      <div className="h-10 bg-slate-800/40 rounded" />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Empty State */}
            {!loading && sortedCars.length === 0 && (
              <div className="rounded-3xl bg-slate-900/40 border border-slate-800/80 p-12 text-center space-y-4">
                <div className="w-16 h-16 rounded-2xl bg-sky-500/10 border border-sky-500/20 text-sky-400 flex items-center justify-center mx-auto">
                  <CarIcon className="w-8 h-8 opacity-75" />
                </div>
                <h3 className="text-lg font-bold text-white">No vehicles found</h3>
                <p className="text-xs text-slate-400 max-w-md mx-auto">
                  We couldn't find any available cars matching your exact filter criteria. Try adjusting your city, dates, price range, or clearing filters.
                </p>
                <button
                  onClick={handleResetFilters}
                  className="px-5 py-2.5 rounded-xl bg-sky-500/20 text-sky-300 border border-sky-500/30 hover:bg-sky-500/30 text-xs font-semibold transition-all inline-flex items-center gap-2"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Reset All Filters
                </button>
              </div>
            )}

            {/* Cars Grid */}
            {!loading && sortedCars.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {sortedCars.map((car) => {
                  const isFav = favoriteIds.has(car.id);
                  const isElectric = car.fuelType === 'ELECTRIC';

                  return (
                    <div
                      key={car.id}
                      className="group rounded-2xl bg-slate-900/70 border border-slate-800 hover:border-sky-500/40 transition-all duration-300 hover:shadow-xl hover:shadow-sky-500/5 flex flex-col overflow-hidden backdrop-blur-sm"
                    >
                      {/* Image Header */}
                      <div className="relative h-48 w-full overflow-hidden bg-slate-950">
                        <img
                          src={getCarImage(car)}
                          alt={car.name}
                          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                          loading="lazy"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-80" />

                        {/* Brand Badge */}
                        <div className="absolute top-3 left-3">
                          <span className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-slate-900/90 text-sky-300 border border-slate-700/80 backdrop-blur-md">
                            {car.brandName || car.brand?.name || 'DriveElite'}
                          </span>
                        </div>

                        {/* Favorite Button (Customers only) */}
                        {isAuthenticated && isCustomer && (
                          <button
                            type="button"
                            onClick={(e) => handleToggleFavorite(car.id, e)}
                            title={isFav ? 'Remove from wishlist' : 'Save to wishlist'}
                            className={`absolute top-3 right-3 p-2 rounded-xl backdrop-blur-md transition-all ${
                              isFav
                                ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40'
                                : 'bg-slate-900/80 text-slate-400 border border-slate-700/60 hover:text-white hover:bg-slate-800'
                            }`}
                          >
                            <Heart className={`w-4 h-4 ${isFav ? 'fill-rose-500 text-rose-500' : ''}`} />
                          </button>
                        )}
                      </div>

                      {/* Content Body */}
                      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                        <div>
                          {/* Garage Pill */}
                          {(car.garageName || car.garage?.name) && (
                            <div className="flex items-center gap-1.5 text-[11px] text-cyan-400 font-medium mb-1">
                              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                              <span className="font-semibold">{car.garageName || car.garage?.name}</span>
                              <span className="text-slate-500">• {car.garageCity || car.garage?.city || 'Verified'}</span>
                            </div>
                          )}

                          <div className="flex items-baseline justify-between mb-1">
                            <h3 className="text-base font-bold text-white group-hover:text-sky-400 transition-colors line-clamp-1">
                              {car.name}
                            </h3>
                            {car.modelYear && (
                              <span className="text-xs text-slate-400 font-mono">{car.modelYear}</span>
                            )}
                          </div>

                          <p className="text-xs text-slate-400 line-clamp-2 min-h-[32px]">
                            {car.description || 'Premium certified vehicle equipped with full safety, comfort and luxury standards.'}
                          </p>
                        </div>

                        {/* Specifications */}
                        <div className="grid grid-cols-3 gap-2 py-3 border-y border-slate-800/80 text-slate-300 text-xs">
                          <div className="flex flex-col items-center justify-center p-2 rounded-xl bg-slate-950/60 text-center border border-slate-800/50">
                            <Gauge className="w-3.5 h-3.5 text-sky-400 mb-1" />
                            <span className="capitalize font-medium text-[11px]">{car.transmission?.toLowerCase() || 'Auto'}</span>
                          </div>
                          <div className="flex flex-col items-center justify-center p-2 rounded-xl bg-slate-950/60 text-center border border-slate-800/50">
                            <Fuel className={`w-3.5 h-3.5 mb-1 ${isElectric ? 'text-emerald-400' : 'text-amber-400'}`} />
                            <span className="capitalize font-medium text-[11px]">{car.fuelType?.toLowerCase() || 'Petrol'}</span>
                          </div>
                          <div className="flex flex-col items-center justify-center p-2 rounded-xl bg-slate-950/60 text-center border border-slate-800/50">
                            <Users className="w-3.5 h-3.5 text-purple-400 mb-1" />
                            <span className="font-medium text-[11px]">{car.seatingCapacity || 5} Seats</span>
                          </div>
                        </div>

                        {/* Price & Booking Link */}
                        <div className="flex items-center justify-between pt-1">
                          <div>
                            <span className="text-xl font-extrabold text-white">₹{car.pricePerDay}</span>
                            <span className="text-xs text-slate-400 ml-1">/ day</span>
                          </div>

                          <Link
                            to={`/cars/${car.id}${fromDate && toDate ? `?fromDate=${fromDate}&toDate=${toDate}` : ''}`}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white shadow-lg shadow-sky-500/20 transition-all hover:scale-[1.02]"
                          >
                            <span>Book Now</span>
                            <ChevronRight className="w-3.5 h-3.5" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
