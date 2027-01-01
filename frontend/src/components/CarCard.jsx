import React from 'react';
import { Link } from 'react-router-dom';
import { Fuel, Gauge, Users, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const CarCard = ({ car, onQuickBook }) => {
  const { isAuthenticated, isCustomer } = useAuth();
  const isElectric = car.fuelType === 'ELECTRIC';

  return (
    <div className="group rounded-2xl glass-card hover:border-sky-500/40 transition-all duration-300 hover:shadow-xl hover:shadow-sky-500/5 flex flex-col overflow-hidden">
      {/* Image Container */}
      <div className="relative h-52 w-full overflow-hidden bg-slate-950">
        <img
          src={car.imageUrl || 'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800&auto=format&fit=crop&q=80'}
          alt={car.name}
          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent opacity-80" />

        {/* Brand Badge */}
        <div className="absolute top-3 left-3">
          <span className="px-2.5 py-1 rounded-md text-xs font-semibold bg-slate-900/85 text-sky-400 border border-slate-700/60 backdrop-blur-md">
            {car.brandName || 'Brand'}
          </span>
        </div>

        {/* Availability Badge */}
        <div className="absolute top-3 right-3">
          {car.isCurrentlyBooked ? (
            <span className="flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium bg-amber-500/20 text-amber-300 border border-amber-500/30 backdrop-blur-md">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
              Booked Today
            </span>
          ) : car.available ? (
            <span className="flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 backdrop-blur-md">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              Available
            </span>
          ) : (
            <span className="flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium bg-rose-500/20 text-rose-300 border border-rose-500/30 backdrop-blur-md">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-400"></span>
              Unavailable
            </span>
          )}
        </div>
      </div>

        {/* Details Container */}
        <div className="p-5 flex-1 flex flex-col justify-between space-y-3.5">
          <div>
            {/* Garage Location Pill */}
            {car.garageName && (
              <div className="flex items-center gap-1.5 text-[11px] text-cyan-400/90 font-medium mb-1.5">
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-cyan-400"></span>
                <span className="font-semibold">{car.garageName}</span>
                {car.garageCity && <span className="text-slate-500">• {car.garageCity}</span>}
              </div>
            )}

            <div className="flex items-baseline justify-between mb-1">
              <h3 className="text-lg font-bold text-white group-hover:text-sky-400 transition-colors line-clamp-1">
                {car.name}
              </h3>
              {car.modelYear && (
                <span className="text-xs text-slate-400 font-mono">{car.modelYear}</span>
              )}
            </div>
            <p className="text-xs text-slate-400 line-clamp-2 min-h-[32px]">
              {car.description || 'Premium luxury vehicle with state of the art safety and comfort features.'}
            </p>
          </div>

        {/* Specs Highlights */}
        <div className="grid grid-cols-3 gap-2 py-3 border-y border-slate-800/80 text-slate-300 text-xs">
          <div className="flex flex-col items-center justify-center p-2 rounded-lg bg-slate-800/40 text-center">
            <Gauge className="w-4 h-4 text-sky-400 mb-1" />
            <span className="capitalize font-medium text-[11px]">{car.transmission?.toLowerCase()}</span>
          </div>
          <div className="flex flex-col items-center justify-center p-2 rounded-lg bg-slate-800/40 text-center">
            <Fuel className={`w-4 h-4 mb-1 ${isElectric ? 'text-emerald-400' : 'text-amber-400'}`} />
            <span className="capitalize font-medium text-[11px]">{car.fuelType?.toLowerCase()}</span>
          </div>
          <div className="flex flex-col items-center justify-center p-2 rounded-lg bg-slate-800/40 text-center">
            <Users className="w-4 h-4 text-purple-400 mb-1" />
            <span className="font-medium text-[11px]">{car.seatingCapacity || 5} Seats</span>
          </div>
        </div>

        {/* Price & Action */}
        <div className="flex items-center justify-between pt-1">
          <div>
            <span className="text-2xl font-extrabold text-white">₹{car.pricePerDay}</span>
            <span className="text-xs text-slate-400 ml-1">/ day</span>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to={`/cars/${car.id}`}
              className="px-3 py-2 rounded-xl text-xs font-semibold text-slate-300 bg-slate-800 hover:bg-slate-700 hover:text-white transition-colors"
            >
              Details
            </Link>

            {onQuickBook && (!isAuthenticated || isCustomer) && (
              car.available ? (
                <button
                  type="button"
                  onClick={() => onQuickBook(car)}
                  className="px-3.5 py-2 rounded-xl text-xs font-semibold text-white bg-sky-500 hover:bg-sky-400 shadow-md shadow-sky-500/20 transition-all flex items-center gap-1"
                >
                  Book
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  disabled
                  title={car.isCurrentlyBooked ? "This car is currently reserved / booked" : "This car is currently unavailable for booking"}
                  className="px-3.5 py-2 rounded-xl text-xs font-medium text-slate-500 bg-slate-800/80 cursor-not-allowed border border-slate-700/50 flex items-center gap-1"
                >
                  {car.isCurrentlyBooked ? 'Booked' : 'Unavailable'}
                </button>
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
