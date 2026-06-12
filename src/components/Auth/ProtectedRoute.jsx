import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';

export const ProtectedRoute = ({ isAuthenticated, userRole, allowedRole }) => {
  if (!isAuthenticated) {
    // User is not authenticated
    return <Navigate to="/login" replace />;
  }

  if (allowedRole && userRole !== allowedRole) {
    // User does not have the required role; bounce them to their native dashboard
    return <Navigate to={`/${userRole}`} replace />;
  }

  // Render the child routes
  return <Outlet />;
};
