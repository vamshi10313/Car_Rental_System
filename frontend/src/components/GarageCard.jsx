import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone, Car, ArrowRight, ShieldCheck, Star } from 'lucide-react';

export const GarageCard = ({ garage }) => {
  return (
    <div className="group rounded-3xl glass-card border border-slate-800 hover:border-cyan-500/40 transition-all duration-300 hover:shadow-xl hover:shadow-cyan-500/10 flex flex-col overflow-hidden bg-slate-900/70 relative">
      {/* Header Banner */}
      <div className="relative h-44 w-full overflow-hidden bg-slate-950">
        <img
          src={
            garage.imageUrl ||
            'https://images.unsplash.com/photo-1580273916550-e323be2ae537?w=800&auto=format&fit=crop&q=80'
          }
          alt={garage.name}
          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />

        {/* City Badge */}
        <div className="absolute top-3.5 left-3.5 flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-slate-950/85 text-cyan-300 border border-cyan-500/30 backdrop-blur-md">
          <MapPin className="w-3.5 h-3.5 text-rose-400" />
          <span>{garage.city}</span>
        </div>

        {/* Verified Badge */}
        <div className="absolute top-3.5 right-3.5 flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 backdrop-blur-md">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          <span>Verified Hub</span>
        </div>

        {/* Total Fleet Pill */}
        <div className="absolute bottom-3 left-3.5 flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-900/90 text-white border border-slate-700/80">
          <Car className="w-3.5 h-3.5 text-sky-400" />
          <span>{garage.totalCars || 0} Vehicles in Fleet</span>
        </div>
      </div>

      {/* Content Body */}
      <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold text-white group-hover:text-cyan-400 transition-colors">
              {garage.name}
            </h3>
          </div>

          <p className="text-xs text-slate-400 line-clamp-2">
            {garage.description || 'Authorized premium rental shop offering inspected, top-tier vehicles.'}
          </p>

          <div className="pt-2 space-y-1 text-xs text-slate-300">
            <div className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-slate-500 flex-shrink-0 mt-0.5" />
              <span className="line-clamp-1">{garage.address}</span>
            </div>
            {garage.phone && (
              <div className="flex items-center gap-2 text-slate-400">
                <Phone className="w-3.5 h-3.5 text-slate-500 flex-shrink-0" />
                <span>{garage.phone}</span>
              </div>
            )}
          </div>
        </div>

        {/* Action Button */}
        <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between">
          <span className="text-xs text-slate-400">Owner: <strong className="text-slate-200">{garage.ownerName || 'Verified Partner'}</strong></span>
          <Link
            to={`/garages/${garage.id}`}
            className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-sky-500 to-cyan-500 hover:from-sky-400 hover:to-cyan-400 shadow-md shadow-sky-500/20 transition-all flex items-center gap-1.5 group-hover:gap-2"
          >
            Explore Fleet
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
};
