import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  MdDashboard,
  MdPeople,
  MdHealing,
  MdDateRange,
  MdReceipt,
  MdLocalPharmacy,
  MdAccountCircle,
} from 'react-icons/md';

const Sidebar = () => {
  const { user } = useAuth();
  if (!user) return null;

  const role = user.role;

  const menuItems = [
    {
      name: 'Dashboard',
      path: '/dashboard',
      icon: <MdDashboard size={22} />,
      roles: ['Admin', 'Doctor', 'Patient', 'Receptionist'],
    },
    {
      name: 'Patients',
      path: '/patients',
      icon: <MdPeople size={22} />,
      roles: ['Admin', 'Doctor', 'Receptionist'],
    },
    {
      name: 'Doctors',
      path: '/doctors',
      icon: <MdHealing size={22} />,
      roles: ['Admin', 'Doctor', 'Receptionist'],
    },
    {
      name: 'Appointments',
      path: '/appointments',
      icon: <MdDateRange size={22} />,
      roles: ['Admin', 'Doctor', 'Patient', 'Receptionist'],
    },
    {
      name: 'Prescriptions',
      path: '/prescriptions',
      icon: <MdLocalPharmacy size={22} />,
      roles: ['Admin', 'Doctor', 'Patient'],
    },
    {
      name: 'Billing',
      path: '/billing',
      icon: <MdReceipt size={22} />,
      roles: ['Admin', 'Patient', 'Receptionist'],
    },
    {
      name: 'Profile',
      path: '/profile',
      icon: <MdAccountCircle size={22} />,
      roles: ['Admin', 'Doctor', 'Patient', 'Receptionist'],
    },
  ];

  const filteredItems = menuItems.filter((item) => item.roles.includes(role));

  return (
    <aside className="w-64 glass-nav min-h-screen text-slate-300 flex flex-col flex-shrink-0">
      <div className="p-6 border-b border-slate-800">
        <h2 className="text-xl font-bold tracking-wider text-teal-400">HMS CARE</h2>
        <p className="text-xs text-slate-500 uppercase tracking-widest mt-1">Medical Portal</p>
      </div>
      <nav className="flex-1 p-4 space-y-1">
        {filteredItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                isActive
                  ? 'bg-teal-700/20 text-teal-400 border-l-4 border-teal-500 font-medium'
                  : 'hover:bg-slate-800/50 hover:text-white text-slate-400'
              }`
            }
          >
            {item.icon}
            <span>{item.name}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
};

export default Sidebar;
