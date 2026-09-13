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
  getDashboard: () => axiosClient.get('/customer/dashboard'),

  // Cars & Availability
  getAvailableCars: (params) => axiosClient.get('/customer/cars', { params }),
  getCarDetails: (id) => axiosClient.get(`/customer/cars/${id}`),
  checkAvailability: (data) => axiosClient.post('/customer/cars/check-availability', data),

  // Bookings & Lifecycle
  createBooking: (bookingData) => axiosClient.post('/customer/bookings', bookingData),
  getMyBookings: (params) => axiosClient.get('/customer/bookings', { params: typeof params === 'string' ? { status: params } : params }),
  getBookingById: (id) => axiosClient.get(`/customer/bookings/${id}`),
  cancelBooking: (id) => axiosClient.patch(`/customer/bookings/${id}/cancel`),
  payBooking: (id) => axiosClient.post(`/customer/bookings/${id}/pay`),
  getUpcomingRentals: () => axiosClient.get('/customer/upcoming'),
  getBookingHistory: (params) => axiosClient.get('/customer/history', { params: typeof params === 'string' ? { status: params } : params }),

  // Favorites
  getFavorites: () => axiosClient.get('/customer/favorites'),
  addFavorite: (carId) => axiosClient.post(`/customer/favorites/${carId}`),
  removeFavorite: (carId) => axiosClient.delete(`/customer/favorites/${carId}`),

  // Profile
  getProfile: () => axiosClient.get('/customer/profile'),
  updateProfile: (data) => axiosClient.put('/customer/profile', data),
};
