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
  getGarage: () => axiosClient.get('/owner/garage'),
  saveGarage: (data) => axiosClient.post('/owner/garage', data),
  getCars: () => axiosClient.get('/owner/cars'),
  addCar: (carData) => axiosClient.post('/owner/cars', carData),
  updateCar: (id, carData) => axiosClient.put(`/owner/cars/${id}`, carData),
  deleteCar: (id) => axiosClient.delete(`/owner/cars/${id}`),
  getBookings: (status) => axiosClient.get('/owner/bookings', { params: { status } }),
  updateBookingStatus: (id, status) => axiosClient.put(`/owner/bookings/${id}/status`, null, { params: { status } }),
  getDashboardStats: () => axiosClient.get('/owner/dashboard'),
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
};
