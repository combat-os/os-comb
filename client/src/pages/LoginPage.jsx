import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Shield, UserRound } from 'lucide-react';
import Toast from '../components/Toast';

import api from '../lib/api';
import { useAuth } from '../context/AuthContext';

const LoginPage = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [nrp, setNrp] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState({ message: '', type: 'info' });

  const onSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      const { data } = await api.post('/auth/login', { nrp, password });
      login(data);
      setToast({ message: 'Login berhasil!', type: 'success' });
      setTimeout(() => setToast({ message: '', type: 'info' }), 1500);
      // Gunakan getRedirect agar konsisten dengan App.jsx
      const getRedirect = (role) => {
        if (role === 'ADMIN' || role === 'SUPER_ADMIN') return '/admin';
        return '/prajurit';
      };
      setTimeout(() => {
        navigate(getRedirect(data.user.role), { replace: true });
      }, 1200);
    } catch (err) {
      setError(err?.response?.data?.message || 'Login gagal.');
      setToast({ message: err?.response?.data?.message || 'Login gagal.', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-layout">
      <Toast message={toast.message} type={toast.type} onClose={() => setToast({ message: '', type: 'info' })} />
      <section className="login-hero panel">
        <p className="kicker">OS Combat Platform</p>
        <h1>Kontrol Keluar Masuk Personel dalam Satu Sistem</h1>
        <p className="muted">
          Gunakan akun admin atau prajurit untuk masuk. Platform ini menggabungkan alur scan,
          pelaporan, dan monitoring operasional lapangan.
        </p>
        {import.meta.env.MODE === 'development' && (
          <div className="credential-box">
            <p>Akun seed:</p>
            <p>Admin: admin01 / admin123</p>
            <p>Prajurit: 01 / 123</p>
          </div>
        )}
      </section>

      <section className="panel login-card">
        <div className="brand-row">
          <Shield size={22} />
          <span>Secure Access</span>
        </div>

        <form onSubmit={onSubmit} className="form-stack">
          <label htmlFor="nrp">NRP</label>
          <div className="input-wrap">
            <UserRound size={17} />
            <input
              id="nrp"
              type="text"
              value={nrp}
              onChange={(event) => setNrp(event.target.value)}
              placeholder="Masukkan NRP"
              disabled={loading}
            />
          </div>

          <label htmlFor="password">Password</label>
          <div className="input-wrap">
            <Lock size={17} />
            <input
              id="password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Masukkan password"
              disabled={loading}
            />
          </div>

          {error ? <p className="error-text">{error}</p> : null}

          <button type="submit" disabled={loading} style={{ position: 'relative' }}>
            {loading ? (
              <span>
                <span className="spinner" style={{ marginRight: 8, width: 16, height: 16, border: '2px solid #fff', borderTop: '2px solid #888', borderRadius: '50%', display: 'inline-block', animation: 'spin 1s linear infinite', verticalAlign: 'middle' }} />
                Memproses...
              </span>
            ) : 'Masuk Sistem'}
          </button>
        </form>
      </section>
      <style>{`
        @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
        .toast { background: #222; color: #fff; padding: 12px 18px; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.15); font-size: 15px; display: flex; align-items: center; }
        .toast-success { background: #2ecc40; color: #fff; }
        .toast-error { background: #e74c3c; color: #fff; }
        .toast-info { background: #222; color: #fff; }
        .spinner { border: 2px solid #fff; border-top: 2px solid #888; border-radius: 50%; width: 16px; height: 16px; display: inline-block; animation: spin 1s linear infinite; }
      `}</style>
    </div>
  );
};

export default LoginPage;
