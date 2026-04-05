import { Navigate, Route, Routes } from 'react-router-dom';

import ProtectedRoute from './components/ProtectedRoute';
import { useAuth } from './context/AuthContext';
import AdminPage from './pages/AdminPage';
import LoginPage from './pages/LoginPage';
import NotFoundPage from './pages/NotFoundPage';
import PrajuritPage from './pages/PrajuritPage';

function App() {
  const { ready, user } = useAuth();

  if (!ready) {
    return <div className="screen-center">Memuat aplikasi...</div>;
  }

  return (
    <Routes>
      <Route path="/" element={<Navigate to={user?.role === 'ADMIN' ? '/admin' : '/prajurit'} replace />} />
      <Route path="/login" element={<LoginPage />} />

      <Route element={<ProtectedRoute allowRoles={['PRAJURIT']} />}>
        <Route path="/prajurit" element={<PrajuritPage />} />
      </Route>

      <Route element={<ProtectedRoute allowRoles={['ADMIN']} />}>
        <Route path="/admin" element={<AdminPage />} />
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default App;
