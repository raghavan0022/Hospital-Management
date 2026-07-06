import React from 'react';

const Spinner = ({ fullScreen }) => {
  return (
    <div className={`flex items-center justify-center ${fullScreen ? 'h-screen w-screen bg-slate-50 dark:bg-slate-950' : 'h-full w-full p-8'}`}>
      <div className="relative">
        <div className="h-12 w-12 rounded-full border-4 border-teal-200 border-t-teal-600 animate-spin"></div>
        <div className="absolute inset-0 h-12 w-12 rounded-full border-4 border-transparent border-b-teal-400 animate-pulse"></div>
      </div>
    </div>
  );
};

export default Spinner;
