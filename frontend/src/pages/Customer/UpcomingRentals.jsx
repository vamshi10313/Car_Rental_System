import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar, Clock, CheckCircle2, MapPin, Car, Phone,
  ShieldCheck, AlertCircle, Sparkles, ArrowRight, Eye,
  Navigation, FileCheck2, Info, RefreshCw
} from 'lucide-react';
import { customerApi } from '../../api';

export function UpcomingRentals() {
  const [upcomingList, setUpcomingList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchUpcoming = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await customerApi.getUpcomingRentals();
      const list = Array.isArray(res) ? res : (res?.data || []);
      setUpcomingList(list);
    } catch (err) {
      console.error('Failed to load upcoming rentals:', err);
      setError(err.message || 'Failed to load upcoming itineraries.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUpcoming();
  }, []);

  const getDaysUntilPickup = (startDate) => {
    if (!startDate) return 0;
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const start = new Date(startDate);
    start.setHours(0, 0, 0, 0);
    const diff = start - now;
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    return days;
  };

  const getDaysCount = (start, end) => {
    if (!start || !end) return 1;
    const diff = Math.round((new Date(end) - new Date(start)) / (1000 * 60 * 60 * 24));
    return Math.max(1, diff);
  };

  // Sort upcoming chronologically (closest first)
  const sortedUpcoming = [...upcomingList].sort((a, b) => {
    const aDate = a.fromDate || a.startDate || 0;
    const bDate = b.fromDate || b.startDate || 0;
    return new Date(aDate) - new Date(bDate);
  });

  const nextTrip = sortedUpcoming[0];
  const nextTripStart = nextTrip ? (nextTrip.fromDate || nextTrip.startDate) : null;
  const nextTripEnd = nextTrip ? (nextTrip.toDate || nextTrip.endDate) : null;
  const nextTripDays = nextTripStart ? getDaysUntilPickup(nextTripStart) : null;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header Banner */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400 uppercase tracking-widest mb-1">
              <Clock className="w-4 h-4" />
              Upcoming Trips & Itineraries
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Confirmed Upcoming Rentals
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              View your itinerary countdowns, garage station pickup directions, and vehicle pickup checklists.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={fetchUpcoming}
              className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 transition-colors"
              title="Refresh itinerary"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <Link
              to="/cars"
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white text-xs font-semibold shadow-lg shadow-sky-500/20 transition-all flex items-center gap-2"
            >
              <Car className="w-4 h-4" /> Book New Rental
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
          <div className="space-y-6">
            <div className="h-64 bg-slate-900/60 border border-slate-800 rounded-3xl animate-pulse" />
            <div className="h-44 bg-slate-900/60 border border-slate-800 rounded-2xl animate-pulse" />
          </div>
        )}

        {/* Empty State */}
        {!loading && sortedUpcoming.length === 0 && (
          <div className="rounded-3xl bg-slate-900/40 border border-slate-800/80 p-12 text-center space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto">
              <Calendar className="w-8 h-8 opacity-75" />
            </div>
            <h3 className="text-lg font-bold text-white">No Upcoming Trips</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              You don't have any confirmed upcoming rentals scheduled right now. Plan your next weekend getaway or executive commute!
            </p>
            <Link
              to="/cars"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-white text-xs font-semibold transition-all shadow-lg shadow-sky-500/20"
            >
              <Car className="w-4 h-4" /> Explore Available Fleet
            </Link>
          </div>
        )}

        {/* Next Trip Hero Countdown Banner */}
        {!loading && nextTrip && (
          <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-emerald-950/50 via-slate-900 to-sky-950/40 border border-emerald-500/30 p-6 sm:p-8 backdrop-blur-xl shadow-2xl">
            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              {/* Left Info */}
              <div className="space-y-3 flex-1">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                  <Sparkles className="w-3.5 h-3.5" />
                  NEXT DEPARTURE
                </div>

                <h2 className="text-2xl sm:text-3xl font-black text-white">
                  {nextTrip.car?.name || nextTrip.carName}
                </h2>

                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300">
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-sky-400" />
                    <span>Pickup: <strong className="text-white">{nextTripStart}</strong></span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-sky-400" />
                    <span>Return: <strong className="text-white">{nextTripEnd}</strong></span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-rose-400" />
                    <span>{nextTrip.car?.garage?.name || nextTrip.garageName} ({nextTrip.car?.garage?.city || nextTrip.garageCity})</span>
                  </div>
                </div>
              </div>

              {/* Countdown Pill Card */}
              <div className="flex flex-col sm:flex-row items-center gap-4 bg-slate-950/80 border border-slate-800/90 rounded-2xl p-4 sm:p-5 backdrop-blur-md">
                <div className="text-center sm:text-right">
                  <div className="text-3xl sm:text-4xl font-black text-emerald-400">
                    {nextTripDays === 0 ? 'TODAY' : nextTripDays > 0 ? `${nextTripDays}` : 'STARTED'}
                  </div>
                  <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                    {nextTripDays === 0 ? 'Pickup Date' : nextTripDays === 1 ? 'Day Remaining' : nextTripDays > 1 ? 'Days to Pickup' : 'Trip In Progress'}
                  </span>
                </div>

                <div className="border-t sm:border-t-0 sm:border-l border-slate-800 pt-3 sm:pt-0 sm:pl-4">
                  <Link
                    to={`/customer/bookings/${nextTrip.id}`}
                    className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-lg shadow-emerald-500/20 transition-all flex items-center gap-1.5"
                  >
                    <span>View Itinerary</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Upcoming Rentals List */}
        {!loading && sortedUpcoming.length > 0 && (
          <div className="space-y-6">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Calendar className="w-4 h-4 text-sky-400" />
              All Scheduled Trips ({sortedUpcoming.length})
            </h3>

            <div className="grid grid-cols-1 gap-4">
              {sortedUpcoming.map((b) => {
                const car = b.car || {};
                const garage = car.garage || {};
                const startDate = b.fromDate || b.startDate;
                const endDate = b.toDate || b.endDate;
                const days = b.days || getDaysCount(startDate, endDate);
                const daysLeft = getDaysUntilPickup(startDate);

                return (
                  <div
                    key={b.id}
                    className="rounded-3xl bg-slate-900/80 border border-slate-800 p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:border-slate-700 transition-all backdrop-blur-xl"
                  >
                    {/* Left: Car Photo & Details */}
                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 flex-1">
                      <div className="w-full sm:w-36 h-28 rounded-2xl overflow-hidden bg-slate-950 shrink-0 border border-slate-800">
                        <img
                          src={b.carImageUrl || car.imageUrl || 'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800&auto=format&fit=crop&q=80'}
                          alt={car.name || b.carName}
                          className="w-full h-full object-cover object-center"
                        />
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                            Confirmed #{b.id}
                          </span>
                          <span className="text-xs text-slate-400 font-medium">
                            {daysLeft === 0 ? 'Departs today' : daysLeft > 0 ? `Departs in ${daysLeft} days` : 'Active rental'}
                          </span>
                        </div>

                        <h4 className="text-base font-bold text-white">{car.name || b.carName}</h4>

                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400">
                          <div className="flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5 text-sky-400" />
                            <span>{startDate} → {endDate}</span>
                            <span className="text-slate-500">({days} days)</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-rose-400" />
                            <span>{garage.name || b.garageName}</span>
                          </div>
                        </div>
                      </div>
                    </div>


                    {/* Right: Station Address & Action */}
                    <div className="flex flex-col sm:flex-row md:flex-col items-start md:items-end justify-between border-t md:border-t-0 border-slate-800 pt-4 md:pt-0 gap-3 shrink-0">
                      <div className="text-left md:text-right">
                        <span className="text-xs text-slate-400 block">Total Rental</span>
                        <span className="text-lg font-black text-white">₹{b.totalPrice}</span>
                      </div>

                      <Link
                        to={`/customer/bookings/${b.id}`}
                        className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-sky-400 hover:text-sky-300 text-xs font-semibold transition-colors flex items-center gap-1.5"
                      >
                        <Eye className="w-3.5 h-3.5" /> View Details & Directions
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Departure Preparation Checklist */}
        <div className="rounded-3xl bg-slate-900/60 border border-slate-800 p-6 space-y-4 backdrop-blur-md">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <FileCheck2 className="w-4 h-4 text-emerald-400" />
            Pickup Checklist & Essential Information
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800/80 space-y-1">
              <span className="font-bold text-white block">1. Valid Driver's License</span>
              <p className="text-slate-400">
                Bring your original physical driver's license matching your profile name for quick verification.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800/80 space-y-1">
              <span className="font-bold text-white block">2. Station Vehicle Inspection</span>
              <p className="text-slate-400">
                Perform a 360° walkaround check with the host and verify fuel/charge level before departure.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800/80 space-y-1">
              <span className="font-bold text-white block">3. 24/7 Roadside Assistance</span>
              <p className="text-slate-400">
                DriveElite emergency roadside concierge is included throughout your rental duration.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
