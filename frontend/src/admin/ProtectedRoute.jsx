
import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';

const ProtectedRoute = () => {
    // Simple check for token existence. 
    // Ideally, verify token validity or expiry here, but existence is a good first step.
    const token = localStorage.getItem('userToken');

    return token ? <Outlet /> : <Navigate to="/admin/login" />;
};

export default ProtectedRoute;
