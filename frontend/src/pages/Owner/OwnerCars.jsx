import React, { useState, useEffect, useMemo } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  Car, Plus, Search, Filter, Edit2, Trash2, CheckCircle2,
  XCircle, Fuel, Gauge, DollarSign, Calendar, Eye,
  AlertTriangle, RefreshCw, Sparkles, Layers, ShieldCheck
} from 'lucide-react';
import { ownerApi, brandApi } from '../../api';
import ConfirmDialog from '../../components/owner/ConfirmDialog';

const TRANSMISSION_OPTIONS = ['AUTOMATIC', 'MANUAL'];
const FUEL_OPTIONS = ['PETROL', 'DIESEL', 'ELECTRIC', 'HYBRID'];
const CAR_TYPE_OPTIONS = ['SEDAN', 'SUV', 'COUPE', 'HATCHBACK', 'LUXURY', 'CONVERTIBLE'];

const INITIAL_FORM_STATE = {
  brand: '',
  model: '',
  carType: 'SEDAN',
  year: new Date().getFullYear(),
  licensePlate: '',
  color: 'Black',
  transmission: 'AUTOMATIC',
  fuelType: 'PETROL',
  seatingCapacity: 5,
  pricePerDay: 50,
  imageUrl: '',
  description: '',
  available: true
};

