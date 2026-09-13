import axiosClient from './axiosClient';

export const authApi = {
  login: (credentials) => axiosClient.post('/auth/login', credentials),
  register: (userData) => axiosClient.post('/auth/register', userData),
  getMe: () => axiosClient.get('/auth/me'),
  ping: () => axiosClient.get('/auth/ping'),
};

export const garageApi = {
  getGarages: (params) => axiosClient.get('/garages', { params }),
  getCities: () => axiosClient.get('/garages/cities'),
  getGarageById: (id) => axiosClient.get(`/garages/${id}`),
  getGarageCars: (id) => axiosClient.get(`/garages/${id}/cars`),
};

export const carApi = {
  getCars: (params) => axiosClient.get('/cars', { params }),
  getFeaturedCars: () => axiosClient.get('/cars/featured'),
  getCarById: (id) => axiosClient.get(`/cars/${id}`),
};

export const brandApi = {
  getBrands: () => axiosClient.get('/brands'),
  getBrandById: (id) => axiosClient.get(`/brands/${id}`),
};

export const bookingApi = {
  createBooking: (bookingData) => axiosClient.post('/bookings', bookingData),
  getMyBookings: () => axiosClient.get('/bookings/my'),
  cancelBooking: (id) => axiosClient.put(`/bookings/${id}/cancel`),
  payBooking: (id) => axiosClient.put(`/bookings/${id}/pay`),
};

export const ownerApi = {
  // Dashboard Overview
  getDashboardStats: () => axiosClient.get('/owner/dashboard'),

  // Garage Profile
  getGarage: () => axiosClient.get('/owner/garage'),
  getMyGarage: () => axiosClient.get('/owner/garage'),
  saveGarage: (data) => axiosClient.post('/owner/garage', data),
  updateGarage: (data) => axiosClient.put('/owner/garage', data),

  // Fleet Management
  getCars: (params) => axiosClient.get('/owner/cars', { params }),
  getMyCars: (params) => axiosClient.get('/owner/cars', { params }),
  getCarById: (id) => axiosClient.get(`/owner/cars/${id}`),
  addCar: (carData) => axiosClient.post('/owner/cars', carData),
  updateCar: (id, carData) => axiosClient.put(`/owner/cars/${id}`, carData),
  toggleCarStatus: (id) => axiosClient.patch(`/owner/cars/${id}/toggle-status`),
  toggleCarAvailability: (id) => axiosClient.patch(`/owner/cars/${id}/toggle-status`),
  deleteCar: (id) => axiosClient.delete(`/owner/cars/${id}`),

  // Bookings & Conflict Approval
  getBookings: (params) => axiosClient.get('/owner/bookings', { params: typeof params === 'string' ? { status: params } : params }),
  getMyBookings: (params) => axiosClient.get('/owner/bookings', { params: typeof params === 'string' ? { status: params } : params }),
  getBookingById: (id) => axiosClient.get(`/owner/bookings/${id}`),
  approveBooking: (id) => axiosClient.patch(`/owner/bookings/${id}/approve`),
  rejectBooking: (id, reason) => axiosClient.patch(`/owner/bookings/${id}/reject`),
  completeBooking: (id) => axiosClient.put(`/owner/bookings/${id}/status`, null, { params: { status: 'COMPLETED' } }),
  updateBookingStatus: (id, status) => axiosClient.put(`/owner/bookings/${id}/status`, null, { params: { status } }),

  // Calendar & Availability
  getCalendar: (params) => axiosClient.get('/owner/calendar', { params }),
  getMyCalendarEvents: (month, year) => axiosClient.get('/owner/calendar', { params: { month, year } }),

  // Revenue & Settlement Ledger
  getRevenue: () => axiosClient.get('/owner/revenue'),
  getMyRevenue: () => axiosClient.get('/owner/revenue'),

  // Analytics
  getAnalytics: () => axiosClient.get('/owner/analytics'),
  getMyAnalytics: () => axiosClient.get('/owner/analytics'),

  // Profile
  getProfile: () => axiosClient.get('/owner/profile'),
  getMyProfile: () => axiosClient.get('/owner/profile'),
  updateProfile: (data) => axiosClient.put('/owner/profile', data),
  updateMyProfile: (data) => axiosClient.put('/owner/profile', data),
};

