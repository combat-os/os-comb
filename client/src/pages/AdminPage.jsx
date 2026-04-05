import { useEffect, useState } from 'react';
import { Activity, AlertTriangle, LogOut, Shield, Users, Search } from 'lucide-react';

import api from '../lib/api';
import { useAuth } from '../context/AuthContext';

const statusOptions = ['ACTIVE', 'COMPLETED', 'WARNING', 'FLAGGED'];

const AdminPage = () => {
  const { user, logout } = useAuth();

  const [overview, setOverview] = useState(null);
  const [activities, setActivities] = useState([]);
  const [q, setQ] = useState('');
  const [message, setMessage] = useState('');

  const fetchData = async (query = '') => {
    const [overviewRes, activityRes] = await Promise.all([
      api.get('/api/admin/overview'),
      api.get('/api/admin/activities', { params: query ? { q: query } : {} }),
    ]);
    setOverview(overviewRes.data);
    setActivities(activityRes.data.data);
  };

  useEffect(() => {
    fetchData().catch(() => setMessage('Gagal memuat dashboard admin.'));
  }, []);

  const onFilter = async (event) => {
    event.preventDefault();
    await fetchData(q);
  };

  const updateStatus = async (id, status) => {
    try {
      await api.patch(`/api/admin/activities/${id}/status`, { status });
      setMessage('Status log diperbarui.');
      await fetchData(q);
    } catch (_error) {
      setMessage('Gagal memperbarui status.');
    }
  };

  return (
    <div className="page-layout">
      <header className="topbar panel">
        <div>
          <p className="kicker">Mode Admin</p>
          <h2>{user?.name}</h2>
          <p className="muted">Monitoring operasional dan validasi aktivitas</p>
        </div>
        <button className="ghost" onClick={logout}>
          <LogOut size={16} /> Keluar
        </button>
      </header>

      <section className="grid-cards">
        <article className="stat-card panel">
          <Users size={18} />
          <p>Total Prajurit</p>
          <h3>{overview?.totalPrajurit ?? '-'}</h3>
        </article>
        <article className="stat-card panel">
          <Activity size={18} />
          <p>Total Aktivitas</p>
          <h3>{overview?.totalAktivitas ?? '-'}</h3>
        </article>
        <article className="stat-card panel">
          <Shield size={18} />
          <p>Aktivitas Aktif</p>
          <h3>{overview?.aktivitasAktif ?? '-'}</h3>
        </article>
        <article className="stat-card panel">
          <AlertTriangle size={18} />
          <p>Peringatan</p>
          <h3>{overview?.warningCount ?? '-'}</h3>
        </article>
      </section>

      <section className="panel">
        <form className="search-row" onSubmit={onFilter}>
          <div className="input-wrap">
            <Search size={16} />
            <input value={q} onChange={(event) => setQ(event.target.value)} placeholder="Cari nama, NRP, alasan, atau pos" />
          </div>
          <button type="submit">Cari</button>
        </form>

        {message ? <p className="info-text">{message}</p> : null}

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Prajurit</th>
                <th>Pos</th>
                <th>Alasan</th>
                <th>Status</th>
                <th>Waktu</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {activities.map((row) => (
                <tr key={row.id}>
                  <td>{row.user.name} ({row.user.nrp})</td>
                  <td>{row.post.name}</td>
                  <td>{row.reason}</td>
                  <td>{row.status}</td>
                  <td>{new Date(row.createdAt).toLocaleString('id-ID')}</td>
                  <td>
                    <select value={row.status} onChange={(event) => updateStatus(row.id, event.target.value)}>
                      {statusOptions.map((status) => (
                        <option key={status} value={status}>{status}</option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default AdminPage;
