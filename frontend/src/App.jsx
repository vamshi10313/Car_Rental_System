import React, { useEffect, lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { ProtectedRoute } from './components/ProtectedRoute';
import { ServerStatusBanner } from './components/ServerStatusBanner';
import { authApi } from './api';

const lazyNamed = (importer, exportName) =>
  lazy(() => importer().then((module) => ({ default: module[exportName] })));

// Public & Customer Pages
const Home = lazyNamed(() => import('./pages/Home'), 'Home');
const AvailableCars = lazyNamed(() => import('./pages/Customer/AvailableCars'), 'AvailableCars');
const CustomerCarDetails = lazyNamed(() => import('./pages/Customer/CustomerCarDetails'), 'CustomerCarDetails');
const GaragesList = lazyNamed(() => import('./pages/GaragesList'), 'GaragesList');
const GarageDetails = lazyNamed(() => import('./pages/GarageDetails'), 'GarageDetails');
const Login = lazyNamed(() => import('./pages/Login'), 'Login');
const Register = lazyNamed(() => import('./pages/Register'), 'Register');

// Customer Portal Pages
const CustomerHome = lazyNamed(() => import('./pages/Customer/CustomerHome'), 'CustomerHome');
const CustomerBookings = lazyNamed(() => import('./pages/Customer/CustomerBookings'), 'CustomerBookings');
const BookingDetails = lazyNamed(() => import('./pages/Customer/BookingDetails'), 'BookingDetails');
const UpcomingRentals = lazyNamed(() => import('./pages/Customer/UpcomingRentals'), 'UpcomingRentals');
const BookingHistory = lazyNamed(() => import('./pages/Customer/BookingHistory'), 'BookingHistory');
const Favorites = lazyNamed(() => import('./pages/Customer/Favorites'), 'Favorites');
const CustomerProfile = lazyNamed(() => import('./pages/Customer/CustomerProfile'), 'CustomerProfile');

// Owner Portal Pages
const OwnerLayout = lazyNamed(() => import('./components/owner/OwnerLayout'), 'OwnerLayout');
const OwnerDashboard = lazyNamed(() => import('./pages/Owner/OwnerDashboard'), 'OwnerDashboard');
const OwnerGarage = lazyNamed(() => import('./pages/Owner/OwnerGarage'), 'OwnerGarage');
const OwnerCars = lazyNamed(() => import('./pages/Owner/OwnerCars'), 'OwnerCars');
const OwnerBookings = lazyNamed(() => import('./pages/Owner/OwnerBookings'), 'OwnerBookings');
const OwnerCalendar = lazyNamed(() => import('./pages/Owner/OwnerCalendar'), 'OwnerCalendar');
const OwnerRevenue = lazyNamed(() => import('./pages/Owner/OwnerRevenue'), 'OwnerRevenue');
const OwnerAnalytics = lazyNamed(() => import('./pages/Owner/OwnerAnalytics'), 'OwnerAnalytics');
const OwnerProfile = lazyNamed(() => import('./pages/Owner/OwnerProfile'), 'OwnerProfile');

// Admin Pages
const Dashboard = lazyNamed(() => import('./pages/Admin/Dashboard'), 'Dashboard');
const ManageGarages = lazyNamed(() => import('./pages/Admin/ManageGarages'), 'ManageGarages');
const ManageCars = lazyNamed(() => import('./pages/Admin/ManageCars'), 'ManageCars');
const ManageBookings = lazyNamed(() => import('./pages/Admin/ManageBookings'), 'ManageBookings');
const ManageBrands = lazyNamed(() => import('./pages/Admin/ManageBrands'), 'ManageBrands');
const ManageUsers = lazyNamed(() => import('./pages/Admin/ManageUsers'), 'ManageUsers');
const ManageCities = lazyNamed(() => import('./pages/Admin/ManageCities'), 'ManageCities');
const AdminPayments = lazyNamed(() => import('./pages/Admin/AdminPayments'), 'AdminPayments');
const ManageComplaints = lazyNamed(() => import('./pages/Admin/ManageComplaints'), 'ManageComplaints');
const AdminAnalytics = lazyNamed(() => import('./pages/Admin/AdminAnalytics'), 'AdminAnalytics');
const AdminProfile = lazyNamed(() => import('./pages/Admin/AdminProfile'), 'AdminProfile');

const PageLoader = () => (
  <div className="min-h-[60vh] flex items-center justify-center">
    <div className="w-10 h-10 border-4 border-sky-500 border-t-transparent rounded-full animate-spin" aria-label="Loading page" />
  </div>
);

function AppShell() {
  const location = useLocation();
  const isOwnerPortal = location.pathname.startsWith('/owner');

  return (
    <div className="flex flex-col min-h-screen bg-slate-950 text-slate-100 selection:bg-sky-500 selection:text-white">
      <ServerStatusBanner />
      {!isOwnerPortal && <Navbar />}
      <main className="flex-1">
        <Suspense fallback={<PageLoader />}>
          <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Home />} />
              <Route path="/cars" element={<AvailableCars />} />
              <Route path="/cars/:id" element={<CustomerCarDetails />} />
              <Route path="/garages" element={<GaragesList />} />
              <Route path="/garages/:id" element={<GarageDetails />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />

              {/* Customer Portal Routes */}
              <Route
                path="/customer"
                element={<Navigate to="/customer/home" replace />}
              />
              <Route
                path="/customer/home"
                element={
                  <ProtectedRoute requireCustomer={true}>
                    <CustomerHome />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/customer/cars"
                element={<Navigate to="/cars" replace />}
              />
              <Route
                path="/customer/cars/:id"
                element={<CustomerCarDetails />}
              />
              <Route
                path="/customer/bookings"
                element={
                  <ProtectedRoute requireCustomer={true}>
                    <CustomerBookings />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/customer/bookings/:id"
                element={
                  <ProtectedRoute requireCustomer={true}>
                    <BookingDetails />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/customer/upcoming"
                element={
                  <ProtectedRoute requireCustomer={true}>
                    <UpcomingRentals />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/customer/history"
                element={
                  <ProtectedRoute requireCustomer={true}>
                    <BookingHistory />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/customer/favorites"
                element={
                  <ProtectedRoute requireCustomer={true}>
                    <Favorites />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/customer/profile"
                element={
                  <ProtectedRoute requireCustomer={true}>
                    <CustomerProfile />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/my-bookings"
                element={
                  <ProtectedRoute requireCustomer={true}>
                    <CustomerBookings />
                  </ProtectedRoute>
                }
              />

              {/* Garage Owner Portal Routes */}
              <Route
                path="/owner"
                element={
                  <ProtectedRoute requireOwner={true}>
                    <OwnerLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<Navigate to="/owner/dashboard" replace />} />
                <Route path="dashboard" element={<OwnerDashboard />} />
                <Route path="garage" element={<OwnerGarage />} />
                <Route path="cars" element={<OwnerCars />} />
                <Route path="bookings" element={<OwnerBookings />} />
                <Route path="calendar" element={<OwnerCalendar />} />
                <Route path="revenue" element={<OwnerRevenue />} />
                <Route path="analytics" element={<OwnerAnalytics />} />
                <Route path="profile" element={<OwnerProfile />} />
              </Route>

              {/* Admin Routes */}
              <Route
                path="/admin"
                element={<Navigate to="/admin/dashboard" replace />}
              />
              <Route
                path="/admin/dashboard"
                element={
                  <ProtectedRoute requireAdmin={true}>
                    <Dashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/garages"
                element={
                  <ProtectedRoute requireAdmin={true}>
                    <ManageGarages />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/cars"
                element={
                  <ProtectedRoute requireAdmin={true}>
                    <ManageCars />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/bookings"
                element={
                  <ProtectedRoute requireAdmin={true}>
                    <ManageBookings />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/brands"
                element={
                  <ProtectedRoute requireAdmin={true}>
                    <ManageBrands />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/users"
                element={
                  <ProtectedRoute requireAdmin={true}>
                    <ManageUsers />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/cities"
                element={
                  <ProtectedRoute requireAdmin={true}>
                    <ManageCities />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/payments"
                element={
                  <ProtectedRoute requireAdmin={true}>
                    <AdminPayments />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/complaints"
                element={
                  <ProtectedRoute requireAdmin={true}>
                    <ManageComplaints />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/analytics"
                element={
                  <ProtectedRoute requireAdmin={true}>
                    <AdminAnalytics />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/profile"
                element={
                  <ProtectedRoute requireAdmin={true}>
                    <AdminProfile />
                  </ProtectedRoute>
                }
              />

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </main>
      {!isOwnerPortal && <Footer />}
    </div>
  );
}

export default function App() {
  useEffect(() => {
    // Initial pre-warm ping to wake up cloud backend immediately on site load
    authApi.ping().catch(() => {});

    // Periodic keep-alive ping every 7 minutes while user is on site
    const interval = setInterval(() => {
      authApi.ping().catch(() => {});
    }, 7 * 60 * 1000);

    return () => clearInterval(interval);
  }, []);

  return (
    <AuthProvider>
      <Router>
        <AppShell />
      </Router>
    </AuthProvider>
  );
}
