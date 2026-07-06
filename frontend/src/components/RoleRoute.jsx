import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const RoleRoute = ({ children, allowedRoles }) => {
  const { user } = useAuth();

  if (!user || !allowedRoles.includes(user.role)) {
    // Redirect unauthorized users to dashboard as a safe fallback
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

export default RoleRoute;
//
