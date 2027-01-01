import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Heart, Car, Calendar, MapPin, Fuel, Gauge, Users,
  Sparkles, ArrowRight, Trash2, AlertCircle, RefreshCw
} from 'lucide-react';
import { customerApi } from '../../api';

export function Favorites() {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionLoading, setActionLoading] = useState(null);

  const fetchFavorites = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await customerApi.getFavorites();
      const list = Array.isArray(res) ? res : (res?.data || []);
      setFavorites(list);
    } catch (err) {
      console.error('Failed to load favorites:', err);
      setError(err.message || 'Failed to load your wishlist.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFavorites();
  }, []);

  const handleRemoveFavorite = async (carId, e) => {
    e.preventDefault();
    e.stopPropagation();
    setActionLoading(carId);
    try {
      await customerApi.removeFavorite(carId);
      setFavorites((prev) => prev.filter((f) => (f.car?.id || f.carId || f.id) !== carId));
    } catch (err) {
      setError(err.message || 'Failed to remove from wishlist.');
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header Banner */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-rose-400 uppercase tracking-widest mb-1">
              <Heart className="w-4 h-4 fill-rose-500" />
              Saved Dream Cars
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              My Saved Wishlist ({favorites.length})
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Quick access to your curated favorite vehicles for easy booking and price tracking.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={fetchFavorites}
              className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 transition-colors"
              title="Refresh wishlist"
              aria-label="Refresh wishlist"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <Link
              to="/cars"
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white text-xs font-semibold shadow-lg shadow-sky-500/20 transition-all flex items-center gap-2"
            >
              <Car className="w-4 h-4" /> Discover More Cars
            </Link>
          </div>
        </div>

        {/* Error Notice */}
        {error && (
          <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Loading Skeleton */}
        {loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-80 bg-slate-900/60 border border-slate-800 rounded-3xl animate-pulse" />
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && favorites.length === 0 && (
          <div className="rounded-3xl bg-slate-900/40 border border-slate-800/80 p-12 text-center space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center mx-auto">
              <Heart className="w-8 h-8 fill-rose-500/30" />
            </div>
            <h3 className="text-lg font-bold text-white">Your Wishlist is Empty</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              Save your favorite luxury and sports cars to this list by clicking the heart icon while browsing our fleet.
            </p>
            <Link
              to="/cars"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-white text-xs font-semibold transition-all shadow-lg shadow-sky-500/20"
            >
              <Car className="w-4 h-4" /> Browse Fleet Catalog
            </Link>
          </div>
        )}

        {/* Favorites Grid */}
        {!loading && favorites.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {favorites.map((fav) => {
              const car = fav.car || fav;
              const carId = car.id || fav.carId;
              const isElectric = car.fuelType === 'ELECTRIC';

              return (
                <div
                  key={fav.id || carId}
                  className="group rounded-3xl bg-slate-900/80 border border-slate-800 hover:border-rose-500/40 transition-all duration-300 hover:shadow-xl hover:shadow-rose-500/5 flex flex-col overflow-hidden backdrop-blur-xl"
                >
                  {/* Image Container */}
                  <div className="relative h-48 w-full overflow-hidden bg-slate-950">
                    <img
                      src={car.imageUrl || 'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800&auto=format&fit=crop&q=80'}
                      alt={car.name}
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-80" />

                    {/* Brand Pill */}
                    <div className="absolute top-3 left-3">
                      <span className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-slate-900/90 text-sky-300 border border-slate-700/80 backdrop-blur-md">
                        {car.brandName || car.brand?.name || 'Verified'}
                      </span>
                    </div>

                    {/* Remove from wishlist button */}
                    <button
                      type="button"
                      onClick={(e) => handleRemoveFavorite(carId, e)}
                      disabled={actionLoading === carId}
                      className="absolute top-3 right-3 p-2 rounded-xl bg-slate-900/80 hover:bg-rose-500/20 text-rose-400 border border-slate-700/80 hover:border-rose-500/40 backdrop-blur-md transition-colors"
                      title="Remove from wishlist"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Body Content */}
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div>
                      {/* Garage Location Pill */}
                      {(car.garageName || car.garage?.name) && (
                        <div className="flex items-center gap-1.5 text-[11px] text-cyan-400 font-medium mb-1">
                          <MapPin className="w-3.5 h-3.5 text-rose-400" />
                          <span className="font-semibold">{car.garageName || car.garage?.name}</span>
                          <span className="text-slate-500">• {car.garageCity || car.garage?.city}</span>
                        </div>
                      )}

                      <h3 className="text-base font-bold text-white group-hover:text-sky-400 transition-colors line-clamp-1">
                        {car.name}
                      </h3>

                      <p className="text-xs text-slate-400 line-clamp-2 mt-1">
                        {car.description || 'DriveElite certified luxury vehicle with premium comfort and technology.'}
                      </p>
                    </div>

                    {/* Key Specs */}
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

                    {/* Price & Book CTA */}
                    <div className="flex items-center justify-between pt-1">
                      <div>
                        <span className="text-xl font-extrabold text-white">₹{car.pricePerDay}</span>
                        <span className="text-xs text-slate-400 ml-1">/ day</span>
                      </div>

                      <Link
                        to={`/cars/${carId}`}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white shadow-lg shadow-sky-500/20 transition-all hover:scale-[1.02]"
                      >
                        <span>Book Car</span>
                        <ArrowRight className="w-3.5 h-3.5" />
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
  );
}
