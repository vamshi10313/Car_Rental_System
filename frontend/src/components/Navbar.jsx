import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { garageApi } from '../api';
import {
  Car,
  Calendar,
  LayoutDashboard,
  Shield,
  LogOut,
  MapPin,
  Building2,
  Menu,
  X,
  ChevronDown,
  Sparkles,
  CheckCircle2,
  Users,
  KeyRound,
  BarChart3,
  CreditCard,
  MessageSquareWarning,
} from 'lucide-react';

export const Navbar = () => {
  const { user, isAuthenticated, isAdmin, isOwner, selectedCity, setSelectedCity, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [locationDropdownOpen, setLocationDropdownOpen] = useState(false);
  const [cities, setCities] = useState(['All Cities', 'Hyderabad', 'Bengaluru', 'Mumbai']);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    // Only load cities for customer/public view
    if (!isAdmin && !isOwner) {
      const fetchCities = async () => {
        try {
          const res = await garageApi.getCities();
          if (res.success && res.data && res.data.length > 0) {
            setCities(['All Cities', ...res.data]);
          }
        } catch (err) {
          console.error('Failed to load cities for navbar:', err);
        }
      };
      fetchCities();
    }
  }, [isAdmin, isOwner]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  const getRoleLabel = () => {
    if (isAdmin) return 'ADMINISTRATOR';
    if (isOwner) return 'GARAGE OWNER';
    return 'CUSTOMER';
  };

  const getRoleBadgeColor = () => {
    if (isAdmin) return 'text-amber-400 bg-amber-500/10 border-amber-500/30';
    if (isOwner) return 'text-purple-400 bg-purple-500/10 border-purple-500/30';
    return 'text-sky-400 bg-sky-500/10 border-sky-500/30';
  };

  const getHomeLink = () => {
    if (isAdmin) return '/admin/dashboard';
    if (isOwner) return '/owner/dashboard';
    if (isAuthenticated) return '/customer/home';
    return '/';
  };

  const getProfileLink = () => {
    if (isAdmin) return '/admin/profile';
    if (isOwner) return '/owner/profile';
    return '/customer/profile';
  };

  const getSubtitle = () => {
    if (isAdmin) return 'Admin Governance Portal';
    if (isOwner) return 'Garage Owner Portal';
    if (isAuthenticated) return 'Customer Rental Portal';
    return 'Multi-City Fleet Hub';
  };

  return (
    <header className="sticky top-0 z-50 glass-panel border-b border-slate-800/80 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo with Dynamic Role Redirection */}
          <div className="flex items-center gap-6">
            <Link to={getHomeLink()} className="flex items-center gap-3 group">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shadow-lg transition-transform group-hover:scale-105 ${
                  isAdmin
                    ? 'bg-gradient-to-tr from-amber-600 to-orange-400 shadow-amber-500/20'
                    : isOwner
                    ? 'bg-gradient-to-tr from-purple-600 to-indigo-400 shadow-purple-500/20'
                    : 'bg-gradient-to-tr from-sky-600 to-cyan-400 shadow-sky-500/20'
                }`}
              >
                {isAdmin ? (
                  <Shield className="w-5 h-5 text-white" />
                ) : isOwner ? (
                  <Building2 className="w-5 h-5 text-white" />
                ) : (
                  <Car className="w-6 h-6 text-white" />
                )}
              </div>
              <div>
                <span className="text-xl font-bold tracking-tight text-white">
                  Drive<span className={isAdmin ? 'text-amber-400' : isOwner ? 'text-purple-400' : 'text-sky-400'}>Elite</span>
                </span>
                <span
                  className={`hidden sm:block text-[10px] tracking-wider font-semibold uppercase -mt-1 ${
                    isAdmin ? 'text-amber-400/80' : isOwner ? 'text-purple-400/80' : 'text-slate-400'
                  }`}
                >
                  {getSubtitle()}
                </span>
              </div>
            </Link>

            {/* Location Selector Pill (Customer / Public Only) */}
            {!isAdmin && !isOwner && (
              <div className="relative hidden lg:block">
                <button
                  type="button"
                  onClick={() => setLocationDropdownOpen(!locationDropdownOpen)}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900/90 hover:bg-slate-800 border border-slate-700/80 text-xs font-medium text-slate-200 transition-all hover:border-sky-500/50 shadow-inner"
                >
                  <MapPin className="w-3.5 h-3.5 text-rose-400 animate-pulse" />
                  <span className="text-slate-400">Location:</span>
                  <span className="text-white font-semibold">{selectedCity}</span>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400 ml-0.5" />
                </button>

                {locationDropdownOpen && (
                  <div
                    onMouseLeave={() => setLocationDropdownOpen(false)}
                    className="absolute left-0 mt-2 w-48 rounded-2xl bg-slate-900/95 border border-slate-700 shadow-2xl p-1.5 z-50 backdrop-blur-xl"
                  >
                    <p className="px-3 py-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      Select Your City
                    </p>
                    {cities.map((city) => (
                      <button
                        key={city}
                        onClick={() => {
                          setSelectedCity(city);
                          setLocationDropdownOpen(false);
                        }}
                        className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium flex items-center justify-between transition-colors ${
                          selectedCity === city
                            ? 'bg-sky-500/20 text-sky-300 font-semibold'
                            : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <MapPin className="w-3.5 h-3.5 text-slate-400" />
                          <span>{city}</span>
                        </div>
                        {selectedCity === city && <CheckCircle2 className="w-3.5 h-3.5 text-sky-400" />}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Desktop Navigation Links — Strictly Separated by Role */}
          <nav className="hidden xl:flex items-center gap-1">
            {/* 1. ROLE_ADMIN Navigation */}
            {isAdmin && (
              <>
                <Link
                  to="/admin/dashboard"
                  className={`px-3 py-2 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5 ${
                    isActive('/admin/dashboard')
                      ? 'text-amber-300 bg-amber-500/20 border border-amber-500/30'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <LayoutDashboard className="w-4 h-4 text-amber-400" />
                  Dashboard
                </Link>

                <Link
                  to="/admin/garages"
                  className={`px-3 py-2 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5 ${
                    isActive('/admin/garages')
                      ? 'text-amber-300 bg-amber-500/20 border border-amber-500/30'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <Building2 className="w-4 h-4 text-cyan-400" />
                  Garages
                </Link>

                <Link
                  to="/admin/cars"
                  className={`px-3 py-2 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5 ${
                    isActive('/admin/cars')
                      ? 'text-amber-300 bg-amber-500/20 border border-amber-500/30'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <Car className="w-4 h-4 text-sky-400" />
                  Fleet
                </Link>

                <Link
                  to="/admin/bookings"
                  className={`px-3 py-2 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5 ${
                    isActive('/admin/bookings')
                      ? 'text-amber-300 bg-amber-500/20 border border-amber-500/30'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <Calendar className="w-4 h-4 text-purple-400" />
                  Bookings
                </Link>

                <Link
                  to="/admin/users"
                  className={`px-3 py-2 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5 ${
                    isActive('/admin/users')
                      ? 'text-amber-300 bg-amber-500/20 border border-amber-500/30'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <Users className="w-4 h-4 text-pink-400" />
                  Users
                </Link>

                <Link
                  to="/admin/brands"
                  className={`px-3 py-2 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5 ${
                    isActive('/admin/brands')
                      ? 'text-amber-300 bg-amber-500/20 border border-amber-500/30'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  Brands
                </Link>

                <Link
                  to="/admin/cities"
                  className={`px-3 py-2 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5 ${
                    isActive('/admin/cities')
                      ? 'text-amber-300 bg-amber-500/20 border border-amber-500/30'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <MapPin className="w-4 h-4 text-rose-400" />
                  Cities
                </Link>

                <Link
                  to="/admin/payments"
                  className={`px-3 py-2 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5 ${
                    isActive('/admin/payments')
                      ? 'text-amber-300 bg-amber-500/20 border border-amber-500/30'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <CreditCard className="w-4 h-4 text-emerald-400" />
                  Payments
                </Link>

                <Link
                  to="/admin/complaints"
                  className={`px-3 py-2 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5 ${
                    isActive('/admin/complaints')
                      ? 'text-amber-300 bg-amber-500/20 border border-amber-500/30'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <MessageSquareWarning className="w-4 h-4 text-amber-400" />
                  Support
                </Link>

                <Link
                  to="/admin/analytics"
                  className={`px-3 py-2 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5 ${
                    isActive('/admin/analytics')
                      ? 'text-amber-300 bg-amber-500/20 border border-amber-500/30'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <BarChart3 className="w-4 h-4 text-emerald-400" />
                  Analytics
                </Link>

                <Link
                  to="/admin/profile"
                  className={`px-3 py-2 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5 ${
                    isActive('/admin/profile')
                      ? 'text-amber-300 bg-amber-500/20 border border-amber-500/30'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <Shield className="w-4 h-4 text-amber-400" />
                  Profile
                </Link>
              </>
            )}

            {/* 2. ROLE_OWNER Navigation */}
            {isOwner && (
              <Link
                to="/owner/dashboard"
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5 border ${
                  isActive('/owner/dashboard')
                    ? 'bg-purple-500/20 text-purple-300 border-purple-500/50'
                    : 'text-purple-300 bg-purple-500/10 hover:bg-purple-500/20 border-purple-500/30'
                }`}
              >
                <LayoutDashboard className="w-4 h-4 text-purple-400" />
                Owner Dashboard & Fleet
              </Link>
            )}

            {/* 3. Customer Navigation (Authenticated) */}
            {!isAdmin && !isOwner && isAuthenticated && (
              <>
                <Link
                  to="/customer/home"
                  className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${
                    isActive('/customer/home') ? 'text-sky-400 bg-sky-500/10 border border-sky-500/30' : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
                  }`}
                >
                  Dashboard
                </Link>
                <Link
                  to="/cars"
                  className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${
                    isActive('/cars') && !isActive('/customer/cars') ? 'text-sky-400 bg-sky-500/10 border border-sky-500/30' : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
                  }`}
                >
                  Browse Cars
                </Link>
                <Link
                  to="/garages"
                  className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 ${
                    isActive('/garages') ? 'text-sky-400 bg-sky-500/10 border border-sky-500/30' : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
                  }`}
                >
                  <Building2 className="w-3.5 h-3.5 text-cyan-400" />
                  Rental Shops
                </Link>
                <Link
                  to="/customer/bookings"
                  className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 ${
                    isActive('/customer/bookings') ? 'text-sky-400 bg-sky-500/10 border border-sky-500/30' : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
                  }`}
                >
                  <Calendar className="w-3.5 h-3.5 text-sky-400" />
                  My Bookings
                </Link>
                <Link
                  to="/customer/upcoming"
                  className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 ${
                    isActive('/customer/upcoming') ? 'text-sky-400 bg-sky-500/10 border border-sky-500/30' : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
                  }`}
                >
                  Upcoming
                </Link>
                <Link
                  to="/customer/favorites"
                  className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 ${
                    isActive('/customer/favorites') ? 'text-sky-400 bg-sky-500/10 border border-sky-500/30' : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
                  }`}
                >
                  Favorites
                </Link>
                <Link
                  to="/customer/history"
                  className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 ${
                    isActive('/customer/history') ? 'text-sky-400 bg-sky-500/10 border border-sky-500/30' : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
                  }`}
                >
                  History
                </Link>
              </>
            )}

            {/* 4. Public Guest Navigation (Unauthenticated) */}
            {!isAdmin && !isOwner && !isAuthenticated && (
              <>
                <Link
                  to="/"
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive('/') ? 'text-sky-400 bg-sky-500/10' : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
                  }`}
                >
                  Home
                </Link>
                <Link
                  to="/cars"
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive('/cars') ? 'text-sky-400 bg-sky-500/10' : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
                  }`}
                >
                  Available Cars
                </Link>
                <Link
                  to="/garages"
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                    isActive('/garages') ? 'text-sky-400 bg-sky-500/10' : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
                  }`}
                >
                  <Building2 className="w-4 h-4 text-cyan-400" />
                  Rental Shops
                </Link>
              </>
            )}
          </nav>

          {/* Desktop Right Side / User Profile & Auth Actions */}
          <div className="hidden xl:flex items-center gap-3">
            {isAuthenticated ? (
              <div className="flex items-center gap-3">
                <Link
                  to={getProfileLink()}
                  title="View Profile"
                  className="flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-slate-800/80 hover:bg-slate-800 border border-slate-700 hover:border-sky-500/50 transition-colors"
                >
                  <div
                    className={`w-7 h-7 rounded-full text-white flex items-center justify-center font-bold text-xs shadow ${
                      isAdmin
                        ? 'bg-gradient-to-tr from-amber-600 to-orange-500'
                        : isOwner
                        ? 'bg-gradient-to-tr from-purple-600 to-indigo-500'
                        : 'bg-gradient-to-tr from-sky-600 to-cyan-500'
                    }`}
                  >
                    {user?.name?.charAt(0) || 'U'}
                  </div>
                  <div className="text-left leading-tight pr-1">
                    <p className="text-xs font-semibold text-slate-200">{user?.name}</p>
                    <span className={`inline-block text-[9px] px-1.5 py-0.2 rounded font-bold border ${getRoleBadgeColor()}`}>
                      {getRoleLabel()}
                    </span>
                  </div>
                </Link>

                <button
                  onClick={handleLogout}
                  className="p-2 rounded-xl text-slate-400 hover:text-red-400 hover:bg-red-500/10 border border-transparent hover:border-red-500/20 transition-colors"
                  title="Logout"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-4 py-2 text-sm font-medium text-slate-300 hover:text-white transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 text-sm font-bold text-white bg-gradient-to-r from-sky-500 to-cyan-500 hover:from-sky-400 hover:to-cyan-400 rounded-xl shadow-md shadow-sky-500/20 transition-all hover:shadow-sky-500/40"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="flex xl:hidden items-center gap-2">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 focus:outline-none"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="xl:hidden border-b border-slate-800 bg-slate-950/98 px-4 pt-3 pb-6 space-y-3 max-h-[calc(100vh-4rem)] overflow-y-auto">
          {/* Mobile Location Selector (Only for public/customer) */}
          {!isAdmin && !isOwner && (
            <div className="p-3 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
                <MapPin className="w-3.5 h-3.5 text-rose-400" />
                <span>Current City:</span>
              </div>
              <select
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
                className="w-full py-2 px-3 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-sky-500"
              >
                {cities.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Admin Mobile Menu */}
          {isAdmin && (
            <div className="space-y-1">
              <p className="px-3 text-[11px] font-bold text-amber-400 uppercase tracking-wider">Admin Console</p>
              <Link
                to="/admin/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-xl text-sm font-semibold text-slate-200 hover:bg-slate-800"
              >
                Dashboard
              </Link>
              <Link
                to="/admin/garages"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-xl text-sm font-semibold text-slate-200 hover:bg-slate-800"
              >
                Garages & Verification
              </Link>
              <Link
                to="/admin/cars"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-xl text-sm font-semibold text-slate-200 hover:bg-slate-800"
              >
                Fleet Management
              </Link>
              <Link
                to="/admin/bookings"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-xl text-sm font-semibold text-slate-200 hover:bg-slate-800"
              >
                Platform Bookings
              </Link>
              <Link
                to="/admin/users"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-xl text-sm font-semibold text-slate-200 hover:bg-slate-800"
              >
                User Directory
              </Link>
              <Link
                to="/admin/brands"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-xl text-sm font-semibold text-slate-200 hover:bg-slate-800"
              >
                Car Brands
              </Link>
              <Link
                to="/admin/cities"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-xl text-sm font-semibold text-slate-200 hover:bg-slate-800"
              >
                Supported Cities
              </Link>
              <Link
                to="/admin/payments"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-xl text-sm font-semibold text-slate-200 hover:bg-slate-800"
              >
                Payments & Refunds
              </Link>
              <Link
                to="/admin/complaints"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-xl text-sm font-semibold text-slate-200 hover:bg-slate-800"
              >
                Complaints & Reviews
              </Link>
              <Link
                to="/admin/analytics"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-xl text-sm font-semibold text-emerald-400 hover:bg-slate-800"
              >
                Analytics & Reports
              </Link>
              <Link
                to="/admin/profile"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-xl text-sm font-semibold text-amber-400 hover:bg-slate-800"
              >
                Admin Profile & System
              </Link>
            </div>
          )}

          {/* Owner Mobile Menu */}
          {isOwner && (
            <div className="space-y-1">
              <Link
                to="/owner/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-xl text-sm font-semibold text-purple-300 bg-purple-500/10 hover:bg-purple-500/20"
              >
                Owner Dashboard & Fleet
              </Link>
            </div>
          )}

          {/* Customer Authenticated Mobile Menu */}
          {!isAdmin && !isOwner && isAuthenticated && (
            <div className="space-y-1">
              <Link
                to="/customer/home"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-xl text-sm font-semibold text-sky-400 bg-sky-500/10"
              >
                Dashboard
              </Link>
              <Link
                to="/cars"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-xl text-sm font-medium text-slate-200 hover:bg-slate-800"
              >
                Browse Cars
              </Link>
              <Link
                to="/garages"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-xl text-sm font-medium text-slate-200 hover:bg-slate-800 flex items-center gap-2"
              >
                <Building2 className="w-4 h-4 text-cyan-400" />
                Rental Shops
              </Link>
              <Link
                to="/customer/bookings"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-xl text-sm font-medium text-slate-200 hover:bg-slate-800"
              >
                My Bookings
              </Link>
              <Link
                to="/customer/upcoming"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-xl text-sm font-medium text-slate-200 hover:bg-slate-800"
              >
                Upcoming Rentals
              </Link>
              <Link
                to="/customer/favorites"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-xl text-sm font-medium text-slate-200 hover:bg-slate-800"
              >
                Favorites
              </Link>
              <Link
                to="/customer/history"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-xl text-sm font-medium text-slate-200 hover:bg-slate-800"
              >
                Rental History
              </Link>
              <Link
                to="/customer/profile"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-xl text-sm font-medium text-slate-200 hover:bg-slate-800"
              >
                My Profile
              </Link>
            </div>
          )}

          {/* Public Guest Mobile Menu */}
          {!isAdmin && !isOwner && !isAuthenticated && (
            <div className="space-y-1">
              <Link
                to="/"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-xl text-sm font-medium text-slate-200 hover:bg-slate-800"
              >
                Home
              </Link>
              <Link
                to="/cars"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-xl text-sm font-medium text-slate-200 hover:bg-slate-800"
              >
                Browse Fleet
              </Link>
              <Link
                to="/garages"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-xl text-sm font-medium text-slate-200 hover:bg-slate-800"
              >
                Rental Shops & Garages
              </Link>
            </div>
          )}

          {/* Auth section */}
          <div className="pt-3 border-t border-slate-800">
            {isAuthenticated ? (
              <div className="flex items-center justify-between p-2 rounded-xl bg-slate-900 border border-slate-800">
                <div>
                  <p className="text-xs font-semibold text-white">{user?.name}</p>
                  <span className={`inline-block text-[9px] px-1.5 py-0.5 rounded font-bold border ${getRoleBadgeColor()}`}>
                    {getRoleLabel()}
                  </span>
                </div>
                <button
                  onClick={() => {
                    handleLogout();
                    setMobileMenuOpen(false);
                  }}
                  className="px-3 py-1.5 text-xs text-red-400 bg-red-500/10 rounded-lg font-medium"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-2 pt-1">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-2.5 text-slate-300 bg-slate-800 rounded-xl text-xs font-medium"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-2.5 text-white bg-sky-500 rounded-xl text-xs font-bold"
                >
                  Create Account
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