export const adminApi = {
  getDashboardStats: () => axiosClient.get('/admin/dashboard'),
  getAllBookings: (status) => axiosClient.get('/admin/bookings', { params: { status } }),
  updateBookingStatus: (id, status) => axiosClient.put(`/admin/bookings/${id}/status`, null, { params: { status } }),
  
  // Garages
  getGarages: (status) => axiosClient.get('/admin/garages', { params: { status } }),
  updateGarageStatus: (id, status) => axiosClient.put(`/admin/garages/${id}/status`, null, { params: { status } }),

  // Cars
  createCar: (carData) => axiosClient.post('/admin/cars', carData),
  updateCar: (id, carData) => axiosClient.put(`/admin/cars/${id}`, carData),
  deleteCar: (id) => axiosClient.delete(`/admin/cars/${id}`),
  toggleCarStatus: (id) => axiosClient.patch(`/admin/cars/${id}/toggle-status`),

  // Brands
  createBrand: (brandData) => axiosClient.post('/admin/brands', brandData),
  updateBrand: (id, brandData) => axiosClient.put(`/admin/brands/${id}`, brandData),
  deleteBrand: (id) => axiosClient.delete(`/admin/brands/${id}`),

  // Users
  getAllUsers: () => axiosClient.get('/admin/users'),

  // Analytics
  getAnalytics: () => axiosClient.get('/admin/analytics'),
};

