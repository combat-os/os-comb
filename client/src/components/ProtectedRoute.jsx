import { Navigate, Outlet } from 'react-router-dom';

import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ allowRoles }) => {
  const { ready, isAuthenticated, user } = useAuth();

  if (!ready) {
    return <div className="screen-center">Memuat sesi...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowRoles && !allowRoles.includes(user.role)) {
    if (user.role === 'ADMIN' || user.role === 'SUPER_ADMIN') {
      return <Navigate to="/admin" replace />;
    }
    return <Navigate to="/prajurit" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
