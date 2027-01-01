import React, { useState, useEffect, useCallback } from 'react';
import { adminApi } from '../../api';
import { Pagination } from '../../components/Pagination';
import { ReasonModal } from '../../components/ReasonModal';
import {
  Car,
  Trash2,
  Search,
  Filter,
  CheckCircle2,
  ShieldAlert,
  RotateCcw,
  Ban,
} from 'lucide-react';

export const ManageCars = () => {
  const [cars, setCars] = useState([]);
  const [pageInfo, setPageInfo] = useState({ page: 0, totalPages: 0, totalElements: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [search, setSearch] = useState('');
  const [garageStatusFilter, setGarageStatusFilter] = useState('');
  const [moderatedFilter, setModeratedFilter] = useState('');
  const [page, setPage] = useState(0);
  const [modalAction, setModalAction] = useState(null);

  const fetchCars = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await adminApi.getAdminCars({
        search: search.trim() || undefined,
        garageStatus: garageStatusFilter || undefined,
        removedByAdmin: moderatedFilter === '' ? undefined : moderatedFilter === 'true',
        page,
        size: 10,
      });
      if (res.success && res.data) {
        setCars(res.data.content || []);
        setPageInfo({
          page: res.data.page ?? 0,
          totalPages: res.data.totalPages ?? 0,
          totalElements: res.data.totalElements ?? 0,
        });
      }
    } catch (err) {
      setError(err.message || 'Failed to load fleet listings');
    } finally {
      setLoading(false);
    }
  }, [search, garageStatusFilter, moderatedFilter, page]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchCars();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchCars]);

  const handleRestore = async (car) => {
    try {
      const res = await adminApi.toggleCarStatus(car.id, false, 'Restored by Administrator');
      if (res.success) {
        setFeedback(`Restored listing "${car.name}".`);
        fetchCars();
      }
    } catch (err) {
      setError(err.message || 'Failed to restore listing');
    }
  };

  const handleConfirmModal = async (reason) => {
    if (!modalAction) return;
    if (modalAction.type === 'remove') {
      const res = await adminApi.toggleCarStatus(modalAction.car.id, true, reason);
      if (res.success) {
        setFeedback(`Removed unsafe/fake listing "${modalAction.car.name}" and cancelled open bookings.`);
      }
    } else if (modalAction.type === 'delete') {
      const res = await adminApi.deleteCar(modalAction.car.id, reason);
      if (res.success) {
        setFeedback(`Permanently deleted listing "${modalAction.car.name}".`);
      }
    }
    fetchCars();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <div className="inline-flex items-center gap-1.5 text-sky-400 text-xs font-semibold tracking-wider uppercase mb-1">
          <Car className="w-4 h-4" />
          Platform Fleet Oversight & Moderation
        </div>
        <h1 className="text-3xl font-extrabold text-white">All Platform Vehicle Listings</h1>
        <p className="text-sm text-slate-400 mt-1">
          Inspect every car across all garages (including pending and suspended shops) and remove fake or unsafe listings with a recorded moderation reason.
        </p>
      </div>

      {error && (
        <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
          {error}
        </div>
      )}

      {feedback && (
        <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center justify-between">
          <span>{feedback}</span>
          <button type="button" onClick={() => setFeedback('')} className="text-emerald-400 hover:text-white">
            Dismiss
          </button>
        </div>
      )}

      {/* Search & Filter */}
      <div className="p-4 rounded-2xl glass-panel border border-slate-800 flex flex-col lg:flex-row items-center justify-between gap-4">
        <div className="relative flex-1 w-full lg:max-w-md">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setPage(0);
              setSearch(e.target.value);
            }}
            placeholder="Search by model, brand, plate, garage, or city..."
            className="w-full pl-10 pr-4 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
          <Filter className="w-4 h-4 text-slate-400" />
          <select
            value={garageStatusFilter}
            onChange={(e) => {
              setPage(0);
              setGarageStatusFilter(e.target.value);
            }}
            className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-500"
          >
            <option value="">All Garage Statuses</option>
            <option value="APPROVED">Approved Garages</option>
            <option value="PENDING">Pending Garages</option>
            <option value="SUSPENDED">Suspended Garages</option>
            <option value="REJECTED">Rejected Garages</option>
          </select>

          <select
            value={moderatedFilter}
            onChange={(e) => {
              setPage(0);
              setModeratedFilter(e.target.value);
            }}
            className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-500"
          >
            <option value="">All Moderation States</option>
            <option value="false">Active / Unmoderated</option>
            <option value="true">Removed by Admin</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="py-20 flex justify-center">
          <div className="w-10 h-10 border-4 border-sky-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : (
        <div className="rounded-2xl glass-panel border border-slate-800 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="text-[11px] uppercase tracking-wider text-slate-400 bg-slate-950/80 border-b border-slate-800">
                <tr>
                  <th className="py-3.5 px-4">Vehicle</th>
                  <th className="py-3.5 px-4">Garage & City</th>
                  <th className="py-3.5 px-4">Specs</th>
                  <th className="py-3.5 px-4">Daily Rate</th>
                  <th className="py-3.5 px-4">Moderation & Status</th>
                  <th className="py-3.5 px-4 text-right">Moderation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {cars.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="py-12 text-center text-slate-500">
                      No vehicle listings match your filters.
                    </td>
                  </tr>
                ) : (
                  cars.map((car) => (
                    <tr key={car.id} className="hover:bg-slate-800/30 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={car.imageUrl || 'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=200'}
                            alt={car.name}
                            className="w-12 h-10 object-cover rounded-lg bg-slate-950 border border-slate-800"
                          />
                          <div>
                            <p className="font-bold text-white text-sm">{car.name}</p>
                            <p className="text-[11px] text-sky-400 font-medium">
                              {car.brandName} &middot; {car.modelYear || 2024}
                            </p>
                            {car.registrationNumber && (
                              <span className="text-[10px] text-slate-500 font-mono">{car.registrationNumber}</span>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 space-y-1">
                        <p className="font-bold text-cyan-300">{car.garageName || 'Not Assigned'}</p>
                        <p className="text-[10px] text-slate-400">
                          {car.garageCity || 'Unknown City'} &middot; Garage: {car.garageStatus}
                        </p>
                        {car.ownerBlocked && (
                          <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-rose-500/15 text-rose-400 text-[9px] font-bold">
                            <Ban className="w-2.5 h-2.5" /> Owner Blocked
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 space-y-0.5">
                        <p className="capitalize font-medium text-white">
                          {car.fuelType?.toLowerCase()} &middot; {car.transmission?.toLowerCase()}
                        </p>
                        <p className="text-[11px] text-slate-400">
                          {car.seatingCapacity || 5} Seats &middot; {car.carType || 'SEDAN'}
                        </p>
                      </td>

                      <td className="py-3.5 px-4 font-mono font-extrabold text-white text-sm">
                        ₹{car.pricePerDay} <span className="text-[10px] text-slate-400 font-normal">/ day</span>
                      </td>

                      <td className="py-3.5 px-4 space-y-1">
                        {car.removedByAdmin ? (
                          <div>
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/15 text-rose-400 border border-rose-500/30">
                              <ShieldAlert className="w-3 h-3" />
                              REMOVED BY ADMIN
                            </span>
                            {car.moderationReason && (
                              <p className="text-[10px] text-rose-300/80 mt-1 max-w-[200px]">{car.moderationReason}</p>
                            )}
                          </div>
                        ) : (
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${
                              car.available
                                ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                                : 'bg-amber-500/15 text-amber-400 border-amber-500/30'
                            }`}
                          >
                            <CheckCircle2 className="w-3 h-3" />
                            {car.available ? 'Active Listing' : 'Owner Paused'}
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          {car.removedByAdmin ? (
                            <button
                              type="button"
                              onClick={() => handleRestore(car)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 font-semibold text-xs transition-colors"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                              Restore
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setModalAction({ type: 'remove', car })}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 font-semibold text-xs transition-colors"
                            >
                              <ShieldAlert className="w-3.5 h-3.5" />
                              Remove
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setModalAction({ type: 'delete', car })}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                            title="Permanently Delete Listing"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <Pagination
            page={pageInfo.page}
            totalPages={pageInfo.totalPages}
            totalElements={pageInfo.totalElements}
            onPageChange={setPage}
          />
        </div>
      )}

      <ReasonModal
        isOpen={Boolean(modalAction)}
        title={
          modalAction?.type === 'delete'
            ? `Permanently Delete "${modalAction?.car?.name || ''}"`
            : `Remove Unsafe/Fake Listing "${modalAction?.car?.name || ''}"`
        }
        subtitle="Locks listing from public search & owner re-activation, and cancels/refunds affected open bookings."
        confirmLabel={modalAction?.type === 'delete' ? 'Delete Permanently' : 'Remove Listing'}
        confirmTone="danger"
        placeholder="Reason (e.g. Fake registration plate, safety violation, misleading photos)..."
        onClose={() => setModalAction(null)}
        onConfirm={handleConfirmModal}
      />
    </div>
  );
};
