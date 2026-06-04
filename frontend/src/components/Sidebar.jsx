import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  MessageSquare,
  Calendar,
  ShoppingCart,
  Users,
  HelpCircle,
  Settings,
  Bot,
  X
} from 'lucide-react';

const Sidebar = ({ isOpen, onClose }) => {
  const menuItems = [
    { name: 'Overview', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Chat Simulator', path: '/dashboard/chatbot', icon: MessageSquare },
    { name: 'Appointments', path: '/dashboard/appointments', icon: Calendar },
    { name: 'Orders Pipeline', path: '/dashboard/orders', icon: ShoppingCart },
    { name: 'Leads Captures', path: '/dashboard/leads', icon: Users },
    { name: 'FAQ Manager', path: '/dashboard/faq', icon: HelpCircle },
    { name: 'Settings', path: '/dashboard/settings', icon: Settings },
  ];

  return (
    <>
      {/* Mobile sidebar overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
          onClick={onClose}
        ></div>
      )}

      {/* Main Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 w-64 bg-gray-900 border-r border-gray-800 flex flex-col z-50 transition-transform duration-350 ease-out lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand header */}
        <div className="h-16 flex items-center justify-between px-6 border-b border-gray-800 bg-gray-950">
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-xl bg-whatsapp flex items-center justify-center text-gray-950 shadow-[0_0_15px_rgba(37,211,102,0.4)]">
              <Bot className="w-5.5 h-5.5 stroke-[2.5]" />
            </div>
            <div>
              <span className="font-extrabold text-xl tracking-tight text-white flex items-center">
                Biz<span className="text-whatsapp">Bot</span>
              </span>
              <span className="text-[9px] text-gray-400 block -mt-1 tracking-wider uppercase font-semibold">Local AI Agent</span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white lg:hidden focus:outline-none"
            aria-label="Close Sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation links */}
        <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/dashboard'}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-150 ${
                  isActive
                    ? 'bg-whatsapp/15 text-whatsapp border-l-4 border-whatsapp pl-3'
                    : 'text-gray-400 hover:bg-gray-800/60 hover:text-gray-200 border-l-4 border-transparent'
                }`
              }
            >
              <item.icon className="w-5 h-5" />
              <span>{item.name}</span>
            </NavLink>
          ))}
        </nav>

        {/* Footer branding */}
        <div className="p-4 border-t border-gray-800 bg-gray-950 text-center text-xs text-gray-500 font-semibold tracking-tight">
          <span>Version 1.0.0 &bull; Powered by AI</span>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
