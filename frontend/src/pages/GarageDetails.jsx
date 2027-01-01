import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { garageApi } from '../api';
import { CarCard } from '../components/CarCard';
import { BookingModal } from '../components/BookingModal';
import { useAuth } from '../context/AuthContext';
import {
  Building2,
  MapPin,
  Phone,
  Mail,
  ShieldCheck,
  Car,
  ArrowLeft,
} from 'lucide-react';

export const GarageDetails = () => {
  const { id } = useParams();
  const { isAuthenticated } = useAuth();
  const [garage, setGarage] = useState(null);
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedCarForBooking, setSelectedCarForBooking] = useState(null);

  const fetchGarageAndCars = async () => {
    setLoading(true);
    setError('');
    try {
      const [garageRes, carsRes] = await Promise.all([
        garageApi.getGarageById(id),
        garageApi.getGarageCars(id),
      ]);

      if (garageRes.success && garageRes.data) {
        setGarage(garageRes.data);
      }
      if (carsRes.success && carsRes.data) {
        setCars(carsRes.data);
      }
    } catch (err) {
      console.error('Failed to load garage details:', err);
      setError(err.message || 'Unable to load garage details right now.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchGarageAndCars();
    }
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!garage) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center space-y-4">
        <h2 className="text-2xl font-bold text-white">{error ? 'Failed to Load Garage' : 'Garage Not Found'}</h2>
        <p className="text-sm text-slate-400">{error || 'The requested rental garage could not be found or has not been approved yet.'}</p>
        <div className="flex items-center justify-center gap-3">
          {error && (
            <button
              type="button"
              onClick={fetchGarageAndCars}
              className="px-4 py-2 rounded-xl bg-cyan-500 text-slate-950 text-xs font-bold hover:bg-cyan-400 transition-colors"
            >
              Retry
            </button>
          )}
          <Link to="/garages" className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-sky-500 text-white text-xs font-bold">
            <ArrowLeft className="w-4 h-4" /> Back to Garages
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Back Button */}
      <Link
        to="/garages"
        className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back to all rental shops
      </Link>

      {/* Garage Header Banner Card */}
      <div className="glass-panel rounded-3xl border border-slate-800 overflow-hidden relative shadow-2xl">
        <div className="h-64 sm:h-80 w-full relative overflow-hidden bg-slate-950">
          <img
            src={
              garage.imageUrl ||
              'https://images.unsplash.com/photo-1580273916550-e323be2ae537?w=800&auto=format&fit=crop&q=80'
            }
            alt={garage.name}
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent" />

          {/* Top badges */}
          <div className="absolute top-5 left-5 flex items-center gap-2">
            <span className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-slate-950/90 text-cyan-300 border border-cyan-500/30 backdrop-blur-md">
              <MapPin className="w-3.5 h-3.5 text-rose-400" />
              {garage.city} Hub
            </span>
            <span className="flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 backdrop-blur-md">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              Verified & Inspected
            </span>
          </div>
        </div>

        {/* Info Content */}
        <div className="p-6 sm:p-8 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800/80 pb-6">
            <div>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-white">{garage.name}</h1>
              <p className="text-sm text-slate-400 mt-1 max-w-2xl">
                {garage.description || 'Welcome to our premium rental shop. We maintain a showroom condition fleet.'}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="px-4 py-2.5 rounded-2xl bg-slate-900 border border-slate-800 text-center">
                <span className="block text-2xl font-extrabold text-cyan-400">{cars.length}</span>
                <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Total Fleet</span>
              </div>
              <div className="px-4 py-2.5 rounded-2xl bg-slate-900 border border-slate-800 text-center">
                <span className="block text-2xl font-extrabold text-emerald-400">
                  {cars.filter((c) => c.available).length}
                </span>
                <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Available</span>
              </div>
            </div>
          </div>

          {/* Contact Details Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-slate-300">
            <div className="p-3.5 rounded-2xl bg-slate-900/60 border border-slate-800 flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center flex-shrink-0">
                <MapPin className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[10px] text-slate-400 uppercase font-semibold">Address</p>
                <p className="font-medium text-white">{garage.address}, {garage.city}</p>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-900/60 border border-slate-800 flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 flex items-center justify-center flex-shrink-0">
                <Phone className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[10px] text-slate-400 uppercase font-semibold">Contact Phone</p>
                <p className="font-medium text-white">{garage.phone || '+91 Support Line'}</p>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-900/60 border border-slate-800 flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400 flex items-center justify-center flex-shrink-0">
                <Building2 className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[10px] text-slate-400 uppercase font-semibold">Garage Owner</p>
                <p className="font-medium text-white">{garage.ownerName || 'Verified Host'}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Fleet Showcase Header */}
      <div className="space-y-6">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div>
            <h2 className="text-2xl font-bold text-white">Garage Fleet ({cars.length})</h2>
            <p className="text-xs text-slate-400">All vehicles in this hub. Only currently available vehicles can be booked immediately.</p>
          </div>
        </div>

        {cars.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {cars.map((car) => (
              <CarCard
                key={car.id}
                car={car}
                onQuickBook={(selectedCar) => setSelectedCarForBooking(selectedCar)}
              />
            ))}
          </div>
        ) : (
          <div className="glass-panel p-12 text-center rounded-3xl border border-slate-800 space-y-2">
            <Car className="w-10 h-10 text-slate-500 mx-auto" />
            <h3 className="text-base font-bold text-white">No Vehicles Listed Yet</h3>
            <p className="text-xs text-slate-400">This garage owner is currently restocking vehicles. Check back shortly!</p>
          </div>
        )}
      </div>

      {/* Booking Modal */}
      {selectedCarForBooking && (
        <BookingModal
          isOpen={!!selectedCarForBooking}
          car={selectedCarForBooking}
          onClose={() => setSelectedCarForBooking(null)}
          onSuccess={() => setSelectedCarForBooking(null)}
        />
      )}
    </div>
  );
};
