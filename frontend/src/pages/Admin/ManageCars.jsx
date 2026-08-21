import React, { useState, useEffect } from 'react';
import { carApi, brandApi, adminApi, garageApi } from '../../api';
import {
  Car,
  Plus,
  Edit2,
  Trash2,
  Search,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Sparkles,
  ToggleLeft,
  ToggleRight,
  Building2,
  X,
} from 'lucide-react';

export const ManageCars = () => {
  const [cars, setCars] = useState([]);
  const [brands, setBrands] = useState([]);
  const [garages, setGarages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCar, setEditingCar] = useState(null);
  const [formError, setFormError] = useState('');
  const [formLoading, setFormLoading] = useState(false);

  // Form State
  const initialForm = {
    name: '',
    brandId: '',
    garageId: '',
    registrationNumber: '',
    carType: 'SEDAN',
    modelYear: 2024,
    color: 'Black',
    transmission: 'AUTOMATIC',
    fuelType: 'PETROL',
    seatingCapacity: 5,
    pricePerDay: '',
    description: '',
    imageUrl: '',
    available: true,
  };

  const [formData, setFormData] = useState(initialForm);

  const fetchData = async () => {
    try {
      const [carsRes, brandsRes, garagesRes] = await Promise.all([
        carApi.getCars({ availableOnly: false }),
        brandApi.getBrands(),
        garageApi.getGarages(),
      ]);

      if (carsRes.success) setCars(carsRes.data);
      if (brandsRes.success) setBrands(brandsRes.data);
      if (garagesRes.success) setGarages(garagesRes.data);
    } catch (err) {
      console.error('Failed to load fleet data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleOpenAdd = () => {
    setEditingCar(null);
    setFormData({
      ...initialForm,
      brandId: brands[0]?.id || '',
      garageId: garages[0]?.id || '',
    });
    setFormError('');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (car) => {
    setEditingCar(car);
    setFormData({
      name: car.name,
      brandId: car.brandId,
      garageId: car.garageId || '',
      registrationNumber: car.registrationNumber || '',
      carType: car.carType || 'SEDAN',
      modelYear: car.modelYear || 2024,
      color: car.color || '',
      transmission: car.transmission,
      fuelType: car.fuelType,
      seatingCapacity: car.seatingCapacity || 5,
      pricePerDay: car.pricePerDay,
      description: car.description || '',
      imageUrl: car.imageUrl || '',
      available: car.available,
    });
    setFormError('');
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to remove this vehicle from the fleet?')) return;

    try {
      await adminApi.deleteCar(id);
      setCars(cars.filter((c) => c.id !== id));
    } catch (err) {
      alert(err.message || 'Failed to delete vehicle');
    }
  };

  const handleToggleStatus = async (id) => {
    try {
      const res = await adminApi.toggleCarStatus(id);
      if (res.success) {
        setCars(cars.map((c) => (c.id === id ? res.data : c)));
      }
    } catch (err) {
      alert(err.message || 'Failed to toggle status');
    }
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setFormLoading(true);
    setFormError('');

    try {
      const payload = {
        ...formData,
        brandId: Number(formData.brandId),
        garageId: Number(formData.garageId),
        modelYear: Number(formData.modelYear),
        seatingCapacity: Number(formData.seatingCapacity),
        pricePerDay: Number(formData.pricePerDay),
      };

      if (editingCar) {
        const res = await adminApi.updateCar(editingCar.id, payload);
        if (res.success) {
          setCars(cars.map((c) => (c.id === editingCar.id ? res.data : c)));
          setIsModalOpen(false);
        }
      } else {
        const res = await adminApi.createCar(payload);
        if (res.success) {
          setCars([res.data, ...cars]);
          setIsModalOpen(false);
        }
      }
    } catch (err) {
      setFormError(err.message || 'Failed to save vehicle');
    } finally {
      setFormLoading(false);
    }
  };

  const filteredCars = cars.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.brandName?.toLowerCase().includes(search.toLowerCase()) ||
      c.garageName?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-sky-400 text-xs font-semibold tracking-wider uppercase mb-1">
            <Car className="w-4 h-4" />
            Fleet Management
          </div>
          <h1 className="text-3xl font-extrabold text-white">Vehicle Inventory</h1>
          <p className="text-sm text-slate-400 mt-1">Every car is linked to an authorized garage shop in the network.</p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="px-5 py-2.5 bg-sky-500 hover:bg-sky-400 text-white font-bold text-xs rounded-xl shadow-lg shadow-sky-500/20 transition-all flex items-center gap-2 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Add New Vehicle
        </button>
      </div>

      {/* Filter and Search */}
      <div className="p-4 rounded-2xl glass-panel border border-slate-800 flex items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by model, brand, or garage..."
            className="w-full pl-10 pr-4 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-500"
          />
        </div>

        <span className="text-xs text-slate-400 font-medium">
          Total: <strong className="text-white">{filteredCars.length}</strong> vehicles
        </span>
      </div>

      {/* Inventory Table */}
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
                  <th className="py-3.5 px-4">Assigned Garage</th>
                  <th className="py-3.5 px-4">Specs</th>
                  <th className="py-3.5 px-4">Daily Rate</th>
                  <th className="py-3.5 px-4">Availability</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filteredCars.map((car) => (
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
                            {car.brandName} • {car.modelYear || 2024}
                          </p>
                          {car.registrationNumber && (
                            <span className="text-[10px] text-slate-500 font-mono">{car.registrationNumber}</span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-bold text-cyan-300">{car.garageName || 'Not Assigned'}</p>
                      <p className="text-[10px] text-slate-400">📍 {car.garageCity || 'Unknown City'}</p>
                    </td>
                    <td className="py-3.5 px-4 space-y-0.5">
                      <p className="capitalize font-medium text-white">{car.fuelType?.toLowerCase()} • {car.transmission?.toLowerCase()}</p>
                      <p className="text-[11px] text-slate-400">{car.seatingCapacity || 5} Seats • {car.carType || 'SEDAN'}</p>
                    </td>
                    <td className="py-3.5 px-4 font-mono font-extrabold text-white text-sm">
                      ${car.pricePerDay} <span className="text-[10px] text-slate-400 font-normal">/ day</span>
                    </td>
                    <td className="py-3.5 px-4">
                      <button
                        onClick={() => handleToggleStatus(car.id)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-colors ${
                          car.available
                            ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/25'
                            : 'bg-rose-500/15 text-rose-400 border-rose-500/30 hover:bg-rose-500/25'
                        }`}
                      >
                        {car.available ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                        {car.available ? 'Available' : 'Reserved'}
                      </button>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          onClick={() => handleOpenEdit(car)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                          title="Edit Vehicle"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(car.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                          title="Delete Vehicle"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add / Edit Car Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="relative w-full max-w-xl max-h-[90vh] overflow-y-auto bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-lg font-bold text-white">
                {editingCar ? 'Edit Vehicle Details' : 'Add New Fleet Vehicle'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleFormSubmit} className="space-y-4 text-xs">
              {/* Garage Selection (Mandatory) */}
              <div>
                <label className="block font-semibold text-slate-300 mb-1">
                  Assigned Garage / Rental Shop *
                </label>
                <select
                  required
                  value={formData.garageId}
                  onChange={(e) => setFormData({ ...formData, garageId: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-sky-500"
                >
                  <option value="" disabled>Select Garage Hub</option>
                  {garages.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.name} ({g.city} • Owner: {g.ownerName})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Model / Vehicle Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Model 3 Performance"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-sky-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Manufacturer Brand *</label>
                  <select
                    required
                    value={formData.brandId}
                    onChange={(e) => setFormData({ ...formData, brandId: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-sky-500"
                  >
                    <option value="" disabled>Select Brand</option>
                    {brands.map((b) => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Car Body Type</label>
                  <select
                    value={formData.carType}
                    onChange={(e) => setFormData({ ...formData, carType: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-sky-500"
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
                  <label className="block font-semibold text-slate-300 mb-1">Registration #</label>
                  <input
                    type="text"
                    placeholder="TS-09-AB-1234"
                    value={formData.registrationNumber}
                    onChange={(e) => setFormData({ ...formData, registrationNumber: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-sky-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Price Per Day ($) *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="1"
                    required
                    placeholder="120.00"
                    value={formData.pricePerDay}
                    onChange={(e) => setFormData({ ...formData, pricePerDay: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-sky-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Transmission</label>
                  <select
                    value={formData.transmission}
                    onChange={(e) => setFormData({ ...formData, transmission: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white"
                  >
                    <option value="AUTOMATIC">Automatic</option>
                    <option value="MANUAL">Manual</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Fuel Type</label>
                  <select
                    value={formData.fuelType}
                    onChange={(e) => setFormData({ ...formData, fuelType: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white"
                  >
                    <option value="PETROL">Petrol</option>
                    <option value="DIESEL">Diesel</option>
                    <option value="ELECTRIC">Electric</option>
                    <option value="HYBRID">Hybrid</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Seats</label>
                  <input
                    type="number"
                    min="2"
                    max="10"
                    value={formData.seatingCapacity}
                    onChange={(e) => setFormData({ ...formData, seatingCapacity: parseInt(e.target.value) || 5 })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Image URL</label>
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/..."
                  value={formData.imageUrl}
                  onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-sky-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Description</label>
                <textarea
                  rows={2}
                  placeholder="Vehicle specifications, package options, horsepower..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-sky-500 resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-slate-400 hover:text-white bg-slate-800 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={formLoading}
                  className="px-5 py-2 bg-sky-500 hover:bg-sky-400 text-white font-bold rounded-xl shadow-md transition-colors"
                >
                  {formLoading ? 'Saving...' : editingCar ? 'Save Changes' : 'Create Vehicle'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