export function OwnerCars() {
  const { garage, refreshLayout } = useOutletContext() || {};
  const isSuspended = garage?.status === 'SUSPENDED';
  const [cars, setCars] = useState([]);
  const [brandNames, setBrandNames] = useState(['Tesla', 'BMW', 'Mercedes-Benz', 'Audi', 'Toyota', 'Porsche', 'Hyundai', 'Mahindra', 'Tata Motors', 'Ford']);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState(null);

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL'); // ALL, AVAILABLE, INACTIVE
  const [fuelFilter, setFuelFilter] = useState('ALL');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCar, setEditingCar] = useState(null);
  const [formData, setFormData] = useState(INITIAL_FORM_STATE);
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formError, setFormError] = useState(null);

  // Confirm Delete / Deactivate Dialog
  const [confirmDialog, setConfirmDialog] = useState({
    isOpen: false,
    carId: null,
    carName: '',
    loading: false
  });

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const normalizeCar = (car) => ({
    ...car,
    brand: car.brandName || car.brand?.name || car.brand || 'Vehicle',
    model: car.name || car.model || 'Model',
    carType: car.carType || 'SEDAN',
    year: car.modelYear || car.year || new Date().getFullYear(),
    licensePlate: car.registrationNumber || car.licensePlate || '',
    color: car.color || 'Black',
    transmission: car.transmission || 'AUTOMATIC',
    fuelType: car.fuelType || 'PETROL',
    seatingCapacity: car.seatingCapacity || 5,
    pricePerDay: car.pricePerDay || 50,
    imageUrl: car.imageUrl || '',
    description: car.description || '',
    available: car.isUnderMaintenance !== undefined ? !car.isUnderMaintenance : (car.available !== undefined ? car.available : true),
    isCurrentlyBooked: !!car.isCurrentlyBooked
  });

  const fetchCars = async () => {
    setLoading(true);
    setError(null);
    try {
      const [res, brandsRes] = await Promise.all([
        ownerApi.getCars(),
        brandApi.getBrands().catch(() => ({ data: [] }))
      ]);
      const rawList = Array.isArray(res) ? res : (Array.isArray(res?.data) ? res.data : []);
      setCars(rawList.map(normalizeCar));
      const bList = Array.isArray(brandsRes?.data) ? brandsRes.data : [];
      if (bList.length > 0) {
        setBrandNames(bList.map((b) => b.name).filter(Boolean));
      }
    } catch (err) {
      console.error('Failed to load fleet:', err);
      setError(err.message || 'Failed to load vehicle fleet. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCars();
  }, []);

  // Filtered cars
  const filteredCars = useMemo(() => {
    return cars.filter(car => {
      const matchesSearch = 
        car.brand?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        car.model?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        car.licensePlate?.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesStatus = 
        statusFilter === 'ALL' ? true :
        statusFilter === 'AVAILABLE' ? car.available :
        !car.available;

      const matchesFuel = 
        fuelFilter === 'ALL' ? true :
        car.fuelType?.toUpperCase() === fuelFilter;

      return matchesSearch && matchesStatus && matchesFuel;
    });
  }, [cars, searchQuery, statusFilter, fuelFilter]);

  // Statistics
  const stats = useMemo(() => {
    const total = cars.length;
    const available = cars.filter(c => c.available).length;
    const inactive = total - available;
    const avgPrice = total > 0 
      ? (cars.reduce((sum, c) => sum + (c.pricePerDay || 0), 0) / total).toFixed(0)
      : 0;
    return { total, available, inactive, avgPrice };
  }, [cars]);

  // Modal Open Handlers
  const handleOpenAddModal = () => {
    setEditingCar(null);
    setFormData(INITIAL_FORM_STATE);
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (car) => {
    setEditingCar(car);
    setFormData({
      brand: car.brand || '',
      model: car.model || '',
      carType: car.carType || 'SEDAN',
      year: car.year || new Date().getFullYear(),
      licensePlate: car.licensePlate || '',
      color: car.color || 'Black',
      transmission: car.transmission || 'AUTOMATIC',
      fuelType: car.fuelType || 'PETROL',
      seatingCapacity: car.seatingCapacity || 5,
      pricePerDay: car.pricePerDay || 50,
      imageUrl: car.imageUrl || '',
      description: car.description || '',
      available: car.available !== undefined ? car.available : true
    });
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingCar(null);
    setFormData(INITIAL_FORM_STATE);
    setFormError(null);
  };

  // Form Submission
  const handleSubmitForm = async (e) => {
    e.preventDefault();
    setFormError(null);
    setFormSubmitting(true);

    const payload = {
      name: formData.model,
      brandName: formData.brand,
      carType: formData.carType,
      registrationNumber: formData.licensePlate,
      modelYear: formData.year,
      color: formData.color,
      transmission: formData.transmission,
      fuelType: formData.fuelType,
      seatingCapacity: formData.seatingCapacity,
      pricePerDay: formData.pricePerDay,
      imageUrl: formData.imageUrl,
      description: formData.description,
      available: formData.available
    };

    try {
      if (editingCar) {
        await ownerApi.updateCar(editingCar.id, payload);
        showToast(`${formData.brand} ${formData.model} updated successfully!`);
      } else {
        await ownerApi.addCar(payload);
        showToast(`${formData.brand} ${formData.model} added to your fleet!`);
      }
      handleCloseModal();
      fetchCars();
      if (refreshLayout) refreshLayout();
    } catch (err) {
      console.error('Failed to save vehicle:', err);
      setFormError(err.message || 'Failed to save vehicle. Check all fields and try again.');
    } finally {
      setFormSubmitting(false);
    }
  };

  // Toggle Availability
  const handleToggleAvailability = async (car) => {
    try {
      await ownerApi.toggleCarStatus(car.id);
      showToast(`${car.brand} ${car.model} is now ${!car.available ? 'Available' : 'Inactive'}`);
      setCars(prev => prev.map(c => c.id === car.id ? { ...c, available: !c.available } : c));
    } catch (err) {
      console.error('Failed to toggle availability:', err);
      showToast(err.message || err.response?.data?.message || 'Failed to update vehicle availability', 'error');
    }
  };

  // Delete / Deactivate
  const handleDeleteClick = (car) => {
    setConfirmDialog({
      isOpen: true,
      carId: car.id,
      carName: `${car.brand} ${car.model} (${car.licensePlate || 'No Plate'})`,
      loading: false
    });
  };

  const handleConfirmDelete = async () => {
    setConfirmDialog(prev => ({ ...prev, loading: true }));
    try {
      const res = await ownerApi.deleteCar(confirmDialog.carId);
      const message = res?.message || res?.data?.message || 'Vehicle removed or deactivated safely.';
      showToast(message);
      setConfirmDialog({ isOpen: false, carId: null, carName: '', loading: false });
      fetchCars();
      if (refreshLayout) refreshLayout();
    } catch (err) {
      console.error('Failed to delete/deactivate car:', err);
      showToast(err.message || err.response?.data?.message || 'Failed to remove vehicle.', 'error');
      setConfirmDialog(prev => ({ ...prev, loading: false }));
    }
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toast && (
        <div className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-3.5 rounded-xl shadow-2xl backdrop-blur-md border animate-bounce ${
          toast.type === 'error'
            ? 'bg-rose-950/90 border-rose-500/30 text-rose-200'
            : 'bg-emerald-950/90 border-emerald-500/30 text-emerald-200'
        }`}>
          {toast.type === 'error' ? <AlertTriangle className="w-5 h-5 text-rose-400" /> : <CheckCircle2 className="w-5 h-5 text-emerald-400" />}
          <span className="text-sm font-medium">{toast.message}</span>
        </div>
      )}

      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-slate-900 via-indigo-950/50 to-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl backdrop-blur-sm">
        <div>
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-500/10 border border-indigo-500/20 rounded-xl text-indigo-400">
              <Car className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white tracking-tight">Fleet Management</h1>
              <p className="text-sm text-slate-400 mt-0.5">Manage your vehicles, pricing, specs, and operational availability</p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchCars}
            disabled={loading}
            className="p-2.5 bg-slate-800/80 hover:bg-slate-700 text-slate-300 rounded-xl border border-slate-700 transition"
            title="Refresh Fleet"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>

          <button
            onClick={handleOpenAddModal}
            disabled={isSuspended}
            title={isSuspended ? 'Suspended garages cannot add vehicles' : 'Add Vehicle'}
            className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-medium rounded-xl shadow-lg shadow-indigo-600/20 transition transform active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>Add Vehicle</span>
          </button>
        </div>
      </div>

      {/* KPI Stats Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-slate-900/60 border border-slate-800/80 rounded-xl p-4 backdrop-blur-sm">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold uppercase tracking-wider mb-2">
            <span>Total Fleet</span>
            <Car className="w-4 h-4 text-indigo-400" />
          </div>
          <p className="text-2xl font-bold text-white">{stats.total}</p>
          <span className="text-xs text-slate-500">Vehicles in your garage</span>
        </div>

        <div className="bg-slate-900/60 border border-slate-800/80 rounded-xl p-4 backdrop-blur-sm">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold uppercase tracking-wider mb-2">
            <span>Available</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-2xl font-bold text-emerald-400">{stats.available}</p>
          <span className="text-xs text-slate-500">Ready for booking</span>
        </div>

        <div className="bg-slate-900/60 border border-slate-800/80 rounded-xl p-4 backdrop-blur-sm">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold uppercase tracking-wider mb-2">
            <span>Inactive / Paused</span>
            <XCircle className="w-4 h-4 text-rose-400" />
          </div>
          <p className="text-2xl font-bold text-rose-400">{stats.inactive}</p>
          <span className="text-xs text-slate-500">Hidden from customer search</span>
        </div>

        <div className="bg-slate-900/60 border border-slate-800/80 rounded-xl p-4 backdrop-blur-sm">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold uppercase tracking-wider mb-2">
            <span>Avg Daily Rate</span>
            <DollarSign className="w-4 h-4 text-amber-400" />
          </div>
          <p className="text-2xl font-bold text-amber-400">₹{stats.avgPrice}<span className="text-xs text-slate-400">/day</span></p>
          <span className="text-xs text-slate-500">Across active fleet</span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-xl backdrop-blur-md flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by brand, model, plate..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-800/80 border border-slate-700/80 rounded-lg text-sm text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500 transition"
          />
        </div>

        {/* Filters */}
        <div className="flex items-center gap-3 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
          {/* Status Filter */}
          <div className="flex items-center bg-slate-800/80 border border-slate-700/80 rounded-lg p-1 text-xs font-medium">
            <button
              onClick={() => setStatusFilter('ALL')}
              className={`px-3 py-1.5 rounded-md transition ${statusFilter === 'ALL' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'}`}
            >
              All ({cars.length})
            </button>
            <button
              onClick={() => setStatusFilter('AVAILABLE')}
              className={`px-3 py-1.5 rounded-md transition ${statusFilter === 'AVAILABLE' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-white'}`}
            >
              Available ({stats.available})
            </button>
            <button
              onClick={() => setStatusFilter('INACTIVE')}
              className={`px-3 py-1.5 rounded-md transition ${statusFilter === 'INACTIVE' ? 'bg-rose-600 text-white' : 'text-slate-400 hover:text-white'}`}
            >
              Inactive ({stats.inactive})
            </button>
          </div>

          {/* Fuel Filter */}
          <select
            value={fuelFilter}
            onChange={(e) => setFuelFilter(e.target.value)}
            className="px-3 py-2 bg-slate-800/80 border border-slate-700/80 rounded-lg text-xs text-slate-300 focus:outline-none focus:border-indigo-500"
          >
            <option value="ALL">All Fuel Types</option>
            {FUEL_OPTIONS.map(f => (
              <option key={f} value={f}>{f}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Fleet Cards Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="bg-slate-900/60 border border-slate-800 rounded-2xl h-80 animate-pulse" />
          ))}
        </div>
      ) : error ? (
        <div className="bg-rose-950/30 border border-rose-800/50 rounded-2xl p-8 text-center">
          <AlertTriangle className="w-10 h-10 text-rose-400 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-white mb-1">Failed to Load Fleet</h3>
          <p className="text-sm text-rose-300 max-w-md mx-auto mb-4">{error}</p>
          <button
            onClick={fetchCars}
            className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-lg text-sm font-medium transition"
          >
            Retry
          </button>
        </div>
      ) : filteredCars.length === 0 ? (
        <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-12 text-center">
          <Car className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-white mb-1">
            {cars.length === 0 ? 'No vehicles in your fleet yet' : 'No matching vehicles found'}
          </h3>
          <p className="text-sm text-slate-400 max-w-md mx-auto mb-6">
            {cars.length === 0
              ? 'Start listing your garage vehicles to receive booking requests and earn revenue.'
              : 'Try adjusting your search query or filter settings.'}
          </p>
          {cars.length === 0 ? (
            <button
              onClick={handleOpenAddModal}
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-medium rounded-xl text-sm transition"
            >
              Add Your First Vehicle
            </button>
          ) : (
            <button
              onClick={() => { setSearchQuery(''); setStatusFilter('ALL'); setFuelFilter('ALL'); }}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-medium transition"
            >
              Reset Filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCars.map((car) => (
            <div
              key={car.id}
              className={`group bg-slate-900/70 border rounded-2xl overflow-hidden backdrop-blur-md transition-all duration-300 hover:shadow-2xl hover:border-slate-700 flex flex-col ${
                car.available ? 'border-slate-800' : 'border-slate-800/50 opacity-85'
              }`}
            >
              {/* Image Preview Header */}
              <div className="relative h-48 bg-slate-950 overflow-hidden">
                {car.imageUrl ? (
                  <img
                    src={car.imageUrl}
                    alt={`${car.brand} ${car.model}`}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=800&auto=format&fit=crop&q=80';
                    }}
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-slate-600 bg-gradient-to-br from-slate-900 to-slate-950">
                    <Car className="w-12 h-12 mb-2 opacity-50" />
                    <span className="text-xs">No image provided</span>
                  </div>
                )}

                {/* Status Badge */}
                <div className="absolute top-3 left-3 flex items-center gap-1.5">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-semibold backdrop-blur-md flex items-center gap-1.5 shadow-lg ${
                    car.removedByAdmin
                      ? 'bg-rose-600/30 text-rose-200 border border-rose-500/50'
                      : car.available
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                      : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                  }`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${car.available && !car.removedByAdmin ? 'bg-emerald-400' : 'bg-rose-400'}`} />
                    {car.removedByAdmin ? 'Removed by Admin' : car.available ? 'Available' : 'Inactive'}
                  </span>
                  {car.available && car.isCurrentlyBooked && (
                    <span className="px-2 py-1 rounded-full text-[10px] font-semibold backdrop-blur-md bg-amber-500/20 text-amber-300 border border-amber-500/30 shadow-lg">
                      Booked Today
                    </span>
                  )}
                </div>

                {/* License Plate Tag */}
                {car.licensePlate && (
                  <div className="absolute top-3 right-3 bg-slate-900/80 backdrop-blur-md px-2.5 py-1 rounded-md text-[11px] font-mono text-slate-300 border border-slate-700 shadow-md">
                    {car.licensePlate}
                  </div>
                )}

                {/* Price Pill */}
                <div className="absolute bottom-3 right-3 bg-indigo-950/90 backdrop-blur-md px-3 py-1 rounded-xl text-white font-bold text-sm border border-indigo-500/30 shadow-lg">
                  ₹{car.pricePerDay}<span className="text-xs font-normal text-indigo-300">/day</span>
                </div>
              </div>

              {/* Body Info */}
              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <h3 className="text-lg font-bold text-white group-hover:text-indigo-400 transition-colors">
                      {car.brand} {car.model}
                    </h3>
                    <span className="text-xs font-semibold px-2 py-0.5 bg-slate-800 text-slate-300 rounded border border-slate-700">
                      {car.year}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 line-clamp-2">
                    {car.description || 'Reliable and well-maintained vehicle ready for bookings.'}
                  </p>
                  {car.removedByAdmin && car.moderationReason && (
                    <p className="text-[11px] text-rose-300 bg-rose-500/10 border border-rose-500/20 rounded-lg px-2.5 py-1.5 mt-2">
                      Moderation Notice: {car.moderationReason}
                    </p>
                  )}
                </div>

                {/* Specs Pill Grid */}
                <div className="grid grid-cols-3 gap-2 text-[11px] text-slate-300 py-2 border-y border-slate-800/80">
                  <div className="flex items-center gap-1.5 bg-slate-800/50 p-1.5 rounded-lg">
                    <Gauge className="w-3.5 h-3.5 text-indigo-400" />
                    <span className="truncate">{car.transmission || 'Auto'}</span>
                  </div>
                  <div className="flex items-center gap-1.5 bg-slate-800/50 p-1.5 rounded-lg">
                    <Fuel className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="truncate">{car.fuelType || 'Petrol'}</span>
                  </div>
                  <div className="flex items-center gap-1.5 bg-slate-800/50 p-1.5 rounded-lg">
                    <Layers className="w-3.5 h-3.5 text-amber-400" />
                    <span className="truncate">{car.seatingCapacity || 5} seats</span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center gap-2 pt-1">
                  {/* Availability Toggle */}
                  <button
                    onClick={() => handleToggleAvailability(car)}
                    disabled={isSuspended || car.removedByAdmin}
                    title={car.removedByAdmin ? 'Locked by Administrator moderation' : ''}
                    className={`flex-1 py-2 px-3 rounded-xl text-xs font-semibold transition flex items-center justify-center gap-1.5 border disabled:opacity-40 disabled:cursor-not-allowed ${
                      car.available
                        ? 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
                        : 'bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border-emerald-500/30'
                    }`}
                  >
                    {car.available ? 'Pause Availability' : 'Activate Vehicle'}
                  </button>

                  {/* Edit Button */}
                  <button
                    onClick={() => handleOpenEditModal(car)}
                    disabled={isSuspended || car.removedByAdmin}
                    title={car.removedByAdmin ? 'Locked by Administrator moderation' : isSuspended ? 'Disabled while garage is suspended' : 'Edit vehicle details'}
                    className="p-2 bg-indigo-600/10 hover:bg-indigo-600/20 disabled:opacity-40 disabled:cursor-not-allowed text-indigo-400 border border-indigo-500/20 rounded-xl transition"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>

                  {/* Delete / Safe Deactivate Button */}
                  <button
                    onClick={() => handleDeleteClick(car)}
                    disabled={isSuspended || car.removedByAdmin}
                    title={car.removedByAdmin ? 'Locked by Administrator moderation' : isSuspended ? 'Disabled while garage is suspended' : 'Remove or safely deactivate vehicle'}
                    className="p-2 bg-rose-600/10 hover:bg-rose-600/20 disabled:opacity-40 disabled:cursor-not-allowed text-rose-400 border border-rose-500/20 rounded-xl transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Vehicle Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
          <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-6 my-8 text-white">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-5">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-indigo-500/10 border border-indigo-500/20 rounded-xl text-indigo-400">
                  {editingCar ? <Edit2 className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">
                    {editingCar ? `Edit ${editingCar.brand} ${editingCar.model}` : 'Add New Vehicle'}
                  </h3>
                  <p className="text-xs text-slate-400">
                    {editingCar ? 'Update vehicle specs, rates, and details' : 'Register a new vehicle into your garage fleet'}
                  </p>
                </div>
              </div>
              <button
                onClick={handleCloseModal}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition"
              >
                ✕
              </button>
            </div>

            {formError && (
              <div className="mb-4 p-3 bg-rose-950/50 border border-rose-800/50 rounded-xl flex items-center gap-2 text-xs text-rose-200">
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleSubmitForm} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Brand */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Brand <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    list="car-brands-list"
                    placeholder="e.g. BMW, Tesla, Toyota"
                    value={formData.brand}
                    onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-800/80 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:border-indigo-500"
                  />
                  <datalist id="car-brands-list">
                    {brandNames.map(b => <option key={b} value={b} />)}
                  </datalist>
                </div>

                {/* Vehicle Body Type */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Body Category
                  </label>
                  <select
                    value={formData.carType}
                    onChange={(e) => setFormData({ ...formData, carType: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-800/80 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:border-indigo-500"
                  >
                    {CAR_TYPE_OPTIONS.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>

                {/* Model */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Model <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. M3, Model 3, Camry"
                    value={formData.model}
                    onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-800/80 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>

                {/* Year */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Year <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="number"
                    required
                    min="1990"
                    max={new Date().getFullYear() + 1}
                    value={formData.year}
                    onChange={(e) => setFormData({ ...formData, year: parseInt(e.target.value) || 2024 })}
                    className="w-full px-3.5 py-2.5 bg-slate-800/80 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>

                {/* License Plate */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    License Plate <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. ABC-1234"
                    value={formData.licensePlate}
                    onChange={(e) => setFormData({ ...formData, licensePlate: e.target.value.toUpperCase() })}
                    className="w-full px-3.5 py-2.5 bg-slate-800/80 border border-slate-700 rounded-xl text-sm text-white font-mono uppercase focus:outline-none focus:border-indigo-500"
                  />
                </div>

                {/* Price Per Day */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Daily Rate (₹ INR) <span className="text-rose-400">*</span>
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-bold">₹</span>
                    <input
                      type="number"
                      required
                      min="1"
                      step="0.01"
                      placeholder="50.00"
                      value={formData.pricePerDay}
                      onChange={(e) => setFormData({ ...formData, pricePerDay: parseFloat(e.target.value) || 0 })}
                      className="w-full pl-8 pr-4 py-2.5 bg-slate-800/80 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                {/* Color */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">Color</label>
                  <input
                    type="text"
                    placeholder="e.g. Midnight Silver"
                    value={formData.color}
                    onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-800/80 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>

                {/* Transmission */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">Transmission</label>
                  <select
                    value={formData.transmission}
                    onChange={(e) => setFormData({ ...formData, transmission: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-800/80 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:border-indigo-500"
                  >
                    {TRANSMISSION_OPTIONS.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>

                {/* Fuel Type */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">Fuel Type</label>
                  <select
                    value={formData.fuelType}
                    onChange={(e) => setFormData({ ...formData, fuelType: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-800/80 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:border-indigo-500"
                  >
                    {FUEL_OPTIONS.map(f => <option key={f} value={f}>{f}</option>)}
                  </select>
                </div>

                {/* Seating Capacity */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">Seating Capacity</label>
                  <input
                    type="number"
                    min="1"
                    max="20"
                    value={formData.seatingCapacity}
                    onChange={(e) => setFormData({ ...formData, seatingCapacity: parseInt(e.target.value) || 5 })}
                    className="w-full px-3.5 py-2.5 bg-slate-800/80 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>

                {/* Availability Initial State */}
                <div className="flex items-center gap-3 pt-6">
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.available}
                      onChange={(e) => setFormData({ ...formData, available: e.target.checked })}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
                  </label>
                  <span className="text-xs font-semibold text-slate-300">
                    {formData.available ? 'Available immediately' : 'Mark as inactive for now'}
                  </span>
                </div>
              </div>

              {/* Image URL */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Image URL (Unsplash or direct image link)
                </label>
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/photo-..."
                  value={formData.imageUrl}
                  onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-800/80 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Description & Highlights</label>
                <textarea
                  rows="3"
                  placeholder="Describe vehicle condition, features (GPS, Sunroof, Leather seats, Apple CarPlay), and guidelines..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-800/80 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:border-indigo-500 resize-none"
                />
              </div>

              {/* Modal Buttons */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  disabled={formSubmitting}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-sm font-medium transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={formSubmitting}
                  className="flex items-center gap-2 px-6 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm font-semibold shadow-lg shadow-indigo-600/20 transition disabled:opacity-50"
                >
                  {formSubmitting && <RefreshCw className="w-4 h-4 animate-spin" />}
                  <span>{editingCar ? 'Save Changes' : 'Create Vehicle'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirm Deletion Dialog */}
      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        title="Remove / Deactivate Vehicle"
        message={`Are you sure you want to remove "${confirmDialog.carName}"? If this vehicle has existing booking history or active reservations, it will be safely deactivated and marked inactive instead of causing data loss.`}
        confirmText="Yes, Deactivate"
        confirmVariant="danger"
        isLoading={confirmDialog.loading}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmDialog({ isOpen: false, carId: null, carName: '', loading: false })}
      />
    </div>
  );
}

export default OwnerCars;
