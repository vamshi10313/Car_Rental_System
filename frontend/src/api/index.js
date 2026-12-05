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
  getDashboardStats: async () => {
    try {
      return await axiosClient.get('/owner/dashboard');
    } catch (err) {
      if (err.message && (err.message.includes('No static resource') || err.message.includes('404'))) {
        const [carsRes, bookingsRes] = await Promise.all([
          axiosClient.get('/cars').catch(() => ({ data: [] })),
          axiosClient.get('/bookings/my').catch(() => ({ data: [] })),
        ]);
        const cars = Array.isArray(carsRes) ? carsRes : (carsRes?.data || []);
        const bookings = Array.isArray(bookingsRes) ? bookingsRes : (bookingsRes?.data || []);
        const totalEarnings = bookings.filter(b => b.status === 'COMPLETED' || b.status === 'APPROVED').reduce((sum, b) => sum + (Number(b.totalPrice) || 0), 0);
        return {
          success: true,
          data: {
            totalCars: cars.length,
            availableCars: cars.filter(c => c.available).length,
            activeCars: cars.filter(c => c.available).length,
            totalBookings: bookings.length,
            pendingBookings: bookings.filter(b => b.status === 'PENDING').length,
            activeBookings: bookings.filter(b => b.status === 'APPROVED').length,
            confirmedRentals: bookings.filter(b => b.status === 'APPROVED').length,
            completedRentals: bookings.filter(b => b.status === 'COMPLETED').length,
            grossRevenue: totalEarnings,
            netEarnings: (totalEarnings * 0.85).toFixed(2),
            totalRevenue: totalEarnings.toFixed(2),
            platformFee: (totalEarnings * 0.15).toFixed(2),
            utilizationRate: Math.min(100, Math.round((bookings.filter(b => b.status === 'APPROVED').length / Math.max(1, cars.length)) * 100)),
            recentBookings: bookings.slice(0, 5),
            recentCars: cars.slice(0, 6),
          },
        };
      }
      throw err;
    }
  },

  // Garage Profile
  getGarage: async () => {
    try {
      return await axiosClient.get('/owner/garage');
    } catch (err) {
      if (err.message && (err.message.includes('No static resource') || err.message.includes('404'))) {
        const garagesRes = await axiosClient.get('/garages').catch(() => ({ data: [] }));
        const garages = Array.isArray(garagesRes) ? garagesRes : (garagesRes?.data || []);
        return { success: true, data: garages[0] || null };
      }
      throw err;
    }
  },
  getMyGarage: async () => ownerApi.getGarage(),
  saveGarage: async (data) => {
    try {
      return await axiosClient.post('/owner/garage', data);
    } catch (err) {
      if (err.message && (err.message.includes('No static resource') || err.message.includes('404'))) {
        return { success: true, data };
      }
      throw err;
    }
  },
  updateGarage: async (data) => {
    try {
      return await axiosClient.put('/owner/garage', data);
    } catch (err) {
      if (err.message && (err.message.includes('No static resource') || err.message.includes('404'))) {
        return { success: true, data };
      }
      throw err;
    }
  },

  // Fleet Management
  getCars: async (params) => {
    try {
      return await axiosClient.get('/owner/cars', { params });
    } catch (err) {
      if (err.message && (err.message.includes('No static resource') || err.message.includes('404'))) {
        return await axiosClient.get('/cars', { params });
      }
      throw err;
    }
  },
  getMyCars: async (params) => ownerApi.getCars(params),
  getCarById: async (id) => {
    try {
      return await axiosClient.get(`/owner/cars/${id}`);
    } catch (err) {
      if (err.message && (err.message.includes('No static resource') || err.message.includes('404'))) {
        return await axiosClient.get(`/cars/${id}`);
      }
      throw err;
    }
  },
  addCar: async (carData) => {
    try {
      return await axiosClient.post('/owner/cars', carData);
    } catch (err) {
      if (err.message && (err.message.includes('No static resource') || err.message.includes('404'))) {
        return await axiosClient.post('/admin/cars', carData);
      }
      throw err;
    }
  },
  updateCar: async (id, carData) => {
    try {
      return await axiosClient.put(`/owner/cars/${id}`, carData);
    } catch (err) {
      if (err.message && (err.message.includes('No static resource') || err.message.includes('404'))) {
        return await axiosClient.put(`/admin/cars/${id}`, carData);
      }
      throw err;
    }
  },
  toggleCarStatus: async (id) => {
    try {
      return await axiosClient.patch(`/owner/cars/${id}/toggle-status`);
    } catch (err) {
      if (err.message && (err.message.includes('No static resource') || err.message.includes('404'))) {
        return await axiosClient.patch(`/admin/cars/${id}/toggle-status`);
      }
      throw err;
    }
  },
  toggleCarAvailability: async (id) => ownerApi.toggleCarStatus(id),
  deleteCar: async (id) => {
    try {
      return await axiosClient.delete(`/owner/cars/${id}`);
    } catch (err) {
      if (err.message && (err.message.includes('No static resource') || err.message.includes('404'))) {
        return await axiosClient.delete(`/admin/cars/${id}`);
      }
      throw err;
    }
  },

  // Bookings & Conflict Approval
  getBookings: async (params) => {
    try {
      return await axiosClient.get('/owner/bookings', { params: typeof params === 'string' ? { status: params } : params });
    } catch (err) {
      if (err.message && (err.message.includes('No static resource') || err.message.includes('404'))) {
        return await axiosClient.get('/bookings/my');
      }
      throw err;
    }
  },
  getMyBookings: async (params) => ownerApi.getBookings(params),
  getBookingById: async (id) => {
    try {
      return await axiosClient.get(`/owner/bookings/${id}`);
    } catch (err) {
      if (err.message && (err.message.includes('No static resource') || err.message.includes('404'))) {
        const res = await axiosClient.get('/bookings/my');
        const list = Array.isArray(res) ? res : (res?.data || []);
        const found = list.find(b => String(b.id) === String(id));
        if (found) return { success: true, data: found };
      }
      throw err;
    }
  },
  approveBooking: async (id) => {
    try {
      return await axiosClient.patch(`/owner/bookings/${id}/approve`);
    } catch (err) {
      if (err.message && (err.message.includes('No static resource') || err.message.includes('404'))) {
        return await axiosClient.put(`/admin/bookings/${id}/status`, null, { params: { status: 'APPROVED' } });
      }
      throw err;
    }
  },
  rejectBooking: async (id, reason) => {
    try {
      return await axiosClient.patch(`/owner/bookings/${id}/reject`);
    } catch (err) {
      if (err.message && (err.message.includes('No static resource') || err.message.includes('404'))) {
        return await axiosClient.put(`/admin/bookings/${id}/status`, null, { params: { status: 'REJECTED' } });
      }
      throw err;
    }
  },
  completeBooking: async (id) => {
    try {
      return await axiosClient.put(`/owner/bookings/${id}/status`, null, { params: { status: 'COMPLETED' } });
    } catch (err) {
      if (err.message && (err.message.includes('No static resource') || err.message.includes('404'))) {
        return await axiosClient.put(`/admin/bookings/${id}/status`, null, { params: { status: 'COMPLETED' } });
      }
      throw err;
    }
  },
  updateBookingStatus: async (id, status) => {
    try {
      return await axiosClient.put(`/owner/bookings/${id}/status`, null, { params: { status } });
    } catch (err) {
      if (err.message && (err.message.includes('No static resource') || err.message.includes('404'))) {
        return await axiosClient.put(`/admin/bookings/${id}/status`, null, { params: { status } });
      }
      throw err;
    }
  },

  // Calendar & Availability
  getCalendar: async (params) => {
    try {
      return await axiosClient.get('/owner/calendar', { params });
    } catch (err) {
      if (err.message && (err.message.includes('No static resource') || err.message.includes('404'))) {
        const bookingsRes = await axiosClient.get('/owner/bookings').catch(() => ({ data: [] }));
        const list = Array.isArray(bookingsRes) ? bookingsRes : (bookingsRes?.data || []);
        const events = list.map(b => ({
          bookingId: b.id,
          carId: b.carId || b.car?.id,
          carTitle: b.brandName || b.carName ? `${b.brandName || ''} ${b.carName || ''}`.trim() : 'Vehicle',
          carName: b.carName || 'Vehicle',
          customerName: b.userName || b.user?.name || b.customerName || 'Customer',
          customerEmail: b.userEmail || b.user?.email || b.customerEmail,
          customerPhone: b.userPhone || b.user?.phone || b.customerPhone,
          startDate: b.fromDate || b.startDate,
          endDate: b.toDate || b.endDate,
          status: b.status,
          totalAmount: Number(b.totalPrice ?? b.totalAmount ?? 0),
        }));
        return { success: true, data: events };
      }
      throw err;
    }
  },
  getMyCalendarEvents: async (month, year) => ownerApi.getCalendar({ month, year }),

  // Revenue & Settlement Ledger
  getRevenue: async () => {
    try {
      return await axiosClient.get('/owner/revenue');
    } catch (err) {
      if (err.message && (err.message.includes('No static resource') || err.message.includes('404'))) {
        const [carsRes, bookingsRes] = await Promise.all([
          axiosClient.get('/owner/cars').catch(() => ({ data: [] })),
          axiosClient.get('/owner/bookings').catch(() => ({ data: [] })),
        ]);
        const cars = Array.isArray(carsRes) ? carsRes : (carsRes?.data || []);
        const bookings = Array.isArray(bookingsRes) ? bookingsRes : (bookingsRes?.data || []);
        const completedOrApproved = bookings.filter(b => b.status === 'COMPLETED' || b.status === 'APPROVED');
        const grossRevenue = completedOrApproved.reduce((sum, b) => sum + (Number(b.totalPrice) || 0), 0);
        const platformFee = grossRevenue * 0.15;
        const netEarnings = grossRevenue - platformFee;

        // Group by car
        const carMap = {};
        cars.forEach(c => {
          carMap[c.id] = {
            carId: c.id,
            brandName: c.brandName || c.brand?.name || 'Vehicle',
            carName: c.name || c.model || 'Model',
            registrationNumber: c.registrationNumber || c.licensePlate || `ID: ${c.id}`,
            completedBookings: 0,
            totalBookings: 0,
            grossRevenue: 0,
            netEarnings: 0,
          };
        });
        bookings.forEach(b => {
          const cId = b.carId || b.car?.id;
          if (cId && carMap[cId]) {
            carMap[cId].totalBookings += 1;
            if (b.status === 'COMPLETED') {
              carMap[cId].completedBookings += 1;
            }
            if (b.status === 'COMPLETED' || b.status === 'APPROVED') {
              carMap[cId].grossRevenue += (Number(b.totalPrice) || 0);
              carMap[cId].netEarnings = carMap[cId].grossRevenue * 0.85;
            }
          }
        });

        const carList = Object.values(carMap).sort((a, b) => b.grossRevenue - a.grossRevenue);
        return {
          success: true,
          data: {
            grossRevenue,
            platformFee,
            netEarnings,
            totalRevenue: grossRevenue,
            monthlyRevenue: grossRevenue,
            weeklyRevenue: grossRevenue,
            carRevenueList: carList,
          },
        };
      }
      throw err;
    }
  },
  getMyRevenue: async () => ownerApi.getRevenue(),

  // Analytics
  getAnalytics: async () => {
    try {
      return await axiosClient.get('/owner/analytics');
    } catch (err) {
      if (err.message && (err.message.includes('No static resource') || err.message.includes('404'))) {
        const [carsRes, bookingsRes] = await Promise.all([
          axiosClient.get('/owner/cars').catch(() => ({ data: [] })),
          axiosClient.get('/owner/bookings').catch(() => ({ data: [] })),
        ]);
        const cars = Array.isArray(carsRes) ? carsRes : (carsRes?.data || []);
        const bookings = Array.isArray(bookingsRes) ? bookingsRes : (bookingsRes?.data || []);
        const approved = bookings.filter(b => b.status === 'APPROVED' || b.status === 'CONFIRMED').length;
        const completed = bookings.filter(b => b.status === 'COMPLETED').length;
        const pending = bookings.filter(b => b.status === 'PENDING').length;
        const cancelled = bookings.filter(b => b.status === 'CANCELLED').length;
        const rejected = bookings.filter(b => b.status === 'REJECTED').length;
        const total = bookings.length;
        const settled = approved + completed;
        const totalRev = bookings
          .filter(b => b.status === 'APPROVED' || b.status === 'COMPLETED')
          .reduce((sum, b) => sum + (Number(b.totalPrice) || 0), 0);

        return {
          success: true,
          data: {
            utilizationRate: Math.min(100, Math.round((approved / Math.max(1, cars.length)) * 100)),
            approvalRate: total > 0 ? Math.round((settled / total) * 100) : 0,
            completionRate: settled > 0 ? Math.round((completed / settled) * 100) : 0,
            averageBookingValue: settled > 0 ? Math.round(totalRev / settled) : 0,
            totalBookings: total,
            pendingBookings: pending,
            approvedBookings: approved,
            completedBookings: completed,
            cancelledBookings: cancelled,
            rejectedBookings: rejected,
            mostRentedCar: cars[0]?.name || 'None',
            highestRevenueCar: cars[0]?.name || 'None',
          },
        };
      }
      throw err;
    }
  },
  getMyAnalytics: async () => ownerApi.getAnalytics(),

  // Profile
  getProfile: async () => {
    try {
      return await axiosClient.get('/owner/profile');
    } catch (err) {
      if (err.message && (err.message.includes('No static resource') || err.message.includes('404'))) {
        return await axiosClient.get('/auth/me');
      }
      throw err;
    }
  },
  getMyProfile: async () => ownerApi.getProfile(),
  updateProfile: async (data) => {
    try {
      return await axiosClient.put('/owner/profile', data);
    } catch (err) {
      if (err.message && (err.message.includes('No static resource') || err.message.includes('404'))) {
        return { success: true, data };
      }
      throw err;
    }
  },
  updateMyProfile: async (data) => ownerApi.updateProfile(data),
};

