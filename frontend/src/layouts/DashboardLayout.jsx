import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';

const DashboardLayout = () => {
  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
      {/* Sidebar navigation component */}
      <Sidebar />
      
      {/* Main panel */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header toolbar */}
        <Navbar />
        
        {/* Dynamic sub-page container */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8 bg-slate-50/50 dark:bg-slate-950/20">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
