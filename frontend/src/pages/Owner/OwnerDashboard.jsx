import React, { useState, useEffect } from 'react';
import { ownerApi, brandApi } from '../../api';
import { useAuth } from '../../context/AuthContext';
import {
  Building2,
  Car,
  Calendar,
  DollarSign,
  Plus,
  Edit2,
  Trash2,
  ShieldCheck,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  MapPin,
  Phone,
  Mail,
  Gauge,
  Fuel,
  Users,
} from 'lucide-react';

export const OwnerDashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('fleet'); // 'fleet', 'bookings', 'garage', 'stats'
  const [stats, setStats] = useState(null);
  const [garage, setGarage] = useState(null);
  const [cars, setCars] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  // Modals state
  const [showAddCarModal, setShowAddCarModal] = useState(false);
  const [editingCar, setEditingCar] = useState(null);
  const [showGarageModal, setShowGarageModal] = useState(false);

  // Form states
  const [carForm, setCarForm] = useState({
    name: '',
    brandId: '',
    carType: 'SEDAN',
    registrationNumber: '',
    modelYear: 2024,
    color: 'Black',
    transmission: 'AUTOMATIC',
    fuelType: 'PETROL',
    seatingCapacity: 5,
    pricePerDay: '',
    description: '',
    imageUrl: '',
    available: true,
  });

  const [garageForm, setGarageForm] = useState({
    name: '',
    description: '',
    address: '',
    city: 'Hyderabad',
    state: 'Telangana',
    pincode: '500081',
    phone: '',
    email: '',
    imageUrl: '',
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const [statsRes, garageRes, carsRes, bookingsRes, brandsRes] = await Promise.all([
        ownerApi.getDashboardStats(),
        ownerApi.getGarage(),
        ownerApi.getCars(),
        ownerApi.getBookings(),
        brandApi.getBrands(),
      ]);

      if (statsRes.success) setStats(statsRes.data);
      if (garageRes.success && garageRes.data) {
        setGarage(garageRes.data);
        setGarageForm({
          name: garageRes.data.name || '',
          description: garageRes.data.description || '',
          address: garageRes.data.address || '',
          city: garageRes.data.city || 'Hyderabad',
          state: garageRes.data.state || '',
          pincode: garageRes.data.pincode || '',
          phone: garageRes.data.phone || '',
          email: garageRes.data.email || '',
          imageUrl: garageRes.data.imageUrl || '',
        });
      }
      if (carsRes.success) setCars(carsRes.data);
      if (bookingsRes.success) setBookings(bookingsRes.data);
      if (brandsRes.success) {
        setBrands(brandsRes.data);
        if (brandsRes.data.length > 0 && !carForm.brandId) {
          setCarForm((prev) => ({ ...prev, brandId: brandsRes.data[0].id }));
        }
      }
    } catch (err) {
      console.error('Failed to load owner data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSaveGarage = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      const res = await ownerApi.saveGarage(garageForm);
      if (res.success) {
        setMessage('Garage profile saved! New garages require admin approval to appear in search.');
        setShowGarageModal(false);
        loadData();
      }
    } catch (err) {
      setError(err.message || 'Failed to save garage details');
    }
  };

  const handleSaveCar = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      if (editingCar) {
        await ownerApi.updateCar(editingCar.id, carForm);
        setMessage('Vehicle updated successfully!');
      } else {
        await ownerApi.addCar(carForm);
        setMessage('Vehicle added to garage fleet successfully!');
      }
      setShowAddCarModal(false);
      setEditingCar(null);
      resetCarForm();
      loadData();
    } catch (err) {
      setError(err.message || 'Failed to save vehicle');
    }
  };

  const handleDeleteCar = async (carId) => {
    if (!window.confirm('Are you sure you want to remove this vehicle from your fleet?')) return;
    try {
      await ownerApi.deleteCar(carId);
      setMessage('Vehicle removed successfully.');
      loadData();
    } catch (err) {
      setError(err.message || 'Failed to delete vehicle');
    }
  };

  const handleUpdateBookingStatus = async (bookingId, status) => {
    try {
      await ownerApi.updateBookingStatus(bookingId, status);
      setMessage(`Booking marked as ${status}`);
      loadData();
    } catch (err) {
      setError(err.message || 'Failed to update booking status');
    }
  };

  const openEditCarModal = (car) => {
    setEditingCar(car);
    setCarForm({
      name: car.name,
      brandId: car.brandId,
      carType: car.carType || 'SEDAN',
      registrationNumber: car.registrationNumber || '',
      modelYear: car.modelYear || 2024,
      color: car.color || 'Black',
      transmission: car.transmission || 'AUTOMATIC',
      fuelType: car.fuelType || 'PETROL',
      seatingCapacity: car.seatingCapacity || 5,
      pricePerDay: car.pricePerDay || '',
      description: car.description || '',
      imageUrl: car.imageUrl || '',
      available: car.available ?? true,
    });
    setShowAddCarModal(true);
  };

  const resetCarForm = () => {
    setCarForm({
      name: '',
      brandId: brands[0]?.id || '',
      carType: 'SEDAN',
      registrationNumber: '',
      modelYear: 2024,
      color: 'Black',
      transmission: 'AUTOMATIC',
      fuelType: 'PETROL',
      seatingCapacity: 5,
      pricePerDay: '',
      description: '',
      imageUrl: '',
      available: true,
    });
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Top Banner & Garage Status */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-purple-500/30 relative overflow-hidden bg-gradient-to-r from-slate-900 via-slate-900 to-purple-950/40">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-purple-500/20 text-purple-300 border border-purple-500/40 flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5" />
                Garage Owner Portal
              </span>
              {garage?.status === 'APPROVED' ? (
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-1.5">
                  <CheckCircle className="w-3.5 h-3.5" />
                  Live & Approved
                </span>
              ) : garage?.status === 'PENDING' ? (
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  Awaiting Admin Approval
                </span>
              ) : (
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-rose-500/20 text-rose-300 border border-rose-500/40 flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5" />
                  Not Registered
                </span>
              )}
            </div>

            <h1 className="text-3xl font-extrabold text-white">
              {garage?.name || 'My Rental Shop'}
            </h1>
            <p className="text-xs text-slate-400 max-w-xl">
              {garage ? (
                <span>📍 {garage.address}, {garage.city} • Contact: {garage.phone || user?.phone}</span>
              ) : (
                'Set up your garage profile and shop address to begin listing cars and accepting bookings.'
              )}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowGarageModal(true)}
              className="px-4 py-2.5 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 transition-colors flex items-center gap-2"
            >
              <Edit2 className="w-4 h-4 text-purple-400" />
              {garage ? 'Edit Garage Profile' : 'Register Garage'}
            </button>
            <button
              onClick={() => {
                if (!garage) {
                  alert('Please register your garage first before adding vehicles.');
                  setShowGarageModal(true);
                  return;
                }
                setEditingCar(null);
                resetCarForm();
                setShowAddCarModal(true);
              }}
              className="px-4 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white shadow-lg shadow-purple-500/25 transition-all flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Add Vehicle
            </button>
          </div>
        </div>
      </div>

      {/* Alerts */}
      {message && (
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 flex-shrink-0" />
            <span>{message}</span>
          </div>
          <button onClick={() => setMessage('')} className="text-slate-400 hover:text-white">✕</button>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
          <button onClick={() => setError('')} className="text-slate-400 hover:text-white">✕</button>
        </div>
      )}

      {/* Quick Stats Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Total Fleet</span>
            <Car className="w-4 h-4 text-purple-400" />
          </div>
          <p className="text-2xl font-extrabold text-white">{stats?.totalCars || 0}</p>
          <p className="text-[11px] text-slate-500">{stats?.availableCars || 0} currently available</p>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Pending Bookings</span>
            <Clock className="w-4 h-4 text-amber-400" />
          </div>
          <p className="text-2xl font-extrabold text-amber-400">{stats?.pendingBookings || 0}</p>
          <p className="text-[11px] text-slate-500">Requires your approval</p>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Active Rentals</span>
            <CheckCircle className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-2xl font-extrabold text-emerald-400">{stats?.activeBookings || 0}</p>
          <p className="text-[11px] text-slate-500">Confirmed on road</p>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Total Earnings</span>
            <DollarSign className="w-4 h-4 text-cyan-400" />
          </div>
          <p className="text-2xl font-extrabold text-cyan-400">${stats?.totalRevenue || 0}</p>
          <p className="text-[11px] text-slate-500">From completed rentals</p>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-3 border-b border-slate-800 pb-2">
        <button
          onClick={() => setActiveTab('fleet')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-colors flex items-center gap-2 ${
            activeTab === 'fleet'
              ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <Car className="w-4 h-4" />
          Fleet Management ({cars.length})
        </button>
        <button
          onClick={() => setActiveTab('bookings')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-colors flex items-center gap-2 ${
            activeTab === 'bookings'
              ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <Calendar className="w-4 h-4" />
          Booking Requests ({bookings.length})
        </button>
      </div>

      {/* Tab 1: Fleet Management */}
      {activeTab === 'fleet' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-white">Vehicles in your Fleet</h3>
            <button
              onClick={() => {
                if (!garage) {
                  alert('Please register your garage first.');
                  setShowGarageModal(true);
                  return;
                }
                setEditingCar(null);
                resetCarForm();
                setShowAddCarModal(true);
              }}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-purple-600 hover:bg-purple-500 text-white flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" /> Add Car
            </button>
          </div>

          {cars.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {cars.map((car) => (
                <div
                  key={car.id}
                  className="glass-card rounded-2xl border border-slate-800 overflow-hidden bg-slate-900/60 flex flex-col justify-between"
                >
                  <div className="relative h-44 w-full bg-slate-950">
                    <img
                      src={car.imageUrl || 'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800&auto=format&fit=crop&q=80'}
                      alt={car.name}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-3 left-3 flex items-center gap-1.5">
                      <span className="px-2.5 py-0.5 rounded text-[11px] font-bold bg-slate-950/80 text-sky-400 border border-slate-700">
                        {car.brandName}
                      </span>
                      {car.carType && (
                        <span className="px-2.5 py-0.5 rounded text-[11px] font-bold bg-purple-500/20 text-purple-300 border border-purple-500/40">
                          {car.carType}
                        </span>
                      )}
                    </div>

                    <div className="absolute top-3 right-3">
                      {car.isCurrentlyBooked ? (
                        <span className="px-2.5 py-0.5 rounded text-[11px] font-bold border bg-amber-500/20 text-amber-300 border-amber-500/30">
                          Rented (On Road)
                        </span>
                      ) : car.available ? (
                        <span className="px-2.5 py-0.5 rounded text-[11px] font-bold border bg-emerald-500/20 text-emerald-300 border-emerald-500/30">
                          Available
                        </span>
                      ) : (
                        <span className="px-2.5 py-0.5 rounded text-[11px] font-bold border bg-rose-500/20 text-rose-300 border-rose-500/30">
                          Disabled
                        </span>
                      )}
                    </div>

                    {car.registrationNumber && (
                      <div className="absolute bottom-3 left-3 px-2 py-0.5 rounded bg-slate-900/90 text-white font-mono text-[10px] border border-slate-700">
                        {car.registrationNumber}
                      </div>
                    )}
                  </div>

                  <div className="p-5 space-y-4 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-baseline justify-between mb-1">
                        <h4 className="text-base font-bold text-white line-clamp-1">{car.name}</h4>
                        <span className="text-sm font-extrabold text-cyan-400">${car.pricePerDay}/day</span>
                      </div>
                      <p className="text-xs text-slate-400 line-clamp-2">{car.description}</p>
                    </div>

                    <div className="grid grid-cols-3 gap-2 py-2 border-y border-slate-800 text-[11px] text-slate-300 text-center">
                      <div className="bg-slate-800/40 p-1.5 rounded">{car.transmission}</div>
                      <div className="bg-slate-800/40 p-1.5 rounded">{car.fuelType}</div>
                      <div className="bg-slate-800/40 p-1.5 rounded">{car.seatingCapacity} Seats</div>
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-2">
                      <button
                        onClick={() => openEditCarModal(car)}
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center gap-1"
                      >
                        <Edit2 className="w-3.5 h-3.5 text-sky-400" /> Edit
                      </button>
                      <button
                        onClick={() => handleDeleteCar(car.id)}
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="glass-panel p-12 text-center rounded-3xl border border-slate-800 space-y-3">
              <Car className="w-10 h-10 text-slate-500 mx-auto" />
              <h4 className="text-base font-bold text-white">No Vehicles in Fleet</h4>
              <p className="text-xs text-slate-400">Click "Add Vehicle" above to list your first rental car.</p>
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Booking Requests */}
      {activeTab === 'bookings' && (
        <div className="space-y-6">
          <h3 className="text-lg font-bold text-white">Customer Booking Requests</h3>

          {bookings.length > 0 ? (
            <div className="space-y-4">
              {bookings.map((booking) => (
                <div
                  key={booking.id}
                  className="glass-panel p-5 rounded-2xl border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-4">
                    <img
                      src={booking.carImageUrl || 'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800&auto=format&fit=crop&q=80'}
                      alt={booking.carName}
                      className="w-20 h-14 rounded-xl object-cover border border-slate-700 flex-shrink-0"
                    />
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="text-base font-bold text-white">{booking.carName}</h4>
                        <span className="text-xs font-mono text-slate-400">Booking #{booking.id}</span>
                      </div>
                      <p className="text-xs text-slate-300">
                        Customer: <strong className="text-white">{booking.userName}</strong> ({booking.userEmail} | {booking.userPhone || 'No Phone'})
                      </p>
                      <p className="text-xs text-cyan-400 font-medium mt-1">
                        Dates: {booking.fromDate} → {booking.toDate} ({booking.days} days) • Total: ${booking.totalPrice}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold ${
                        booking.status === 'APPROVED'
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                          : booking.status === 'PENDING'
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {booking.status}
                    </span>

                    {booking.status === 'PENDING' && (
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleUpdateBookingStatus(booking.id, 'APPROVED')}
                          className="px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white flex items-center gap-1"
                        >
                          <CheckCircle className="w-3.5 h-3.5" /> Accept
                        </button>
                        <button
                          onClick={() => handleUpdateBookingStatus(booking.id, 'REJECTED')}
                          className="px-3 py-1.5 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-500 text-white flex items-center gap-1"
                        >
                          <XCircle className="w-3.5 h-3.5" /> Reject
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="glass-panel p-12 text-center rounded-3xl border border-slate-800 space-y-3">
              <Calendar className="w-10 h-10 text-slate-500 mx-auto" />
              <h4 className="text-base font-bold text-white">No Booking Requests</h4>
              <p className="text-xs text-slate-400">Incoming reservations from customers will appear here for your confirmation.</p>
            </div>
          )}
        </div>
      )}

      {/* Edit Garage Profile Modal */}
      {showGarageModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="glass-panel max-w-lg w-full p-6 sm:p-8 rounded-3xl border border-slate-700 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Building2 className="w-5 h-5 text-purple-400" />
                {garage ? 'Update Garage Profile' : 'Register New Garage'}
              </h3>
              <button onClick={() => setShowGarageModal(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleSaveGarage} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Garage / Shop Name *</label>
                <input
                  type="text"
                  required
                  value={garageForm.name}
                  onChange={(e) => setGarageForm({ ...garageForm, name: e.target.value })}
                  placeholder="e.g. Apex Elite Rentals"
                  className="w-full px-3.5 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-purple-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">City *</label>
                <input
                  type="text"
                  required
                  value={garageForm.city}
                  onChange={(e) => setGarageForm({ ...garageForm, city: e.target.value })}
                  placeholder="e.g. Hyderabad"
                  className="w-full px-3.5 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-purple-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Street Address *</label>
                <input
                  type="text"
                  required
                  value={garageForm.address}
                  onChange={(e) => setGarageForm({ ...garageForm, address: e.target.value })}
                  placeholder="Plot 42, Hitech City Main Rd, Madhapur"
                  className="w-full px-3.5 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-purple-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">State</label>
                  <input
                    type="text"
                    value={garageForm.state}
                    onChange={(e) => setGarageForm({ ...garageForm, state: e.target.value })}
                    placeholder="Telangana"
                    className="w-full px-3.5 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-purple-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Pincode</label>
                  <input
                    type="text"
                    value={garageForm.pincode}
                    onChange={(e) => setGarageForm({ ...garageForm, pincode: e.target.value })}
                    placeholder="500081"
                    className="w-full px-3.5 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-purple-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Contact Phone</label>
                  <input
                    type="text"
                    value={garageForm.phone}
                    onChange={(e) => setGarageForm({ ...garageForm, phone: e.target.value })}
                    placeholder="+91-98765-00000"
                    className="w-full px-3.5 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-purple-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Contact Email</label>
                  <input
                    type="email"
                    value={garageForm.email}
                    onChange={(e) => setGarageForm({ ...garageForm, email: e.target.value })}
                    placeholder="shop@example.com"
                    className="w-full px-3.5 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-purple-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Shop / Garage Banner Image URL</label>
                <input
                  type="url"
                  value={garageForm.imageUrl}
                  onChange={(e) => setGarageForm({ ...garageForm, imageUrl: e.target.value })}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full px-3.5 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-purple-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Description</label>
                <textarea
                  rows={2}
                  value={garageForm.description}
                  onChange={(e) => setGarageForm({ ...garageForm, description: e.target.value })}
                  placeholder="Describe your rental hub and fleet offerings..."
                  className="w-full px-3.5 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-purple-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowGarageModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-purple-600 hover:bg-purple-500 text-white shadow-lg"
                >
                  Save Profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add/Edit Car Modal */}
      {showAddCarModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="glass-panel max-w-xl w-full p-6 sm:p-8 rounded-3xl border border-slate-700 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Car className="w-5 h-5 text-purple-400" />
                {editingCar ? 'Edit Vehicle' : 'Add Vehicle to Fleet'}
              </h3>
              <button onClick={() => setShowAddCarModal(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleSaveCar} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Model Name *</label>
                  <input
                    type="text"
                    required
                    value={carForm.name}
                    onChange={(e) => setCarForm({ ...carForm, name: e.target.value })}
                    placeholder="e.g. Model 3 Long Range"
                    className="w-full px-3.5 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-purple-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Manufacturer Brand *</label>
                  <select
                    value={carForm.brandId}
                    onChange={(e) => setCarForm({ ...carForm, brandId: e.target.value })}
                    className="w-full px-3.5 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-purple-500"
                  >
                    {brands.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Body Type</label>
                  <select
                    value={carForm.carType}
                    onChange={(e) => setCarForm({ ...carForm, carType: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-purple-500"
                  >
                    <option value="SEDAN">Sedan</option>
                    <option value="SUV">SUV</option>
                    <option value="COUPE">Coupe</option>
                    <option value="LUXURY">Luxury</option>
                    <option value="HATCHBACK">Hatchback</option>
                    <option value="CONVERTIBLE">Convertible</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Registration #</label>
                  <input
                    type="text"
                    value={carForm.registrationNumber}
                    onChange={(e) => setCarForm({ ...carForm, registrationNumber: e.target.value })}
                    placeholder="TS-09-AB-1234"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-purple-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Daily Price ($) *</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={carForm.pricePerDay}
                    onChange={(e) => setCarForm({ ...carForm, pricePerDay: e.target.value })}
                    placeholder="95.00"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-purple-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Transmission</label>
                  <select
                    value={carForm.transmission}
                    onChange={(e) => setCarForm({ ...carForm, transmission: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white"
                  >
                    <option value="AUTOMATIC">Automatic</option>
                    <option value="MANUAL">Manual</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Fuel Type</label>
                  <select
                    value={carForm.fuelType}
                    onChange={(e) => setCarForm({ ...carForm, fuelType: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white"
                  >
                    <option value="PETROL">Petrol</option>
                    <option value="DIESEL">Diesel</option>
                    <option value="ELECTRIC">Electric</option>
                    <option value="HYBRID">Hybrid</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Seats</label>
                  <input
                    type="number"
                    min="2"
                    max="12"
                    value={carForm.seatingCapacity}
                    onChange={(e) => setCarForm({ ...carForm, seatingCapacity: parseInt(e.target.value) || 5 })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Car Image URL</label>
                <input
                  type="url"
                  value={carForm.imageUrl}
                  onChange={(e) => setCarForm({ ...carForm, imageUrl: e.target.value })}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full px-3.5 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Description & Features</label>
                <textarea
                  rows={2}
                  value={carForm.description}
                  onChange={(e) => setCarForm({ ...carForm, description: e.target.value })}
                  placeholder="e.g. Leather seats, panoramic roof, tinted windows..."
                  className="w-full px-3.5 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="availableCheck"
                  checked={carForm.available}
                  onChange={(e) => setCarForm({ ...carForm, available: e.target.checked })}
                  className="w-4 h-4 rounded text-purple-600 bg-slate-950 border-slate-700"
                />
                <label htmlFor="availableCheck" className="text-xs text-slate-300 font-medium">
                  Available for booking immediately
                </label>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddCarModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-purple-600 hover:bg-purple-500 text-white shadow-lg"
                >
                  {editingCar ? 'Update Car' : 'Add to Fleet'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
