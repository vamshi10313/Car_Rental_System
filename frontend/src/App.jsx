import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { ProtectedRoute } from './components/ProtectedRoute';
import { ServerStatusBanner } from './components/ServerStatusBanner';
import { authApi } from './api';

// Public & Customer Pages
import { Home } from './pages/Home';
import { CarCatalog } from './pages/CarCatalog';
import { CarDetails } from './pages/CarDetails';
import { GaragesList } from './pages/GaragesList';
import { GarageDetails } from './pages/GarageDetails';
import { Login } from './pages/Login';
import { Register } from './pages/Register';

// Customer Portal Pages
import { CustomerHome } from './pages/Customer/CustomerHome';
import { AvailableCars } from './pages/Customer/AvailableCars';
import { CustomerCarDetails } from './pages/Customer/CustomerCarDetails';
import { CustomerBookings } from './pages/Customer/CustomerBookings';
import { BookingDetails } from './pages/Customer/BookingDetails';
import { UpcomingRentals } from './pages/Customer/UpcomingRentals';
import { BookingHistory } from './pages/Customer/BookingHistory';
import { Favorites } from './pages/Customer/Favorites';
import { CustomerProfile } from './pages/Customer/CustomerProfile';
import { MyBookings } from './pages/Customer/MyBookings';

// Owner Portal Pages
import { OwnerLayout } from './components/owner/OwnerLayout';
import { OwnerDashboard } from './pages/Owner/OwnerDashboard';
import { OwnerGarage } from './pages/Owner/OwnerGarage';
import { OwnerCars } from './pages/Owner/OwnerCars';
import { OwnerBookings } from './pages/Owner/OwnerBookings';
import { OwnerCalendar } from './pages/Owner/OwnerCalendar';
import { OwnerRevenue } from './pages/Owner/OwnerRevenue';
import { OwnerAnalytics } from './pages/Owner/OwnerAnalytics';
import { OwnerProfile } from './pages/Owner/OwnerProfile';

// Admin Pages
import { Dashboard } from './pages/Admin/Dashboard';
import { ManageGarages } from './pages/Admin/ManageGarages';
import { ManageCars } from './pages/Admin/ManageCars';
import { ManageBookings } from './pages/Admin/ManageBookings';
import { ManageBrands } from './pages/Admin/ManageBrands';
import { ManageUsers } from './pages/Admin/ManageUsers';
import { AdminAnalytics } from './pages/Admin/AdminAnalytics';
import { AdminProfile } from './pages/Admin/AdminProfile';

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
        <div className="flex flex-col min-h-screen bg-slate-950 text-slate-100 selection:bg-sky-500 selection:text-white">
          <ServerStatusBanner />
          <Navbar />
          <main className="flex-1">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Home />} />
              <Route path="/cars" element={<CarCatalog />} />
              <Route path="/cars/:id" element={<CarDetails />} />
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
                element={
                  <ProtectedRoute requireCustomer={true}>
                    <AvailableCars />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/customer/cars/:id"
                element={
                  <ProtectedRoute requireCustomer={true}>
                    <CustomerCarDetails />
                  </ProtectedRoute>
                }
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
          </main>
          <Footer />
        </div>
      </Router>
    </AuthProvider>
  );
}
