import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Menu, LogOut, CheckCircle, AlertTriangle, User, Settings } from 'lucide-react';
import { Link } from 'react-router-dom';

const Navbar = ({ onToggleSidebar }) => {
  const { user, business, logout } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);

  // Check if WhatsApp integrations are configured
  const isWhatsAppConfigured = 
    business?.twilioSid && 
    business?.twilioToken && 
    business?.whatsappNumber;

  return (
    <nav className="bg-gray-900 border-b border-gray-800 h-16 flex items-center justify-between px-6 z-30 relative">
      {/* Left side: Menu toggle & title */}
      <div className="flex items-center space-x-4">
        <button
          onClick={onToggleSidebar}
          className="text-gray-400 hover:text-white lg:hidden focus:outline-none focus:ring-2 focus:ring-emerald-500 rounded-md p-1"
          aria-label="Toggle Sidebar"
        >
          <Menu className="w-6 h-6" />
        </button>
        <div>
          <span className="text-xs text-whatsapp font-bold uppercase tracking-wider">Dashboard</span>
          <h1 className="text-xl font-bold text-white tracking-tight -mt-1">
            {business?.name || 'BizBot Console'}
          </h1>
        </div>
      </div>

      {/* Right side: Status and Profile */}
      <div className="flex items-center space-x-6">
        {/* Connection status widget */}
        <Link
          to="/dashboard/settings"
          className={`hidden md:flex items-center space-x-2 px-3 h-9 rounded-full text-xs font-semibold border transition-all ${
            isWhatsAppConfigured
              ? 'bg-emerald-950/40 text-emerald-400 border-emerald-500/30 hover:bg-emerald-950/60'
              : 'bg-amber-950/40 text-amber-400 border-amber-500/30 hover:bg-amber-950/60'
          }`}
        >
          {isWhatsAppConfigured ? (
            <>
              <span className="flex h-2.5 w-2.5 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
              </span>
              <span>WhatsApp Active</span>
            </>
          ) : (
            <>
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              <span>WhatsApp Offline (Setup Required)</span>
            </>
          )}
        </Link>

        {/* User profile dropdown */}
        <div className="relative">
          <button
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex items-center space-x-2 focus:outline-none"
          >
            <div className="w-10 h-10 rounded-full bg-gray-800 border border-gray-700 flex items-center justify-center text-emerald-400 hover:bg-gray-700 transition">
              <User className="w-5 h-5" />
            </div>
            <div className="hidden lg:block text-left">
              <p className="text-sm font-semibold text-gray-200">{user?.name || 'Business Owner'}</p>
              <p className="text-xs text-gray-400">{user?.email || 'owner@business.com'}</p>
            </div>
          </button>

          {dropdownOpen && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setDropdownOpen(false)}
              ></div>
              <div className="absolute right-0 mt-3 w-56 rounded-xl bg-gray-800 border border-gray-700 shadow-2xl py-2 z-50 animate-in fade-in slide-in-from-top-3 duration-200">
                <div className="px-4 py-3 border-b border-gray-700">
                  <p className="text-sm text-gray-400">Signed in as</p>
                  <p className="text-sm font-bold text-white truncate">{user?.name}</p>
                  <span className="inline-block mt-1 px-2 py-0.5 text-[10px] uppercase font-bold tracking-wider text-whatsapp bg-whatsapp/10 rounded">
                    {business?.type} Admin
                  </span>
                </div>
                <Link
                  to="/dashboard/settings"
                  onClick={() => setDropdownOpen(false)}
                  className="flex items-center space-x-2 px-4 py-2 text-sm text-gray-300 hover:bg-gray-700 hover:text-white transition"
                >
                  <Settings className="w-4 h-4" />
                  <span>Business Settings</span>
                </Link>
                <button
                  onClick={() => {
                    setDropdownOpen(false);
                    logout();
                  }}
                  className="flex w-full items-center space-x-2 px-4 py-2 text-sm text-red-400 hover:bg-red-950/20 hover:text-red-300 transition text-left border-t border-gray-700"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
