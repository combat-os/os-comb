import { Navigate, Route, Routes } from 'react-router-dom';

import ProtectedRoute from './components/ProtectedRoute';
import { useAuth } from './context/AuthContext';
import AdminPage from './pages/AdminPage';
import LoginPage from './pages/LoginPage';
import NotFoundPage from './pages/NotFoundPage';
import PrajuritPage from './pages/PrajuritPage';


function getRedirect(role) {
  if (role === 'ADMIN' || role === 'SUPER_ADMIN') return '/admin';
  return '/prajurit';
}

function App() {
  const { ready, user } = useAuth();

  if (!ready) {
    return <div className="screen-center">Memuat aplikasi...</div>;
  }

  return (
    <Routes>
      <Route path="/" element={<Navigate to={getRedirect(user?.role)} replace />} />
      <Route path="/login" element={<LoginPage />} />

      <Route element={<ProtectedRoute allowRoles={['PRAJURIT']} />}>
        <Route path="/prajurit" element={<PrajuritPage />} />
      </Route>

      <Route element={<ProtectedRoute allowRoles={['ADMIN', 'SUPER_ADMIN']} />}>
        <Route path="/admin" element={<AdminPage />} />
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default App;
