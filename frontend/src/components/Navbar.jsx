import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { MdOutlineLightMode, MdOutlineDarkMode, MdLogout } from 'react-icons/md';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();

  if (!user) return null;

  // Format role badges with curated styling colors
  const getRoleBadge = (role) => {
    switch (role) {
      case 'Admin':
        return 'bg-rose-100 text-rose-700 dark:bg-rose-950/40 dark:text-rose-400 border border-rose-200 dark:border-rose-900/50';
      case 'Doctor':
        return 'bg-sky-100 text-sky-700 dark:bg-sky-950/40 dark:text-sky-400 border border-sky-200 dark:border-sky-900/50';
      case 'Receptionist':
        return 'bg-purple-100 text-purple-700 dark:bg-purple-950/40 dark:text-purple-400 border border-purple-200 dark:border-purple-900/50';
      case 'Patient':
      default:
        return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900/50';
    }
  };

  return (
    <header className="h-16 border-b border-slate-200 bg-white/70 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/60 flex items-center justify-between px-6 z-10">
      <div className="flex items-center gap-3">
        <h1 className="text-lg font-semibold text-slate-800 dark:text-slate-100">
          Welcome back, <span className="text-teal-600 dark:text-teal-400">{user.name}</span>
        </h1>
        <span className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${getRoleBadge(user.role)}`}>
          {user.role}
        </span>
      </div>

      <div className="flex items-center gap-4">
        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 transition-colors"
          title="Toggle Theme"
        >
          {theme === 'dark' ? <MdOutlineLightMode size={22} /> : <MdOutlineDarkMode size={22} />}
        </button>

        {/* User Info & Avatar */}
        <div className="flex items-center gap-3 pl-4 border-l border-slate-200 dark:border-slate-800">
          <div className="text-right">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">{user.name}</p>
            <p className="text-xs text-slate-400">{user.email}</p>
          </div>
          <div className="h-9 w-9 rounded-full bg-teal-600 text-white flex items-center justify-center font-bold text-sm shadow-inner uppercase">
            {user.name.substring(0, 2)}
          </div>
        </div>

        {/* Logout Button */}
        <button
          onClick={logout}
          className="p-2 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-colors ml-2"
          title="Logout"
        >
          <MdLogout size={22} />
        </button>
      </div>
    </header>
  );
};

export default Navbar;
