import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import ProtectedRoute from './components/ProtectedRoute';
import RoleRoute from './components/RoleRoute';

// Layout
import DashboardLayout from './layouts/DashboardLayout';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Dashboard from './pages/Dashboard';
import Patients from './pages/Patients';
import PatientDetail from './pages/PatientDetail';
import Doctors from './pages/Doctors';
import Appointments from './pages/Appointments';
import Prescriptions from './pages/Prescriptions';
import Billing from './pages/Billing';
import Profile from './pages/Profile';

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Public authentication routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password/:token" element={<ResetPassword />} />

            {/* Protected dashboard portal routes */}
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              {/* Default page redirects to dashboard */}
              <Route index element={<Navigate to="/dashboard" replace />} />
              
              <Route path="dashboard" element={<Dashboard />} />
              
              {/* Patients catalog (Restricted to non-patients) */}
              <Route
                path="patients"
                element={
                  <RoleRoute allowedRoles={['Admin', 'Doctor', 'Receptionist']}>
                    <Patients />
                  </RoleRoute>
                }
              />
              <Route path="patients/:id" element={<PatientDetail />} />
              
              {/* Doctors catalog (Restricted to non-patients) */}
              <Route
                path="doctors"
                element={
                  <RoleRoute allowedRoles={['Admin', 'Doctor', 'Receptionist']}>
                    <Doctors />
                  </RoleRoute>
                }
              />

              <Route path="appointments" element={<Appointments />} />
              
              {/* Prescriptions index (Restricted to Admin, Doctor, and Patients) */}
              <Route
                path="prescriptions"
                element={
                  <RoleRoute allowedRoles={['Admin', 'Doctor', 'Patient']}>
                    <Prescriptions />
                  </RoleRoute>
                }
              />
              
              {/* Billing index (Restricted to Admin, Patients, and Receptionists) */}
              <Route
                path="billing"
                element={
                  <RoleRoute allowedRoles={['Admin', 'Patient', 'Receptionist']}>
                    <Billing />
                  </RoleRoute>
                }
              />
              
              <Route path="profile" element={<Profile />} />
            </Route>

            {/* Catch-all fallback redirect */}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