export const customerApi = {
  // Dashboard & Overview
  getDashboard: async () => {
    try {
      return await axiosClient.get('/customer/dashboard');
    } catch (err) {
      if (err.message && err.message.includes('No static resource')) {
        const [carsRes, bookingsRes] = await Promise.all([
          axiosClient.get('/cars/featured').catch(() => ({ data: [] })),
          axiosClient.get('/bookings/my').catch(() => ({ data: [] })),
        ]);
        const cars = Array.isArray(carsRes) ? carsRes : (carsRes?.data || []);
        const bookings = Array.isArray(bookingsRes) ? bookingsRes : (bookingsRes?.data || []);
        return {
          data: {
            pendingBookingsCount: bookings.filter((b) => b.status === 'PENDING').length,
            completedRentalsCount: bookings.filter((b) => b.status === 'COMPLETED').length,
            upcomingRentalsCount: bookings.filter((b) => b.status === 'APPROVED').length,
            favoritesCount: 0,
            totalSpent: bookings.reduce((sum, b) => sum + (Number(b.totalPrice) || 0), 0),
            recentBookings: bookings.slice(0, 5),
            recommendedCars: cars.slice(0, 6),
            favoriteCars: [],
          },
        };
      }
      throw err;
    }
  },

  // Cars & Availability
  getAvailableCars: async (params) => {
    try {
      return await axiosClient.get('/customer/cars', { params });
    } catch (err) {
      if (err.message && err.message.includes('No static resource')) {
        return await axiosClient.get('/cars', { params });
      }
      throw err;
    }
  },

  getCarDetails: async (id) => {
    try {
      return await axiosClient.get(`/customer/cars/${id}`);
    } catch (err) {
      if (err.message && err.message.includes('No static resource')) {
        return await axiosClient.get(`/cars/${id}`);
      }
      throw err;
    }
  },

  checkAvailability: async (data) => {
    try {
      return await axiosClient.post('/customer/cars/check-availability', data);
    } catch (err) {
      if (err.message && err.message.includes('No static resource')) {
        const carRes = await axiosClient.get(`/cars/${data.carId}`);
        const car = carRes?.data !== undefined ? carRes.data : carRes;
        const from = new Date(data.fromDate || data.startDate);
        const to = new Date(data.toDate || data.endDate);
        const hasConflict = (car?.bookedDateRanges || []).some((range) => {
          const rs = new Date(range.fromDate || range.startDate);
          const re = new Date(range.toDate || range.endDate);
          return !(to < rs || from > re);
        });

        const diffDays = Math.ceil(Math.abs(to - from) / (1000 * 60 * 60 * 24)) + 1;
        const days = diffDays > 0 ? diffDays : 1;
        const pricePerDay = car?.pricePerDay || 0;
        const totalAmount = days * pricePerDay;

        if (hasConflict) {
          return {
            data: {
              available: false,
              message: 'Selected vehicle has an existing reservation during these dates.',
              days,
              pricePerDay,
              totalAmount: 0,
            },
          };
        }
        return {
          data: {
            available: true,
            message: 'Vehicle is available for your selected dates!',
            days,
            pricePerDay,
            totalAmount,
          },
        };
      }
      throw err;
    }
  },

  // Bookings & Lifecycle
  createBooking: async (bookingData) => {
    try {
      return await axiosClient.post('/customer/bookings', bookingData);
    } catch (err) {
      if (err.message && err.message.includes('No static resource')) {
        return await axiosClient.post('/bookings', bookingData);
      }
      throw err;
    }
  },

  getMyBookings: async (params) => {
    try {
      return await axiosClient.get('/customer/bookings', { params: typeof params === 'string' ? { status: params } : params });
    } catch (err) {
      if (err.message && err.message.includes('No static resource')) {
        return await axiosClient.get('/bookings/my');
      }
      throw err;
    }
  },

  getBookingById: async (id) => {
    try {
      return await axiosClient.get(`/customer/bookings/${id}`);
    } catch (err) {
      if (err.message && err.message.includes('No static resource')) {
        const listRes = await axiosClient.get('/bookings/my');
        const list = Array.isArray(listRes) ? listRes : (listRes?.data || []);
        const found = list.find((b) => String(b.id) === String(id));
        if (found) return { data: found };
      }
      throw err;
    }
  },

  cancelBooking: async (id) => {
    try {
      return await axiosClient.patch(`/customer/bookings/${id}/cancel`);
    } catch (err) {
      if (err.message && err.message.includes('No static resource')) {
        return await axiosClient.put(`/bookings/${id}/cancel`);
      }
      throw err;
    }
  },

  payBooking: async (id) => {
    try {
      return await axiosClient.post(`/customer/bookings/${id}/pay`);
    } catch (err) {
      if (err.message && err.message.includes('No static resource')) {
        return await axiosClient.put(`/bookings/${id}/pay`);
      }
      throw err;
    }
  },

  getUpcomingRentals: async () => {
    try {
      return await axiosClient.get('/customer/upcoming');
    } catch (err) {
      if (err.message && err.message.includes('No static resource')) {
        const listRes = await axiosClient.get('/bookings/my');
        const list = Array.isArray(listRes) ? listRes : (listRes?.data || []);
        const today = new Date().toISOString().split('T')[0];
        return {
          data: list.filter((b) => (b.status === 'APPROVED' || b.status === 'PENDING') && (b.toDate || b.endDate || '') >= today),
        };
      }
      throw err;
    }
  },

  getBookingHistory: async (params) => {
    try {
      return await axiosClient.get('/customer/history', { params: typeof params === 'string' ? { status: params } : params });
    } catch (err) {
      if (err.message && err.message.includes('No static resource')) {
        const listRes = await axiosClient.get('/bookings/my');
        const list = Array.isArray(listRes) ? listRes : (listRes?.data || []);
        return {
          data: list.filter((b) => b.status === 'COMPLETED' || b.status === 'CANCELLED' || b.status === 'REJECTED'),
        };
      }
      throw err;
    }
  },

  // Favorites
  getFavorites: async () => {
    try {
      return await axiosClient.get('/customer/favorites');
    } catch (err) {
      if (err.message && err.message.includes('No static resource')) {
        const stored = localStorage.getItem('driveelite_favorites');
        return { data: stored ? JSON.parse(stored) : [] };
      }
      throw err;
    }
  },

  addFavorite: async (carId) => {
    try {
      return await axiosClient.post(`/customer/favorites/${carId}`);
    } catch (err) {
      if (err.message && err.message.includes('No static resource')) {
        const stored = JSON.parse(localStorage.getItem('driveelite_favorites') || '[]');
        if (!stored.some((f) => String(f.carId || f.id) === String(carId))) {
          stored.push({ carId: Number(carId) });
          localStorage.setItem('driveelite_favorites', JSON.stringify(stored));
        }
        return { data: null };
      }
      throw err;
    }
  },

  removeFavorite: async (carId) => {
    try {
      return await axiosClient.delete(`/customer/favorites/${carId}`);
    } catch (err) {
      if (err.message && err.message.includes('No static resource')) {
        const stored = JSON.parse(localStorage.getItem('driveelite_favorites') || '[]');
        const filtered = stored.filter((f) => String(f.carId || f.id) !== String(carId));
        localStorage.setItem('driveelite_favorites', JSON.stringify(filtered));
        return { data: null };
      }
      throw err;
    }
  },

  // Profile
  getProfile: async () => {
    try {
      return await axiosClient.get('/customer/profile');
    } catch (err) {
      if (err.message && err.message.includes('No static resource')) {
        return await axiosClient.get('/auth/me');
      }
      throw err;
    }
  },

  updateProfile: async (data) => {
    try {
      return await axiosClient.put('/customer/profile', data);
    } catch (err) {
      if (err.message && err.message.includes('No static resource')) {
        return { data };
      }
      throw err;
    }
  },
};

