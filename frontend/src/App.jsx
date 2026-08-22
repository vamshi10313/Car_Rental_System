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
import { MyBookings } from './pages/Customer/MyBookings';

// Owner Portal Page
import { OwnerDashboard } from './pages/Owner/OwnerDashboard';

// Admin Pages
import { Dashboard } from './pages/Admin/Dashboard';
import { ManageCars } from './pages/Admin/ManageCars';
import { ManageBookings } from './pages/Admin/ManageBookings';
import { ManageBrands } from './pages/Admin/ManageBrands';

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

              {/* Customer Routes */}
              <Route
                path="/my-bookings"
                element={
                  <ProtectedRoute>
                    <MyBookings />
                  </ProtectedRoute>
                }
              />

              {/* Garage Owner Portal Route */}
              <Route
                path="/owner/dashboard"
                element={
                  <ProtectedRoute requireOwner={true}>
                    <OwnerDashboard />
                  </ProtectedRoute>
                }
              />

              {/* Admin Routes */}
              <Route
                path="/admin/dashboard"
                element={
                  <ProtectedRoute requireAdmin={true}>
                    <Dashboard />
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
