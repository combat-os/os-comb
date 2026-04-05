import { useEffect, useMemo, useState } from 'react';
import { LogOut, QrCode, Navigation, Camera, Clock3 } from 'lucide-react';

import api from '../lib/api';
import { useAuth } from '../context/AuthContext';

const PrajuritPage = () => {
  const { user, logout } = useAuth();

  const [posts, setPosts] = useState([]);
  const [statusData, setStatusData] = useState({ status: 'DI_DALAM', activeExit: null });
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState('');

  const [form, setForm] = useState({
    postCode: 'POS-01',
    reason: '',
    durationMin: 120,
    latitude: '',
    longitude: '',
  });

  const statusLabel = useMemo(() => (statusData.status === 'DI_LUAR' ? 'Di Luar' : 'Di Dalam'), [statusData.status]);

  const fetchAll = async () => {
    const [postsRes, statusRes, historyRes] = await Promise.all([
      api.get('/api/reference/posts'),
      api.get('/api/prajurit/status'),
      api.get('/api/prajurit/history'),
    ]);

    setPosts(postsRes.data.data);
    setStatusData(statusRes.data);
    setHistory(historyRes.data.data);
  };

  useEffect(() => {
    fetchAll().catch(() => setMessage('Gagal memuat data prajurit.'));
  }, []);

  useEffect(() => {
    return () => {
      if (photoPreview) {
        URL.revokeObjectURL(photoPreview);
      }
    };
  }, [photoPreview]);

  const extractErrorMessage = (err, fallback) => {
    const backendData = err?.response?.data;
    if (backendData?.data?.distanceMeters && backendData?.data?.maxRadiusMeters) {
      return `${backendData.message} (${backendData.data.distanceMeters}m dari pos, maks ${backendData.data.maxRadiusMeters}m)`;
    }
    return backendData?.message || fallback;
  };

  const getCurrentLocation = async () => {
    if (!navigator.geolocation) {
      throw new Error('Geolocation tidak didukung browser ini.');
    }

    const position = await new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(resolve, reject, {
        enableHighAccuracy: true,
        timeout: 10000,
      });
    });

    const latitude = Number(position.coords.latitude.toFixed(6));
    const longitude = Number(position.coords.longitude.toFixed(6));

    setForm((prev) => ({ ...prev, latitude, longitude }));
    return { latitude, longitude };
  };

  const uploadPhoto = async () => {
    if (!photoFile) {
      return '';
    }

    const formData = new FormData();
    formData.append('photo', photoFile);
    const { data } = await api.post('/api/uploads/photo', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });

    return data?.data?.url || '';
  };

  const onTakeLocation = async () => {
    try {
      setMessage('Mengambil koordinat GPS...');
      await getCurrentLocation();
      setMessage('Koordinat GPS berhasil diambil.');
    } catch (error) {
      setMessage(error?.message || 'Gagal mengambil GPS.');
    }
  };

  const handleExit = async () => {
    setLoading(true);
    setMessage('');
    try {
      const geo = await getCurrentLocation();
      const uploadedPhotoUrl = await uploadPhoto();

      const payload = {
        ...form,
        durationMin: Number(form.durationMin),
        latitude: geo.latitude,
        longitude: geo.longitude,
        photoUrl: uploadedPhotoUrl,
      };
      const { data } = await api.post('/api/prajurit/exit', payload);
      setMessage(data.message);
      setForm((prev) => ({ ...prev, reason: '' }));
      setPhotoFile(null);
      setPhotoPreview('');
      await fetchAll();
    } catch (err) {
      setMessage(extractErrorMessage(err, 'Gagal kirim laporan keluar.'));
    } finally {
      setLoading(false);
    }
  };

  const handleEntry = async () => {
    setLoading(true);
    setMessage('');
    try {
      const geo = await getCurrentLocation();
      const uploadedPhotoUrl = await uploadPhoto();

      const payload = {
        postCode: form.postCode,
        latitude: geo.latitude,
        longitude: geo.longitude,
        photoUrl: uploadedPhotoUrl,
      };
      const { data } = await api.post('/api/prajurit/entry', payload);
      setMessage(data.message);
      setPhotoFile(null);
      setPhotoPreview('');
      await fetchAll();
    } catch (err) {
      setMessage(extractErrorMessage(err, 'Gagal konfirmasi masuk.'));
    } finally {
      setLoading(false);
    }
  };

  const onPhotoChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) {
      if (photoPreview) {
        URL.revokeObjectURL(photoPreview);
      }
      setPhotoFile(null);
      setPhotoPreview('');
      return;
    }

    if (photoPreview) {
      URL.revokeObjectURL(photoPreview);
    }
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  return (
    <div className="page-layout">
      <header className="topbar panel">
        <div>
          <p className="kicker">Mode Prajurit</p>
          <h2>{user?.rank} {user?.name}</h2>
          <p className="muted">NRP {user?.nrp} | Status: {statusLabel}</p>
        </div>
        <button className="ghost" onClick={logout}>
          <LogOut size={16} /> Keluar
        </button>
      </header>

      <div className="grid-two">
        <section className="panel">
          <h3 className="section-title"><QrCode size={18} /> Aksi QR Pos</h3>

          <label>Pos</label>
          <select value={form.postCode} onChange={(event) => setForm({ ...form, postCode: event.target.value })}>
            {posts.map((post) => (
              <option key={post.id} value={post.code}>{post.code} - {post.name}</option>
            ))}
          </select>

          <label>Tujuan / Alasan Keluar</label>
          <textarea
            value={form.reason}
            onChange={(event) => setForm({ ...form, reason: event.target.value })}
            placeholder="Contoh: Patroli sektor utara"
          />

          <div className="grid-inline">
            <div>
              <label>Durasi (menit)</label>
              <input
                type="number"
                min="10"
                value={form.durationMin}
                onChange={(event) => setForm({ ...form, durationMin: event.target.value })}
              />
            </div>
            <div>
              <label>Bukti Foto</label>
              <input type="file" accept="image/png,image/jpeg,image/webp" onChange={onPhotoChange} />
            </div>
          </div>

          {photoPreview ? (
            <div className="panel" style={{ marginBottom: '0.8rem' }}>
              <img
                src={photoPreview}
                alt="Preview bukti"
                style={{ width: '100%', maxHeight: '220px', objectFit: 'cover', borderRadius: '0.7rem' }}
              />
            </div>
          ) : null}

          <div className="grid-inline">
            <div>
              <label><Navigation size={14} /> Latitude</label>
              <input
                type="number"
                value={form.latitude}
                onChange={(event) => setForm({ ...form, latitude: event.target.value })}
              />
            </div>
            <div>
              <label><Navigation size={14} /> Longitude</label>
              <input
                type="number"
                value={form.longitude}
                onChange={(event) => setForm({ ...form, longitude: event.target.value })}
              />
            </div>
          </div>

          <div className="action-row" style={{ marginBottom: '0.8rem' }}>
            <button className="alt" type="button" onClick={onTakeLocation} disabled={loading}>
              Ambil Lokasi GPS Sekarang
            </button>
          </div>

          <div className="action-row">
            <button disabled={loading || !form.reason.trim() || statusData.status === 'DI_LUAR'} onClick={handleExit}>
              {loading ? 'Memproses...' : 'Scan QR Keluar'}
            </button>
            <button className="alt" disabled={loading || statusData.status === 'DI_DALAM'} onClick={handleEntry}>
              {loading ? 'Memproses...' : 'Scan QR Masuk'}
            </button>
          </div>

          {message ? <p className="info-text">{message}</p> : null}
        </section>

        <section className="panel">
          <h3 className="section-title"><Clock3 size={18} /> Riwayat Terbaru</h3>
          <div className="history-list">
            {history.length === 0 ? <p className="muted">Belum ada riwayat.</p> : null}
            {history.map((row) => (
              <article key={row.id} className="history-item">
                <div>
                  <p className="history-head">{row.type} | {row.status}</p>
                  <p className="muted">{row.post.name} | {new Date(row.createdAt).toLocaleString('id-ID')}</p>
                  <p className="muted">Alasan: {row.reason}</p>
                </div>
                <div className="history-meta">
                  <Camera size={14} />
                  <span>{row.photoUrl ? 'Ada bukti' : 'Tanpa foto'}</span>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export default PrajuritPage;
