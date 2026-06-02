import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useAuth } from '../AuthContext';

const links = [
  { to: '/', label: 'Dashboard' },
  { to: '/employees', label: 'Employees' },
  { to: '/departments', label: 'Departments' },
  { to: '/positions', label: 'Positions' },
  { to: '/users', label: 'System Users' },
  { to: '/report', label: 'Leave Report' },
];

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const NavLinks = () => (
    <nav className="flex-1 px-3 py-4 space-y-1">
      {links.map(l => {
        const active = location.pathname === l.to;
        return (
          <Link
            key={l.to}
            to={l.to}
            onClick={() => setSidebarOpen(false)}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors
              ${active ? 'bg-blue-600 text-white' : 'text-blue-100 hover:bg-blue-600/60'}`}
          >
            {l.label}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen flex bg-gray-100">

      {/* Sidebar — desktop */}
      <aside className="hidden md:flex flex-col w-56 bg-blue-700 text-white shrink-0 min-h-screen">
        <div className="px-4 py-4 border-b border-blue-600">
          <p className="font-bold text-base leading-tight">DAB Enterprise</p>
          <p className="text-xs text-blue-200 mt-0.5">HRMS</p>
        </div>
        <NavLinks />
        <div className="px-4 py-4 border-t border-blue-600">
          <p className="text-xs text-blue-200 truncate mb-2">{user?.name}</p>
          <button
            onClick={handleLogout}
            className="w-full bg-white text-blue-700 py-1.5 rounded-lg text-sm font-semibold hover:bg-blue-50 transition"
          >
            Logout
          </button>
        </div>
      </aside>

      {/* Sidebar — mobile overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 flex md:hidden">
          <div className="w-56 bg-blue-700 text-white flex flex-col min-h-screen shadow-xl">
            <div className="px-4 py-4 border-b border-blue-600 flex items-center justify-between">
              <div>
                <p className="font-bold text-base">DAB Enterprise</p>
                <p className="text-xs text-blue-200">HRMS</p>
              </div>
              <button onClick={() => setSidebarOpen(false)} className="text-white text-sm font-semibold">Close</button>
            </div>
            <NavLinks />
            <div className="px-4 py-4 border-t border-blue-600">
              <p className="text-xs text-blue-200 truncate mb-2">{user?.name}</p>
              <button
                onClick={handleLogout}
                className="w-full bg-white text-blue-700 py-1.5 rounded-lg text-sm font-semibold hover:bg-blue-50 transition"
              >
                Logout
              </button>
            </div>
          </div>
          <div className="flex-1 bg-black/40" onClick={() => setSidebarOpen(false)} />
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar — mobile only */}
        <header className="md:hidden bg-blue-700 text-white flex items-center justify-between px-4 h-14 shrink-0">
          <button onClick={() => setSidebarOpen(true)} className="text-sm font-semibold border border-white/40 px-2 py-1 rounded">Menu</button>
          <span className="font-bold text-sm">DAB Enterprise HRMS</span>
          <span className="text-xs text-blue-200">{user?.name}</span>
        </header>

        <main className="flex-1 p-4 sm:p-6 overflow-auto">{children}</main>
        <footer className="text-center text-xs text-gray-400 py-3">© 2026 DAB Enterprise LTD — HRMS</footer>
      </div>
    </div>
  );
}
