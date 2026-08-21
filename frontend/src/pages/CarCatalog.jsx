import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { carApi, brandApi, garageApi } from '../api';
import { CarCard } from '../components/CarCard';
import { BookingModal } from '../components/BookingModal';
import { useAuth } from '../context/AuthContext';
import {
  Search,
  Filter,
  MapPin,
  Calendar,
  Building2,
  SlidersHorizontal,
  RotateCcw,
  Sparkles,
  CheckCircle,
  AlertCircle,
  Car as CarIcon,
} from 'lucide-react';

export const CarCatalog = () => {
  const { selectedCity, setSelectedCity } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const queryCity = searchParams.get('city') || selectedCity;
  const initialSearch = searchParams.get('search') || '';
  const initialStartDate = searchParams.get('startDate') || '';
  const initialEndDate = searchParams.get('endDate') || '';
  const initialGarageId = searchParams.get('garageId') || '';

  const [cars, setCars] = useState([]);
  const [brands, setBrands] = useState([]);
  const [garages, setGarages] = useState([]);
  const [cities, setCities] = useState(['All Cities', 'Hyderabad', 'Bengaluru', 'Mumbai']);
  const [loading, setLoading] = useState(true);
  const [selectedCar, setSelectedCar] = useState(null);
  const [toastMsg, setToastMsg] = useState('');

  // Filter States
  const [filterCity, setFilterCity] = useState(queryCity);
  const [search, setSearch] = useState(initialSearch);
  const [startDate, setStartDate] = useState(initialStartDate);
  const [endDate, setEndDate] = useState(initialEndDate);
  const [selectedGarageId, setSelectedGarageId] = useState(initialGarageId);
  const [selectedBrand, setSelectedBrand] = useState('');
  const [selectedCarType, setSelectedCarType] = useState('');
  const [selectedFuel, setSelectedFuel] = useState('');
  const [selectedTransmission, setSelectedTransmission] = useState('');
  const [maxPrice, setMaxPrice] = useState(400);
  const [availableOnly, setAvailableOnly] = useState(false);
  const [sortBy, setSortBy] = useState('featured');

  useEffect(() => {
    const loadMetadata = async () => {
      try {
        const [brandsRes, citiesRes, garagesRes] = await Promise.all([
          brandApi.getBrands(),
          garageApi.getCities(),
          garageApi.getGarages(),
        ]);
        if (brandsRes.success) setBrands(brandsRes.data);
        if (citiesRes.success && citiesRes.data) setCities(['All Cities', ...citiesRes.data]);
        if (garagesRes.success) setGarages(garagesRes.data);
      } catch (err) {
        console.error('Failed to load filter options:', err);
      }
    };
    loadMetadata();
  }, []);

  const fetchCars = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filterCity && filterCity !== 'All Cities') params.city = filterCity;
      if (selectedGarageId) params.garageId = selectedGarageId;
      if (search.trim()) params.search = search.trim();
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;
      if (selectedBrand) params.brandId = selectedBrand;
      if (selectedCarType) params.carType = selectedCarType;
      if (selectedFuel) params.fuelType = selectedFuel;
      if (selectedTransmission) params.transmission = selectedTransmission;
      if (maxPrice) params.maxPrice = maxPrice;
      if (availableOnly) params.availableOnly = true;

      const res = await carApi.getCars(params);
      if (res.success && res.data) {
        let list = [...res.data];
        if (sortBy === 'price-low') {
          list.sort((a, b) => a.pricePerDay - b.pricePerDay);
        } else if (sortBy === 'price-high') {
          list.sort((a, b) => b.pricePerDay - a.pricePerDay);
        } else if (sortBy === 'name') {
          list.sort((a, b) => a.name.localeCompare(b.name));
        }
        setCars(list);
      }
    } catch (err) {
      console.error('Failed to fetch cars:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCars();
  }, [
    filterCity,
    selectedGarageId,
    startDate,
    endDate,
    selectedBrand,
    selectedCarType,
    selectedFuel,
    selectedTransmission,
    maxPrice,
    availableOnly,
    sortBy,
  ]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchCars();
  };

  const handleResetFilters = () => {
    setFilterCity('All Cities');
    setSelectedCity('All Cities');
    setSearch('');
    setStartDate('');
    setEndDate('');
    setSelectedGarageId('');
    setSelectedBrand('');
    setSelectedCarType('');
    setSelectedFuel('');
    setSelectedTransmission('');
    setMaxPrice(400);
    setAvailableOnly(false);
    setSortBy('featured');
    setSearchParams({});
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed bottom-6 right-6 z-50 p-4 rounded-xl bg-emerald-950 border border-emerald-500/50 shadow-2xl flex items-center gap-3 text-emerald-200 text-sm animate-in slide-in-from-bottom-5">
          <CheckCircle className="w-5 h-5 text-emerald-400" />
          <span>{toastMsg}</span>
          <button onClick={() => setToastMsg('')} className="ml-2 text-xs text-emerald-400 hover:underline">
            Dismiss
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-800/80 pb-6">
        <div>
          <div className="inline-flex items-center gap-1.5 text-sky-400 text-xs font-semibold tracking-wider uppercase mb-1">
            <CarIcon className="w-4 h-4" />
            Location & Availability Engine
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white">
            Explore Available Fleet in <span className="text-sky-400">{filterCity}</span>
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Browse verified vehicles across local rental shops. Choose your dates to check real-time availability.
          </p>
        </div>
      </div>

      {/* Filter and Search Panel */}
      <div className="p-6 rounded-3xl glass-panel border border-slate-800 space-y-5">
        {/* Row 1: Search & City & Dates */}
        <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* City Selector */}
          <div className="relative">
            <label className="block text-[10px] uppercase tracking-wider font-bold text-slate-400 mb-1">City Hub</label>
            <div className="relative">
              <MapPin className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-rose-400" />
              <select
                value={filterCity}
                onChange={(e) => {
                  setFilterCity(e.target.value);
                  setSelectedCity(e.target.value);
                }}
                className="w-full pl-10 pr-4 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-sky-500"
              >
                {cities.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Pick-up Date */}
          <div>
            <label className="block text-[10px] uppercase tracking-wider font-bold text-slate-400 mb-1">Pick-up Date</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-sky-500"
            />
          </div>

          {/* Return Date */}
          <div>
            <label className="block text-[10px] uppercase tracking-wider font-bold text-slate-400 mb-1">Return Date</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-sky-500"
            />
          </div>

          {/* Search Query */}
          <div>
            <label className="block text-[10px] uppercase tracking-wider font-bold text-slate-400 mb-1">Keyword</label>
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tesla, BMW, SUV..."
                className="w-full pl-10 pr-4 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-500"
              />
            </div>
          </div>
        </form>

        {/* Row 2: Secondary Filters */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 pt-3 border-t border-slate-800/80">
          {/* Specific Garage Hub */}
          <div>
            <label className="block text-[10px] font-semibold text-slate-400 mb-1">Rental Shop</label>
            <select
              value={selectedGarageId}
              onChange={(e) => setSelectedGarageId(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-sky-500"
            >
              <option value="">All Garages</option>
              {garages.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name} ({g.city})
                </option>
              ))}
            </select>
          </div>

          {/* Brand Filter */}
          <div>
            <label className="block text-[10px] font-semibold text-slate-400 mb-1">Brand</label>
            <select
              value={selectedBrand}
              onChange={(e) => setSelectedBrand(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-sky-500"
            >
              <option value="">All Brands</option>
              {brands.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>

          {/* Car Body Type */}
          <div>
            <label className="block text-[10px] font-semibold text-slate-400 mb-1">Body Type</label>
            <select
              value={selectedCarType}
              onChange={(e) => setSelectedCarType(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-sky-500"
            >
              <option value="">All Types</option>
              <option value="SEDAN">Sedan</option>
              <option value="SUV">SUV</option>
              <option value="COUPE">Coupe</option>
              <option value="LUXURY">Luxury</option>
              <option value="HATCHBACK">Hatchback</option>
              <option value="CONVERTIBLE">Convertible</option>
            </select>
          </div>

          {/* Fuel Filter */}
          <div>
            <label className="block text-[10px] font-semibold text-slate-400 mb-1">Fuel</label>
            <select
              value={selectedFuel}
              onChange={(e) => setSelectedFuel(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-sky-500"
            >
              <option value="">All Fuels</option>
              <option value="ELECTRIC">Electric</option>
              <option value="HYBRID">Hybrid</option>
              <option value="PETROL">Petrol</option>
              <option value="DIESEL">Diesel</option>
            </select>
          </div>

          {/* Transmission Filter */}
          <div>
            <label className="block text-[10px] font-semibold text-slate-400 mb-1">Transmission</label>
            <select
              value={selectedTransmission}
              onChange={(e) => setSelectedTransmission(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-sky-500"
            >
              <option value="">All Transmissions</option>
              <option value="AUTOMATIC">Automatic</option>
              <option value="MANUAL">Manual</option>
            </select>
          </div>

          {/* Sort By */}
          <div>
            <label className="block text-[10px] font-semibold text-slate-400 mb-1">Sort By</label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-sky-500"
            >
              <option value="featured">Featured / Newest</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="name">Name (A-Z)</option>
            </select>
          </div>
        </div>

        {/* Sliders & Toggles row */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2 border-t border-slate-800/80">
          <div className="w-full sm:w-64 space-y-1">
            <div className="flex justify-between text-xs font-medium text-slate-300">
              <span>Max Daily Rate:</span>
              <span className="text-sky-400 font-bold">${maxPrice}/day</span>
            </div>
            <input
              type="range"
              min="50"
              max="500"
              step="10"
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-full accent-sky-500 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
            />
          </div>

          <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
            <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={availableOnly}
                onChange={(e) => setAvailableOnly(e.target.checked)}
                className="rounded bg-slate-950 border-slate-700 text-sky-500 focus:ring-sky-500 h-4 w-4"
              />
              Available Vehicles Only
            </label>

            <button
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs text-slate-400 hover:text-white bg-slate-800/60 hover:bg-slate-800 rounded-lg transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Filters
            </button>
          </div>
        </div>
      </div>

      {/* Active Date / Location Info Banner */}
      {(startDate || endDate) && (
        <div className="p-3.5 rounded-2xl bg-sky-500/10 border border-sky-500/30 text-sky-300 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-sky-400 flex-shrink-0" />
            <span>
              Checking real-time vehicle availability for <strong>{startDate || 'Selected start'}</strong> to <strong>{endDate || 'Selected end'}</strong> in <strong>{filterCity}</strong>. Only conflict-free vehicles are shown.
            </span>
          </div>
          <button
            onClick={() => {
              setStartDate('');
              setEndDate('');
            }}
            className="text-[11px] underline text-sky-400 hover:text-white"
          >
            Clear Dates
          </button>
        </div>
      )}

      {/* Vehicle Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="h-96 rounded-2xl bg-slate-900 animate-pulse border border-slate-800" />
          ))}
        </div>
      ) : cars.length === 0 ? (
        <div className="p-16 rounded-3xl glass-card border border-slate-800 text-center space-y-4">
          <AlertCircle className="w-12 h-12 text-slate-500 mx-auto" />
          <h3 className="text-lg font-bold text-white">No vehicles found matching criteria</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Try choosing a different city or dates to discover cars from other local garages.
          </p>
          <button
            onClick={handleResetFilters}
            className="px-4 py-2 bg-sky-500 hover:bg-sky-400 text-xs font-semibold text-white rounded-xl transition-colors shadow-lg"
          >
            Clear All Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {cars.map((car) => (
            <CarCard
              key={car.id}
              car={car}
              onQuickBook={(selected) => setSelectedCar(selected)}
            />
          ))}
        </div>
      )}

      {/* Booking Modal */}
      {selectedCar && (
        <BookingModal
          car={selectedCar}
          isOpen={!!selectedCar}
          initialStartDate={startDate}
          initialEndDate={endDate}
          onClose={() => setSelectedCar(null)}
          onSuccess={(booking) => {
            setToastMsg(`Booking #${booking.id} created! The garage owner has received your request.`);
          }}
        />
      )}
    </div>
  );
};
