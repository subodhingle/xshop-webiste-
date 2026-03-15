import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { LayoutDashboard, Package, ShoppingBag, Users, Warehouse, BarChart3, ShieldAlert, LogOut, Menu, X } from 'lucide-react';
import { logout } from '../../store/authSlice';

const NAV = [
  { to: '/',          icon: <LayoutDashboard size={18} />, label: 'Dashboard' },
  { to: '/products',  icon: <Package size={18} />,         label: 'Products' },
  { to: '/orders',    icon: <ShoppingBag size={18} />,     label: 'Orders' },
  { to: '/users',     icon: <Users size={18} />,           label: 'Users' },
  { to: '/inventory', icon: <Warehouse size={18} />,       label: 'Inventory' },
  { to: '/analytics', icon: <BarChart3 size={18} />,       label: 'Analytics' },
  { to: '/fraud',     icon: <ShieldAlert size={18} />,     label: 'Fraud Logs' }
];

export default function AdminLayout({ children }) {
  const dispatch = useDispatch();
  const { user } = useSelector(s => s.auth);
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar */}
      <aside className={`${sidebarOpen ? 'w-56' : 'w-16'} bg-gray-900 text-white flex flex-col transition-all duration-200 flex-shrink-0`}>
        <div className="flex items-center justify-between p-4 border-b border-gray-700">
          {sidebarOpen && <span className="font-bold text-orange-500">ShopX Admin</span>}
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="text-gray-400 hover:text-white">
            {sidebarOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>

        <nav className="flex-1 py-4 space-y-1 px-2">
          {NAV.map(item => (
            <Link
              key={item.to}
              to={item.to}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors text-sm ${
                location.pathname === item.to ? 'bg-orange-500 text-white' : 'text-gray-400 hover:bg-gray-800 hover:text-white'
              }`}
            >
              {item.icon}
              {sidebarOpen && <span>{item.label}</span>}
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t border-gray-700">
          {sidebarOpen && <p className="text-xs text-gray-400 mb-2">{user?.email}</p>}
          <button onClick={() => dispatch(logout())} className="flex items-center gap-2 text-gray-400 hover:text-red-400 text-sm w-full">
            <LogOut size={16} />
            {sidebarOpen && 'Logout'}
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 overflow-y-auto bg-gray-100">
        <div className="p-6">{children}</div>
      </main>
    </div>
  );
}
