import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Shield, UserRound } from 'lucide-react';

import api from '../lib/api';
import { useAuth } from '../context/AuthContext';

const LoginPage = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [nrp, setNrp] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const onSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      const { data } = await api.post('/api/auth/login', { nrp, password });
      console.log('[LoginPage] Login berhasil, respons:', data);
      login(data);
      navigate(data.user.role === 'ADMIN' ? '/admin' : '/prajurit', { replace: true });
    } catch (err) {
      console.error('[LoginPage] Login gagal:', err);
      setError(err?.response?.data?.message || 'Login gagal.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-layout">
      <section className="login-hero panel">
        <p className="kicker">OS Combat Platform</p>
        <h1>Kontrol Keluar Masuk Personel dalam Satu Sistem</h1>
        <p className="muted">
          Gunakan akun admin atau prajurit untuk masuk. Platform ini menggabungkan alur scan,
          pelaporan, dan monitoring operasional lapangan.
        </p>
        <div className="credential-box">
          <p>Akun seed:</p>
          <p>Admin: admin01 / admin123</p>
          <p>Prajurit: 01 / 123</p>
        </div>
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
            />
          </div>

          {error ? <p className="error-text">{error}</p> : null}

          <button type="submit" disabled={loading}>
            {loading ? 'Memproses...' : 'Masuk Sistem'}
          </button>
        </form>
      </section>
    </div>
  );
};

export default LoginPage;
