import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout/Layout';
import { Patients } from './pages/Patients';
import { AIDetection } from './pages/AIDetection';
import { Appointments } from './pages/Appointments';
import { Reports } from './pages/Reports';
import { Doctors } from './pages/Doctors';
import { Login } from './pages/Login';
import { Landing } from './pages/Landing';
import { Profile } from './pages/Profile';
import { About } from './pages/About';
import { Contact } from './pages/Contact';
import { Privacy } from './pages/Privacy';

import { ProtectedRoute } from './components/Auth/ProtectedRoute';
import { AdminDashboard } from './pages/dashboards/AdminDashboard';
import { DoctorDashboard } from './pages/dashboards/DoctorDashboard';
import { PatientDashboard } from './pages/dashboards/PatientDashboard';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userRole, setUserRole] = useState(null);
  const [authUser, setAuthUser] = useState(null);

  const handleLogin = (role, userData = null) => {
    setUserRole(role);
    setAuthUser(userData);
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setUserRole(null);
    setAuthUser(null);
  };

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={
          !isAuthenticated ? <Login onLogin={handleLogin} /> : <Navigate to={`/${userRole}`} replace />
        } />

        {/* Administrator Routes */}
        <Route path="/admin" element={<ProtectedRoute isAuthenticated={isAuthenticated} userRole={userRole} allowedRole="admin" />}>
          <Route element={<Layout userRole={userRole} onLogout={handleLogout} />}>
            <Route index element={<AdminDashboard />} />
            <Route path="doctors" element={<Doctors />} />
            <Route path="add-doctor" element={<Doctors />} />
            <Route path="update-doctor" element={<Doctors />} />
            <Route path="patients" element={<Patients />} />
            <Route path="appointments" element={<Appointments />} />
            <Route path="reports" element={<Reports />} />
            <Route path="profile" element={<Profile userRole={userRole} authUser={authUser} />} />
          </Route>
        </Route>

        {/* Doctor Routes */}
        <Route path="/doctor" element={<ProtectedRoute isAuthenticated={isAuthenticated} userRole={userRole} allowedRole="doctor" />}>
          <Route element={<Layout userRole={userRole} onLogout={handleLogout} />}>
            <Route index element={<DoctorDashboard />} />
            <Route path="patients" element={<Patients />} />
            <Route path="ai-detection" element={<AIDetection />} />
            <Route path="appointments" element={<Appointments />} />
            <Route path="reports" element={<Reports />} />
            <Route path="profile" element={<Profile userRole={userRole} authUser={authUser} />} />
          </Route>
        </Route>

        {/* Patient Routes */}
        <Route path="/patient" element={<ProtectedRoute isAuthenticated={isAuthenticated} userRole={userRole} allowedRole="patient" />}>
          <Route element={<Layout userRole={userRole} onLogout={handleLogout} />}>
            <Route index element={<PatientDashboard authUser={authUser} />} />
            <Route path="appointments" element={<Appointments />} />
            <Route path="reports" element={<Reports />} />
            <Route path="profile" element={<Profile userRole={userRole} authUser={authUser} />} />
          </Route>
        </Route>

        {/* Public Standalone Pages */}
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/privacy" element={<Privacy />} />

        {/* Fallbacks */}
        <Route path="/" element={!isAuthenticated ? <Landing onLogin={handleLogin} /> : <Navigate to={`/${userRole}`} replace />} />
        <Route path="*" element={<Navigate to={isAuthenticated ? `/${userRole}` : "/"} replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