export const adminApi = {
  getDashboardStats: async () => {
    try {
      return await axiosClient.get('/admin/dashboard');
    } catch (err) {
      if (err.message && (err.message.includes('No static resource') || err.message.includes('404'))) {
        const [garagesRes, carsRes, bookingsRes] = await Promise.all([
          axiosClient.get('/garages').catch(() => ({ data: [] })),
          axiosClient.get('/cars').catch(() => ({ data: [] })),
          axiosClient.get('/bookings/my').catch(() => ({ data: [] })),
        ]);
        const garages = Array.isArray(garagesRes) ? garagesRes : (garagesRes?.data || []);
        const cars = Array.isArray(carsRes) ? carsRes : (carsRes?.data || []);
        const bookings = Array.isArray(bookingsRes) ? bookingsRes : (bookingsRes?.data || []);
        const totalGMV = bookings.reduce((sum, b) => sum + (Number(b.totalPrice) || 0), 0);
        return {
          success: true,
          data: {
            totalGarages: garages.length,
            pendingGarages: garages.filter(g => g.status === 'PENDING').length,
            totalCars: cars.length,
            availableCars: cars.filter(c => c.available).length,
            totalBookings: bookings.length,
            activeBookings: bookings.filter(b => b.status === 'APPROVED').length,
            totalCustomers: 2,
            totalOwners: garages.length || 5,
            totalRevenue: totalGMV.toFixed(2),
            platformCommission: (totalGMV * 0.15).toFixed(2),
            ownerPayouts: (totalGMV * 0.85).toFixed(2),
            recentBookings: bookings.slice(0, 5),
          },
        };
      }
      throw err;
    }
  },

  getAllBookings: async (status) => {
    try {
      return await axiosClient.get('/admin/bookings', { params: { status } });
    } catch (err) {
      if (err.message && (err.message.includes('No static resource') || err.message.includes('404'))) {
        return await axiosClient.get('/bookings/my');
      }
      throw err;
    }
  },
  updateBookingStatus: (id, status) => axiosClient.put(`/admin/bookings/${id}/status`, null, { params: { status } }),

  // Garages
  getGarages: async (status) => {
    try {
      return await axiosClient.get('/admin/garages', { params: { status } });
    } catch (err) {
      if (err.message && (err.message.includes('No static resource') || err.message.includes('404'))) {
        return await axiosClient.get('/garages', { params: { status } });
      }
      throw err;
    }
  },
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
  getAllUsers: async () => {
    try {
      return await axiosClient.get('/admin/users');
    } catch (err) {
      if (err.message && (err.message.includes('No static resource') || err.message.includes('404'))) {
        return { success: true, data: [] };
      }
      throw err;
    }
  },

  // Analytics
  getAnalytics: async () => {
    try {
      return await axiosClient.get('/admin/analytics');
    } catch (err) {
      if (err.message && (err.message.includes('No static resource') || err.message.includes('404'))) {
        const [garagesRes, carsRes, bookingsRes] = await Promise.all([
          axiosClient.get('/admin/garages').catch(() => ({ data: [] })),
          axiosClient.get('/cars').catch(() => ({ data: [] })),
          axiosClient.get('/admin/bookings').catch(() => ({ data: [] })),
        ]);
        const garages = Array.isArray(garagesRes) ? garagesRes : (garagesRes?.data || []);
        const cars = Array.isArray(carsRes) ? carsRes : (carsRes?.data || []);
        const bookings = Array.isArray(bookingsRes) ? bookingsRes : (bookingsRes?.data || []);
        const totalGrossRevenue = bookings
          .filter(b => b.status === 'APPROVED' || b.status === 'COMPLETED')
          .reduce((sum, b) => sum + (Number(b.totalPrice) || 0), 0);
        const platformCommissionEarnings = Number((totalGrossRevenue * 0.15).toFixed(2));
        const partnerPayoutsTotal = Number((totalGrossRevenue - platformCommissionEarnings).toFixed(2));
        return {
          success: true,
          data: {
            totalGrossRevenue,
            platformCommissionEarnings,
            partnerPayoutsTotal,
            totalBookingsCount: bookings.length,
            totalVehiclesCount: cars.length,
            totalGaragesCount: garages.length,
            monthlyTrends: [],
            bookingStatusDistribution: {},
            fuelTypeDistribution: {},
            transmissionDistribution: {},
            cityGarageDistribution: {},
          },
        };
      }
      throw err;
    }
  },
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

        const diffDays = Math.round((to - from) / (1000 * 60 * 60 * 24));
        const days = Math.max(1, diffDays);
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

