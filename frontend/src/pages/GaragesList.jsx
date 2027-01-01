import React, { useState, useEffect } from 'react';
import { garageApi } from '../api';
import { GarageCard } from '../components/GarageCard';
import { useAuth } from '../context/AuthContext';
import { Building2, MapPin, Search, AlertCircle } from 'lucide-react';

export const GaragesList = () => {
  const { selectedCity, setSelectedCity } = useAuth();
  const [garages, setGarages] = useState([]);
  const [cities, setCities] = useState(['All Cities']);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    const fetchCities = async () => {
      try {
        const res = await garageApi.getCities();
        if (res.success && res.data) {
          setCities(['All Cities', ...res.data]);
        }
      } catch (err) {
        console.error('Failed to load cities:', err);
      }
    };
    fetchCities();
  }, []);

  useEffect(() => {
    let active = true;
    const fetchGarages = async () => {
      setLoading(true);
      setError('');
      try {
        const cityParam = selectedCity !== 'All Cities' ? selectedCity : undefined;
        const res = await garageApi.getGarages({
          city: cityParam,
          search: debouncedSearch || undefined,
        });
        if (active && res.success && res.data) {
          setGarages(res.data);
        }
      } catch (err) {
        console.error('Failed to load garages:', err);
        if (active) {
          setError(err.message || 'Failed to load rental garages.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchGarages();
    return () => {
      active = false;
    };
  }, [selectedCity, debouncedSearch]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-800/80 pb-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-semibold mb-3">
            <Building2 className="w-3.5 h-3.5" />
            Verified Rental Hubs & Garages
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Explore Car Rental Shops in <span className="text-cyan-400">{selectedCity}</span>
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Choose from authorized rental garages, compare their fleets, and reserve your dream car directly.
          </p>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="glass-panel p-4 sm:p-5 rounded-2xl border border-slate-800 flex flex-col md:flex-row gap-4 items-center justify-between">
        {/* City Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-2 md:pb-0 scrollbar-none">
          <MapPin className="w-4 h-4 text-rose-400 flex-shrink-0 ml-1" />
          {cities.map((city) => (
            <button
              key={city}
              onClick={() => setSelectedCity(city)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                selectedCity === city
                  ? 'bg-gradient-to-r from-sky-500 to-cyan-500 text-white shadow-md shadow-sky-500/20'
                  : 'bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800'
              }`}
            >
              {city}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search garage name or area..."
            className="w-full pl-10 pr-4 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
          />
        </div>
      </div>

      {/* Error Notice */}
      {error && (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Garage Cards Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-96 rounded-3xl bg-slate-900/40 border border-slate-800 animate-pulse" />
          ))}
        </div>
      ) : garages.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {garages.map((garage) => (
            <GarageCard key={garage.id} garage={garage} />
          ))}
        </div>
      ) : (
        <div className="glass-panel p-12 text-center rounded-3xl border border-slate-800 space-y-4">
          <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center mx-auto text-slate-400">
            <Building2 className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-white">No Rental Garages Found</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            We couldn't find any approved rental shops in <strong>{selectedCity}</strong> matching your criteria. Try switching to "All Cities" or searching a different area.
          </p>
          <button
            onClick={() => {
              setSelectedCity('All Cities');
              setSearch('');
            }}
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-sky-500 text-white hover:bg-sky-400 transition-colors"
          >
            Show All Cities
          </button>
        </div>
      )}
    </div>
  );
};
