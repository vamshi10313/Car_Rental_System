import axiosClient from './axiosClient';

export const authApi = {
  login: (credentials) => axiosClient.post('/auth/login', credentials),
  register: (userData) => axiosClient.post('/auth/register', userData),
  logout: () => axiosClient.post('/auth/logout'),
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
  getFeaturedCars: (params) => axiosClient.get('/cars/featured', { params }),
  getCarById: (id) => axiosClient.get(`/cars/${id}`),
  getCarReviews: (id) => axiosClient.get(`/public/reviews/car/${id}`),
};

export const brandApi = {
  getBrands: () => axiosClient.get('/brands'),
  getBrandById: (id) => axiosClient.get(`/brands/${id}`),
};

export const ownerApi = {
  getDashboardStats: () => axiosClient.get('/owner/dashboard'),

  // Garage Profile
  getGarage: () => axiosClient.get('/owner/garage'),
  saveGarage: (data) => axiosClient.post('/owner/garage', data),

  // Fleet Management
  getCars: (params) => axiosClient.get('/owner/cars', { params }),
  getCarById: (id) => axiosClient.get(`/owner/cars/${id}`),
  addCar: (carData) => axiosClient.post('/owner/cars', carData),
  updateCar: (id, carData) => axiosClient.put(`/owner/cars/${id}`, carData),
  toggleCarStatus: (id) => axiosClient.patch(`/owner/cars/${id}/toggle-status`),
  deleteCar: (id) => axiosClient.delete(`/owner/cars/${id}`),

  // Bookings & Conflict Approval
  getBookings: (params) =>
    axiosClient.get('/owner/bookings', { params: typeof params === 'string' ? { status: params } : params }),
  getBookingById: (id) => axiosClient.get(`/owner/bookings/${id}`),
  approveBooking: (id) => axiosClient.patch(`/owner/bookings/${id}/approve`),
  rejectBooking: (id) => axiosClient.patch(`/owner/bookings/${id}/reject`),
  completeBooking: (id) => axiosClient.put(`/owner/bookings/${id}/status`, null, { params: { status: 'COMPLETED' } }),

  // Calendar, Revenue & Analytics
  getCalendar: (params) => axiosClient.get('/owner/calendar', { params }),
  getRevenue: () => axiosClient.get('/owner/revenue'),
  getAnalytics: () => axiosClient.get('/owner/analytics'),

  // Profile
  getProfile: () => axiosClient.get('/users/profile'),
  updateProfile: (data) => axiosClient.put('/users/profile', data),
};

export const adminApi = {
  getDashboardStats: () => axiosClient.get('/admin/dashboard'),
  getAllBookings: (params) =>
    axiosClient.get('/admin/bookings', { params: typeof params === 'string' ? { status: params } : params }),

  // Garages
  getGarages: (params) =>
    axiosClient.get('/admin/garages', { params: typeof params === 'string' ? { status: params } : params }),
  updateGarageStatus: (id, status, reason = '') =>
    axiosClient.put(`/admin/garages/${id}/status`, reason ? { reason } : {}, { params: { status } }),

  // Cars (Oversight & Moderation only)
  getAdminCars: (params) => axiosClient.get('/admin/cars', { params }),
  deleteCar: (id, reason = '') => axiosClient.delete(`/admin/cars/${id}`, { params: reason ? { reason } : {} }),
  toggleCarStatus: (id, remove = true, reason = '') =>
    axiosClient.patch(`/admin/cars/${id}/toggle-status`, reason ? { reason } : {}, { params: { remove } }),

  // Brands
  getAdminBrands: (params) => axiosClient.get('/admin/brands', { params }),
  createBrand: (brandData) => axiosClient.post('/admin/brands', brandData),
  updateBrand: (id, brandData) => axiosClient.put(`/admin/brands/${id}`, brandData),
  deleteBrand: (id) => axiosClient.delete(`/admin/brands/${id}`),

  // Cities
  getCities: (params) => axiosClient.get('/admin/cities', { params }),
  createCity: (cityData) => axiosClient.post('/admin/cities', cityData),
  updateCity: (id, cityData) => axiosClient.put(`/admin/cities/${id}`, cityData),
  toggleCity: (id) => axiosClient.patch(`/admin/cities/${id}/toggle`),
  deleteCity: (id) => axiosClient.delete(`/admin/cities/${id}`),

  // Users (Block / Unblock)
  getAllUsers: (params) => axiosClient.get('/admin/users', { params }),
  blockUser: (id, reason) => axiosClient.patch(`/admin/users/${id}/block`, { reason }),
  unblockUser: (id) => axiosClient.patch(`/admin/users/${id}/unblock`),

  // Payments & Refunds
  getPayments: (params) => axiosClient.get('/admin/payments', { params }),
  getPaymentStats: () => axiosClient.get('/admin/payments/stats'),
  refundPayment: (bookingId, reason) => axiosClient.post(`/admin/payments/refund/${bookingId}`, { reason }),

  // Complaints & Reviews Moderation
  getComplaints: (params) => axiosClient.get('/admin/complaints', { params }),
  resolveComplaint: (id, status, adminResponse) =>
    axiosClient.put(`/admin/complaints/${id}/resolve`, { status, adminResponse }),
  getReviews: (params) => axiosClient.get('/admin/reviews', { params }),
  toggleReviewVisibility: (id) => axiosClient.patch(`/admin/reviews/${id}/toggle-visibility`),
  deleteReview: (id) => axiosClient.delete(`/admin/reviews/${id}`),

  getAnalytics: () => axiosClient.get('/admin/analytics'),
};

export const customerApi = {
  getDashboard: () => axiosClient.get('/customer/dashboard'),

  // Cars & Availability
  getAvailableCars: (params) => carApi.getCars(params),
  getCarDetails: (id) => carApi.getCarById(id),
  checkAvailability: (data) => axiosClient.post('/customer/cars/check-availability', data),

  // Bookings & Lifecycle
  createBooking: (bookingData) => axiosClient.post('/customer/bookings', bookingData),
  getMyBookings: (params) =>
    axiosClient.get('/customer/bookings', { params: typeof params === 'string' ? { status: params } : params }),
  getBookingById: (id) => axiosClient.get(`/customer/bookings/${id}`),
  cancelBooking: (id) => axiosClient.patch(`/customer/bookings/${id}/cancel`),
  payBooking: (id) => axiosClient.post(`/customer/bookings/${id}/pay`),
  getUpcomingRentals: () => axiosClient.get('/customer/upcoming'),
  getBookingHistory: (params) =>
    axiosClient.get('/customer/history', { params: typeof params === 'string' ? { status: params } : params }),

  // Favorites
  getFavorites: () => axiosClient.get('/customer/favorites'),
  addFavorite: (carId) => axiosClient.post(`/customer/favorites/${carId}`),
  removeFavorite: (carId) => axiosClient.delete(`/customer/favorites/${carId}`),

  // Reviews & Complaints
  submitReview: (data) => axiosClient.post('/customer/reviews', data),
  getMyReviews: () => axiosClient.get('/customer/reviews/my'),
  submitComplaint: (data) => axiosClient.post('/customer/complaints', data),
  getMyComplaints: () => axiosClient.get('/customer/complaints'),

  // Profile
  getProfile: () => axiosClient.get('/users/profile'),
  updateProfile: (data) => axiosClient.put('/users/profile', data),
};
