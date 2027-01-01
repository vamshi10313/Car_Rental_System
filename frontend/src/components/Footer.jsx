import React from 'react';
import { Car, Phone, Mail, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Footer = () => {
  return (
    <footer className="bg-slate-950 border-t border-slate-800/80 text-slate-400 text-sm mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand Col */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-sky-600 to-cyan-400 flex items-center justify-center text-white shadow-md shadow-sky-500/20">
                <Car className="w-5 h-5" />
              </div>
              <span className="text-xl font-bold tracking-tight text-white">
                Drive<span className="text-sky-400">Elite</span>
              </span>
            </div>
            <p className="text-slate-400 text-xs leading-relaxed">
              Experience the pinnacle of luxury, comfort, and performance. Seamless car rentals with instant confirmation, 24/7 support, and transparent rates.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-semibold mb-4 text-xs uppercase tracking-wider">Quick Navigation</h4>
            <ul className="space-y-2.5 text-xs">
              <li><Link to="/" className="hover:text-sky-400 transition-colors">Home</Link></li>
              <li><Link to="/cars" className="hover:text-sky-400 transition-colors">Browse Fleet</Link></li>
              <li><Link to="/login" className="hover:text-sky-400 transition-colors">Sign In</Link></li>
              <li><Link to="/register" className="hover:text-sky-400 transition-colors">Create Account</Link></li>
            </ul>
          </div>

          {/* Fleet Categories */}
          <div>
            <h4 className="text-white font-semibold mb-4 text-xs uppercase tracking-wider">Vehicle Types</h4>
            <ul className="space-y-2.5 text-xs">
              <li><Link to="/cars?carType=LUXURY" className="hover:text-sky-400 transition-colors">Luxury &amp; Executive Sedans</Link></li>
              <li><Link to="/cars?carType=COUPE" className="hover:text-sky-400 transition-colors">High Performance Sports Cars</Link></li>
              <li><Link to="/cars?fuelType=ELECTRIC" className="hover:text-sky-400 transition-colors">Eco &amp; Electric Vehicles (EV)</Link></li>
              <li><Link to="/cars?carType=SUV" className="hover:text-sky-400 transition-colors">Family SUVs &amp; Crossovers</Link></li>
            </ul>
          </div>

          {/* Contact & Support */}
          <div>
            <h4 className="text-white font-semibold mb-4 text-xs uppercase tracking-wider">Contact Us</h4>
            <div className="space-y-2.5 text-xs">
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-sky-400" />
                <span>+91 1800-XXX-DRIVE</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-sky-400" />
                <span>support@driveelite.in</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-sky-400" />
                <span>Cyber Towers, Hitech City, Hyderabad, Telangana</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500">
          <p>© 2026 DriveElite Car Rental System. All rights reserved. GST: 36XXXXX0000X1ZX</p>
          <div className="flex items-center gap-4 mt-4 sm:mt-0">
            <span>Privacy Policy</span>
            <span>Terms of Service</span>
            <span>Rental Agreement</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
