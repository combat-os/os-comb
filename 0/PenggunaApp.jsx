    const ExitForm = () => (
      <div className="min-h-screen bg-slate-950 text-white flex flex-col animate-in slide-in-from-right-6 duration-500 pb-32">
        <header className="p-6 border-b border-slate-900 bg-slate-950/80 backdrop-blur-xl sticky top-0 z-50 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-emerald-600 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-900/20">
              <CheckCircle2 size={24} />
            </div>
            <div>
              <h2 className="font-black text-xl leading-none uppercase tracking-tight">{formData.posId}</h2>
              <p className="text-slate-500 text-[10px] font-black mt-1 uppercase tracking-widest">Identitas Pos Terverifikasi</p>
            </div>
          </div>
        </header>
        <div className="px-4 sm:px-6 lg:px-8 pt-4">
          <FlowProgress step={currentStep} />
        </div>
        <main className="p-4 sm:p-6 lg:p-8 space-y-8 overflow-y-auto max-w-4xl w-full mx-auto">
          {/* Info Otomatis */}
          <section className="bg-slate-900/50 border border-slate-800 rounded-2xl p-5 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <MapPin className="text-emerald-500" size={24} />
              <div>
                <p className="text-white text-[11px] font-black uppercase tracking-wider">Koordinat GPS</p>
                <p className="text-slate-500 text-[10px] font-mono mt-1">{formData.location || 'Mengambil data...'}</p>
              </div>
            </div>
            <div className="bg-emerald-500/10 text-emerald-500 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-tighter">Valid</div>
          </section>
          {/* Input Manual */}
          <section className="space-y-4">
            <label className="block text-slate-500 text-[10px] font-black uppercase tracking-[0.2em]">Tujuan / Alasan Keluar</label>
            <textarea 
              placeholder="Tuliskan tujuan (Contoh: Patroli Rutin Sektor B)"
              className="w-full bg-slate-900 border-2 border-slate-800 text-white rounded-2xl py-4 px-4 h-32 focus:border-emerald-600 focus:outline-none placeholder:text-slate-700 text-sm font-bold"
              value={formData.tujuan}
              onChange={(e) => setFormData({...formData, tujuan: e.target.value})}
            />
            <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest">
              <span className={tujuanLength >= 8 ? 'text-emerald-500' : 'text-amber-500'}>{tujuanLength >= 8 ? 'Deskripsi cukup jelas' : 'Minimal 8 karakter'}</span>
              <span className="text-slate-600">{tujuanLength}/120</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {['2 Jam', '6 Jam', '12 Jam', 'Dinas Luar'].map((t) => (
                <button
                  key={t}
                  onClick={() => setFormData({...formData, durasi: t})}
                  className={`py-3 rounded-xl text-xs font-black uppercase tracking-tighter border-2 transition-all ${formData.durasi === t ? 'bg-emerald-600 border-emerald-500 text-white shadow-lg' : 'bg-slate-900 border-slate-800 text-slate-500'}`}
                >
                  {t}
                </button>
              ))}
            </div>
          </section>
          {/* Bukti Foto */}
          <section className="space-y-4">
            <label className="block text-slate-500 text-[10px] font-black uppercase tracking-[0.2em]">Bukti Visual (Wajib)</label>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
              onChange={handlePhotoUpload}
            />
            <div 
              onClick={() => !photoUploading && fileInputRef.current?.click()}
              className={`w-full aspect-video rounded-3xl border-2 border-dashed flex flex-col items-center justify-center gap-3 cursor-pointer active:scale-95 transition-all ${formData.photo ? 'border-emerald-500 bg-emerald-500/5' : 'border-slate-800 bg-slate-900'}`}
            >
              {photoUploading ? (
                <div className="text-center animate-pulse">
                  <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-3">
                    <RefreshCcw size={28} className="animate-spin text-emerald-400" />
                  </div>
                  <span className="text-emerald-500 font-black uppercase tracking-widest text-xs">Mengunggah Foto...</span>
                </div>
              ) : formData.photo ? (
                <div className="text-center animate-in zoom-in-95">
                  {photoPreview ? (
                    <img src={photoPreview} alt="Preview foto bukti" className="w-32 h-32 object-cover rounded-2xl border border-emerald-500/30 mx-auto mb-3" />
                  ) : (
                    <div className="w-16 h-16 bg-emerald-600 rounded-full flex items-center justify-center mx-auto mb-3 shadow-xl shadow-emerald-900/40">
                      <Camera size={28} />
                    </div>
                  )}
                  <span className="text-emerald-500 font-black uppercase tracking-widest text-xs">Foto Terambil</span>
                </div>
              ) : (
                <div className="text-center opacity-40">
                  <Camera size={44} className="mx-auto mb-2" />
                  <span className="font-black uppercase tracking-widest text-[10px]">Ambil Foto Sekarang</span>
                </div>
              )}
            </div>
            <p className="text-[10px] text-slate-500 uppercase tracking-widest">Format: JPG/PNG/WEBP. Maksimal sesuai kebijakan server.</p>
          </section>
        </main>
        <footer className="fixed bottom-0 left-0 right-0 p-4 sm:p-6 bg-slate-950/90 backdrop-blur-2xl border-t border-slate-900 z-50">
          <div className="max-w-4xl mx-auto">
            <Button 
              disabled={!isFormReady || loading} 
              onClick={handleFinalSubmit}
              icon={ArrowRight}
            >
              {loading ? 'MEMPROSES DATA...' : 'KIRIM LAPORAN'}
            </Button>
            {!isFormReady && (
              <p className="text-[10px] text-slate-500 mt-2 text-center uppercase tracking-widest">
                Lengkapi tujuan dan foto bukti untuk melanjutkan.
              </p>
            )}
          </div>
        </footer>
      </div>
    );

    const Success = () => (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-8 text-center animate-in zoom-in-95 duration-500">
        <FlowProgress step={currentStep} />
        <div className="relative mb-8">
          <div className="w-32 h-32 bg-emerald-600 rounded-full flex items-center justify-center shadow-[0_0_60px_-5px_rgba(16,185,129,0.7)] relative z-10">
            <CheckCircle2 size={64} className="text-white" />
          </div>
          <div className="absolute inset-0 bg-emerald-500/20 rounded-full animate-ping" />
        </div>
        <h1 className="text-4xl font-black text-white uppercase tracking-tighter mb-2">BERHASIL TERKIRIM</h1>
        <p className="text-slate-500 font-bold text-[10px] uppercase tracking-[0.3em] mb-12">DATA TELAH TERSEDIA DI DASHBOARD ADMIN</p>
        <div className="w-full bg-slate-900 border border-slate-800 rounded-[2.5rem] p-8 text-left space-y-6 mb-12 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-5">
            <Database size={100} />
          </div>
          <div className="space-y-1">
            <p className="text-slate-500 text-[9px] font-black uppercase tracking-[0.2em]">Prajurit / NRP</p>
            <p className="text-lg font-black text-white">{user?.name} / {user?.nrp}</p>
          </div>
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-1">
              <p className="text-slate-500 text-[9px] font-black uppercase tracking-[0.2em]">Pos Pengawas</p>
              <p className="text-xs font-bold text-white uppercase">{formData.posId}</p>
            </div>
            <div className="space-y-1">
              <p className="text-slate-500 text-[9px] font-black uppercase tracking-[0.2em]">Waktu Selesai</p>
              <p className="text-xs font-bold text-white font-mono">{formData.timestamp}</p>
            </div>
          </div>
          <div className="pt-4 border-t border-slate-800 space-y-1">
            <p className="text-slate-500 text-[9px] font-black uppercase tracking-[0.2em]">Tujuan Keluar</p>
            <p className="text-xs font-bold text-slate-300 italic">"{formData.tujuan}"</p>
          </div>
          <div className="pt-4 border-t border-slate-800 space-y-2">
            <p className="text-slate-500 text-[9px] font-black uppercase tracking-[0.2em]">Update Aktivitas Terakhir</p>
            {historyRows.length === 0 ? (
              <p className="text-xs text-slate-500">Riwayat belum tersedia.</p>
            ) : (
              <p className="text-xs text-slate-300">
                {historyRows[0]?.post?.name || historyRows[0]?.post?.code || 'Pos'} • {historyRows[0]?.status || '-'}
              </p>
            )}
          </div>
        </div>
        <Button onClick={() => {
          setFormData({posId: 'POS-01 ALPHA', tujuan: '', durasi: '2 Jam', photo: null, location: null, timestamp: null});
          setPhotoPreview('');
          setScreen('HOME');
        }} variant="outline">KEMBALI KE BERANDA</Button>
      </div>
    );

    const HistoryScreen = () => (
      <div className="min-h-screen bg-slate-950 text-white flex flex-col animate-in slide-in-from-bottom-6">
        <header className="p-6 flex items-center gap-4 border-b border-slate-900 bg-slate-950/80 backdrop-blur-xl sticky top-0 z-50">
          <button onClick={() => setScreen('HOME')} aria-label="Kembali ke beranda" className="p-2 bg-white/10 rounded-xl backdrop-blur-md">
            <ChevronLeft className="text-white" />
          </button>
          <h2 className="font-black text-lg uppercase tracking-widest ml-2">Riwayat Aktivitas</h2>
        </header>
        <main className="flex-1 p-4 sm:p-8 max-w-3xl mx-auto w-full">
          <div className="mb-6 flex flex-col sm:flex-row gap-3 items-center justify-between">
            <div className="flex gap-2 items-center">
              <select
                className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-white"
                value={historyFilter.status}
                onChange={e => setHistoryFilter(f => ({ ...f, status: e.target.value }))}
              >
                <option value="ALL">Semua Status</option>
                <option value="ACTIVE">Aktif</option>
                <option value="COMPLETED">Selesai</option>
                <option value="WARNING">Warning</option>
                <option value="FLAGGED">Flagged</option>
              </select>
              <input
                type="date"
                className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-white"
                value={historyFilter.date}
                onChange={e => setHistoryFilter(f => ({ ...f, date: e.target.value }))}
                max={new Date().toISOString().slice(0, 10)}
              />
            </div>
            <span className="text-[10px] text-emerald-400 font-black uppercase tracking-widest">{historyLoading ? 'Memuat...' : `${historyRows.length} data`}</span>
          </div>
          {historyRows.length === 0 ? (
            <p className="text-xs text-slate-500">Tidak ada data riwayat sesuai filter.</p>
          ) : (
            <div className="space-y-3">
              {historyRows.map((row) => (
                <div key={row.id} className="p-4 rounded-xl border border-slate-800 bg-slate-950/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-black text-white">{row.post?.name || row.post?.code || 'Pos'}</p>
                    <p className="text-[10px] text-slate-500">{row.reason || '-'} • {new Date(row.createdAt).toLocaleString('id-ID')}</p>
                    <p className="text-[10px] text-slate-600">Durasi: {row.durationMin} menit</p>
                    {row.photoUrl && <a href={row.photoUrl} target="_blank" rel="noopener noreferrer" className="text-emerald-400 underline text-[10px]">Lihat Foto</a>}
                  </div>
                  <span className={`text-[9px] px-2 py-1 rounded-lg border font-black uppercase ${row.status === 'COMPLETED' ? 'border-emerald-500/20 text-emerald-400 bg-emerald-500/10' : row.status === 'ACTIVE' ? 'border-blue-500/20 text-blue-300 bg-blue-500/10' : row.status === 'WARNING' ? 'border-amber-500/20 text-amber-300 bg-amber-500/10' : 'border-rose-500/20 text-rose-300 bg-rose-500/10'}`}>
                    {row.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    );
  const ScanScreen = () => {
    useEffect(() => {
      const timer = setTimeout(handleScanSuccess, 2000);
      return () => clearTimeout(timer);
    }, []);

    return (
      <div className="min-h-screen bg-black flex flex-col relative overflow-hidden">
        <div className="absolute inset-0 bg-slate-900/40" style={{backgroundImage: 'linear-gradient(rgba(16,185,129,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(16,185,129,0.05) 1px, transparent 1px)', backgroundSize: '20px 20px'}}></div>
        <header className="relative z-10 p-6 flex items-center gap-4">
          <button onClick={() => setScreen('HOME')} aria-label="Kembali ke beranda" className="p-2 bg-white/10 rounded-xl backdrop-blur-md">
            <ChevronLeft className="text-white" />
          </button>
          <span className="text-white font-black uppercase tracking-[0.2em] text-xs">Mendeteksi QR Pos</span>
        </header>
        <div className="relative z-10 px-6">
          <FlowProgress step={currentStep} />
        </div>
        <div className="flex-1 flex flex-col items-center justify-center relative z-10">
          <div className="relative w-72 h-72">
            <div className="absolute -top-4 -left-4 w-12 h-12 border-t-4 border-l-4 border-emerald-500 rounded-tl-2xl" />
            <div className="absolute -top-4 -right-4 w-12 h-12 border-t-4 border-r-4 border-emerald-500 rounded-tr-2xl" />
            <div className="absolute -bottom-4 -left-4 w-12 h-12 border-b-4 border-l-4 border-emerald-500 rounded-bl-2xl" />
            <div className="absolute -bottom-4 -right-4 w-12 h-12 border-b-4 border-r-4 border-emerald-500 rounded-br-2xl" />
            <div className="w-full h-full bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center">
              <Scan size={100} className="text-emerald-500/20" />
            </div>
            <div className="absolute top-0 left-0 w-full h-1 bg-emerald-400 shadow-[0_0_30px_rgba(52,211,153,0.8)] animate-[scanning_2.5s_infinite]" />
          </div>
          <div className="mt-12 text-center text-white px-8">
            <p className="font-black text-sm uppercase tracking-widest mb-2">Pencarian Otomatis...</p>
            <p className="text-slate-500 text-[10px] font-bold">POS AKAN DIKENALI SETELAH VALIDASI QR BERHASIL</p>
          </div>
        </div>
      </div>
    );
  };
import React, { useState, useEffect, useRef } from 'react';
import { 
  Shield, 
  Camera, 
  MapPin, 
  CheckCircle2, 
  Scan, 
  ArrowRight, 
  LogOut, 
  Clock,
  User,
  ChevronLeft,
  RefreshCcw,
  Lock,
  Navigation,
  Database
} from 'lucide-react';
import Button from './components/Button.jsx';
import InputField from './components/InputField.jsx';
import FlowProgress from './components/FlowProgress.jsx';
import Toast from './components/Toast.jsx';

const API_BASE = 'http://localhost:4001';


export default function PenggunaApp() {
  // --- STATE & LOGIC (copy dari pengguna.html) ---
  const [screen, setScreen] = useState('LOGIN'); 
  const [loading, setLoading] = useState(false);
  const {
    user, setUser,
    token, setToken,
    toast, setToast,
    toastQueue, setToastQueue,
    historyRows, setHistoryRows,
    historyLoading, setHistoryLoading,
    historyFilter, setHistoryFilter
  } = useAppStore();
  const [photoUploading, setPhotoUploading] = useState(false);
  const [photoPreview, setPhotoPreview] = useState('');
  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);
  const [nrp, setNrp] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState(false);
  const [formData, setFormData] = useState({
    posId: 'POS-01 ALPHA',
    tujuan: '',
    durasi: '2 Jam',
    photo: null,
    location: null,
    timestamp: null
  });
  const tujuanLength = formData.tujuan.trim().length;
  const isFormReady = tujuanLength >= 8 && !!formData.photo;
  const currentStep = { HOME: 1, SCAN: 2, FORM: 3, SUCCESS: 4 }[screen] || 1;
  const pushToast = (type, message) => {
    setToastQueue((prev) => [...prev, { type, message, id: Date.now() + Math.random() }]);
  };
  useEffect(() => {
    if (!toast && toastQueue.length > 0) {
      setToast(toastQueue[0]);
      setToastQueue((prev) => prev.slice(1));
      return undefined;
    }
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(timer);
  }, [toast, toastQueue]);
  useEffect(() => {
    return () => {
      if (photoPreview) {
        URL.revokeObjectURL(photoPreview);
      }
    };
  }, [photoPreview]);
  const resolveLocation = async () => {
    if (!navigator.geolocation) {
      return { latitude: -6.2088, longitude: 106.8456 };
    }
    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (position) => resolve({ latitude: position.coords.latitude, longitude: position.coords.longitude }),
        () => resolve({ latitude: -6.2088, longitude: 106.8456 }),
        { enableHighAccuracy: true, timeout: 5000 }
      );
    });
  };
  const fetchHistory = async (authToken, opts = {}) => {
    if (!authToken) return;
    try {
      setHistoryLoading(true);
      const res = await fetch(`${API_BASE}/api/prajurit/history`, {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      const data = await res.json();
      if (res.ok && Array.isArray(data?.data)) {
        let rows = data.data;
        if (opts.status && opts.status !== 'ALL') {
          rows = rows.filter(r => r.status === opts.status);
        }
        if (opts.date) {
          rows = rows.filter(r => r.createdAt && r.createdAt.startsWith(opts.date));
        }
        setHistoryRows(rows);
      }
    } catch (_error) {} finally {
      setHistoryLoading(false);
    }
  };
  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nrp, password }),
      });
      const data = await res.json();
      if (!res.ok || !data?.token) {
        throw new Error(data?.message || 'Login gagal.');
      }
      if (data?.user?.role !== 'PRAJURIT') {
        throw new Error('Akun ini bukan peran prajurit.');
      }
      setToken(data.token);
      setUser({ name: data.user.name, nrp: data.user.nrp, rank: data.user.rank });
      setScreen('HOME');
      pushToast('success', 'Login berhasil');
      fetchHistory(data.token);
    } catch (error) {
      setAuthError(true);
      pushToast('error', error.message || 'Autentikasi gagal');
      setTimeout(() => setAuthError(false), 2000);
    } finally {
      setLoading(false);
    }
  };
  const handleScanSuccess = async () => {
    setLoading(true);
    const loc = await resolveLocation();
    setFormData(prev => ({
      ...prev,
      timestamp: new Date().toLocaleTimeString('id-ID'),
      location: `${loc.latitude.toFixed(4)}, ${loc.longitude.toFixed(4)}`
    }));
    setScreen('FORM');
    setLoading(false);
  };
  const compressImage = (file, maxWidth = 1024, quality = 0.7) => {
    return new Promise((resolve, reject) => {
      const img = new window.Image();
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        canvas.toBlob(
          (blob) => {
            if (blob) resolve(blob);
            else reject(new Error('Gagal kompres gambar.'));
          },
          'image/jpeg',
          quality
        );
      };
      img.onerror = () => reject(new Error('Gagal membaca gambar.'));
      img.src = URL.createObjectURL(file);
    });
  };
  const handlePhotoUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!token) {
      pushToast('error', 'Silakan login ulang sebelum upload foto.');
      return;
    }
    try {
      setPhotoUploading(true);
      let uploadFile = file;
      if (file.type.startsWith('image/')) {
        uploadFile = await compressImage(file, 1024, 0.7);
      }
      const body = new FormData();
      body.append('photo', uploadFile, file.name.replace(/\.[^.]+$/, '.jpg'));
      const res = await fetch(`${API_BASE}/api/uploads/photo`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body,
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.message || 'Upload foto gagal.');
      }
      setPhotoPreview(URL.createObjectURL(file));
      setFormData((prev) => ({ ...prev, photo: data?.data?.url || '' }));
      pushToast('success', 'Foto berhasil diunggah');
    } catch (error) {
      pushToast('error', error.message || 'Upload foto gagal');
    } finally {
      setPhotoUploading(false);
      if (event.target) event.target.value = '';
    }
  };
  const handleFinalSubmit = async () => {
    if (!token) {
      pushToast('error', 'Sesi login tidak ditemukan');
      return;
    }
    try {
      setLoading(true);
      const loc = await resolveLocation();
      const durationMap = { '2 Jam': 120, '6 Jam': 360, '12 Jam': 720, 'Dinas Luar': 1440 };
      const payload = {
        postCode: formData.posId.split(' ')[0],
        reason: formData.tujuan.trim(),
        durationMin: durationMap[formData.durasi] || 120,
        latitude: loc.latitude,
        longitude: loc.longitude,
        photoUrl: typeof formData.photo === 'string' ? formData.photo : '',
      };
      const res = await fetch(`${API_BASE}/api/prajurit/exit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.message || 'Gagal kirim laporan.');
      }
      setFormData((prev) => ({ ...prev, timestamp: new Date().toLocaleTimeString('id-ID') }));
      setScreen('SUCCESS');
      pushToast('success', 'Laporan berhasil dikirim');
      fetchHistory(token);
    } catch (error) {
      pushToast('error', error.message || 'Submit gagal');
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    if (token && (screen === 'HOME' || screen === 'SUCCESS')) {
      fetchHistory(token, { status: 'ALL', date: '' });
    }
    if (token && screen === 'HISTORY') {
      fetchHistory(token, historyFilter);
    }
  }, [token, screen, historyFilter]);

  // --- SCREENS (JSX) ---
  const Login = () => (
    <div className="min-h-screen bg-slate-950 p-4 sm:p-8 animate-in fade-in duration-500">
      <div className="max-w-6xl mx-auto min-h-[calc(100vh-2rem)] sm:min-h-[calc(100vh-4rem)] grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-10 items-center">
        <div className="hidden lg:block rounded-[2.5rem] border border-slate-800 bg-gradient-to-br from-slate-900 to-slate-950 p-10 relative overflow-hidden">
          <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(circle at 20% 20%, rgba(16,185,129,0.4), transparent 45%)' }}></div>
          <div className="relative z-10">
            <div className="inline-flex p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl mb-6">
              <Shield size={36} className="text-emerald-500" />
            </div>
            <h2 className="text-4xl font-black text-white tracking-tighter mb-4">OS COMBAT</h2>
            <p className="text-slate-400 leading-relaxed max-w-md">Portal prajurit untuk pencatatan keluar masuk yang cepat, akurat, dan tervalidasi GPS secara real-time.</p>
            <div className="mt-10 grid grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-2xl border border-slate-800 bg-slate-900/60">
                <p className="text-slate-500 uppercase tracking-widest text-[10px] font-black">Status</p>
                <p className="text-emerald-400 font-black mt-1">Sistem Online</p>
              </div>
              <div className="p-4 rounded-2xl border border-slate-800 bg-slate-900/60">
                <p className="text-slate-500 uppercase tracking-widest text-[10px] font-black">Validasi</p>
                <p className="text-emerald-400 font-black mt-1">GPS + Foto</p>
              </div>
            </div>
          </div>
        </div>
        <div className="rounded-[2rem] border border-slate-800 bg-slate-900/70 p-6 sm:p-8 shadow-2xl">
          <div className="text-center mb-8">
            <div className="inline-block p-5 bg-emerald-500/10 border border-emerald-500/20 rounded-[2rem] mb-6 shadow-2xl shadow-emerald-500/5">
              <Shield size={48} className="text-emerald-500" />
            </div>
            <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tighter">OS COMBAT</h1>
            <p className="text-slate-500 text-[10px] font-black tracking-[0.3em] mt-2">SISTEM ADMINISTRASI KELUAR</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-2">
            <InputField label="NRP" placeholder="Masukkan NRP (01)" value={nrp} onChange={setNrp} icon={User} error={authError} />
            <InputField label="Password" type="password" placeholder="Masukkan Password (123)" value={password} onChange={setPassword} icon={Lock} error={authError} />
            {authError && <p className="text-red-500 text-[10px] font-black text-center mb-4">AUTENTIKASI GAGAL - PERIKSA KREDENSIAL</p>}
            <p className="text-[10px] text-slate-500 text-center uppercase tracking-widest">Demo login: NRP 01 dan Password 123</p>
            <Button type="submit" disabled={loading}>
              {loading ? <RefreshCcw className="animate-spin" /> : 'MASUK'}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );


  const Home = () => (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col animate-in slide-in-from-bottom-6">
      <header className="p-6 flex justify-between items-center border-b border-slate-900 bg-slate-950/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-slate-900 border border-slate-800 rounded-2xl flex items-center justify-center">
            <User className="text-emerald-500" size={24} />
          </div>
          <div>
            <p className="text-slate-500 text-[9px] font-black tracking-widest uppercase">{user?.rank} • {user?.nrp}</p>
            <h2 className="text-lg font-black tracking-tight leading-none">{user?.name}</h2>
          </div>
        </div>
        <button onClick={() => {
          setToken('');
          setUser(null);
          setScreen('LOGIN');
        }} aria-label="Keluar ke halaman login" className="p-3 bg-red-500/10 text-red-500 rounded-xl border border-red-500/20 active:scale-90 transition-all">
          <LogOut size={20} />
        </button>
      </header>
      <div className="px-6 lg:px-10 pt-4">
        <FlowProgress step={currentStep} />
      </div>
      <main className="flex-1 p-6 lg:p-10 flex flex-col items-center justify-center text-center">
        <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          <div className="space-y-8 order-2 lg:order-1">
            <div className="space-y-2">
              <h3 className="text-2xl font-black tracking-tighter">SIAP BERTUGAS?</h3>
              <p className="text-slate-500 text-sm font-medium">Lakukan scan QR di pos jaga terdekat untuk memulai izin keluar.</p>
            </div>
            <div className="hidden lg:grid grid-cols-2 gap-4 text-left">
              <div className="p-4 rounded-2xl border border-slate-800 bg-slate-900/60">
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Status Akun</p>
                <p className="text-sm font-black text-white mt-1">Aktif</p>
              </div>
              <div className="p-4 rounded-2xl border border-slate-800 bg-slate-900/60">
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Integrasi</p>
                <p className="text-sm font-black text-white mt-1">GPS Ready</p>
              </div>
            </div>
            <div className="flex items-center justify-center gap-6 opacity-40">
              <div className="flex flex-col items-center gap-1">
                <Database size={16} />
                <span className="text-[9px] font-black uppercase tracking-widest">Sistem Online</span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <Navigation size={16} />
                <span className="text-[9px] font-black uppercase tracking-widest">GPS Aktif</span>
              </div>
            </div>
          </div>
          <button 
            onClick={() => setScreen('SCAN')}
            className="group relative w-64 h-64 mx-auto bg-emerald-600 rounded-[3rem] shadow-[0_0_80px_-15px_rgba(16,185,129,0.5)] flex flex-col items-center justify-center gap-4 active:scale-95 transition-all order-1 lg:order-2"
          >
            <Scan size={80} className="text-white group-hover:scale-110 transition-transform" />
            <span className="text-2xl font-black tracking-tighter">SCAN QR POS</span>
            <div className="absolute inset-0 border-4 border-white/10 rounded-[3rem] animate-pulse" />
          </button>
        </div>
        <div className="w-full max-w-4xl mt-8 bg-slate-900/60 border border-slate-800 rounded-2xl p-5 text-left">
          <div className="flex items-center justify-between mb-4">
            <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest">Riwayat Terakhir</p>
            <button
              className="text-[10px] text-emerald-400 font-black uppercase tracking-widest underline"
              onClick={() => setScreen('HISTORY')}
            >
              Lihat Semua
            </button>
          </div>
          {historyRows.length === 0 ? (
            <p className="text-xs text-slate-500">Belum ada aktivitas terbaru.</p>
          ) : (
            <div className="space-y-2">
              {historyRows.slice(0, 3).map((row) => (
                <div key={row.id} className="p-3 rounded-xl border border-slate-800 bg-slate-950/60 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-black text-white">{row.post?.name || row.post?.code || 'Pos'}</p>
                    <p className="text-[10px] text-slate-500">{row.reason || '-'} • {new Date(row.createdAt).toLocaleString('id-ID')}</p>
                  </div>
                  <span className={`text-[9px] px-2 py-1 rounded-lg border font-black uppercase ${row.status === 'COMPLETED' ? 'border-emerald-500/20 text-emerald-400 bg-emerald-500/10' : row.status === 'ACTIVE' ? 'border-blue-500/20 text-blue-300 bg-blue-500/10' : 'border-amber-500/20 text-amber-300 bg-amber-500/10'}`}>
                    {row.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );

  // --- ROUTING ---

  let renderedScreen;
  switch(screen) {
    case 'LOGIN': renderedScreen = <Login />; break;
    case 'HOME': renderedScreen = <Home />; break;
    case 'SCAN': renderedScreen = <ScanScreen />; break;
    case 'FORM': renderedScreen = <ExitForm />; break;
    case 'SUCCESS': renderedScreen = <Success />; break;
    case 'HISTORY': renderedScreen = <HistoryScreen />; break;
    default: renderedScreen = <Login />; break;
  }

  return (
    <>
      <Toast toast={toast} />
      {renderedScreen}
    </>
  );
}
