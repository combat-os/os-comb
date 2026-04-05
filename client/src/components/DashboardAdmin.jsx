import React, { useState, useMemo, useEffect } from 'react';
import HeaderMobile from './HeaderMobile.jsx';
import Sidebar from './Sidebar.jsx';
import Modal from './Modal.jsx';
import Toast from './Toast.jsx';
import { 
  LayoutDashboard, 
  ClipboardList, 
  Users, 
  MapPin, 
  LogOut, 
  Search, 
  Filter, 
  Plus, 
  MoreVertical, 
  Bell, 
  User, 
 Clock, 
  Shield, 
  CheckCircle, 
  AlertTriangle, 
  X, 
  Download, 
  QrCode, 
  Calendar, 
  Maximize2, 
  Camera,
  Navigation,
  FileText,
  BarChart3,
  Settings,
  Lock,
  ArrowUpRight,
  History,
  Save,
  ChevronRight,
  TrendingUp,
  FileSpreadsheet,
  Menu,
  RefreshCcw
} from 'lucide-react';





import api from '../lib/api';

export default function DashboardAdmin() {
  const [analytics, setAnalytics] = useState(null);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      setError(null);
      try {
        const [analyticsRes, logsRes] = await Promise.all([
          api.get('/analytics/dashboard'),
          api.get('/admin/activities'),
        ]);
        setAnalytics(analyticsRes.data.data);
        setLogs(logsRes.data.data);
      } catch (err) {
        setError('Gagal memuat data dashboard.');
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  if (loading) return <div className="p-8">Memuat data dashboard...</div>;
  if (error) return <div className="p-8 text-red-600">{error}</div>;
  if (!analytics) return <div className="p-8">Tidak ada data analytics.</div>;

  // Transformasi data agar sesuai UI lama
  // Statistik Harian (tren 7 hari)
  const trenHarian = analytics.trend?.map((t) => t._count) || [];
  // Top Pos
  const topPos = Array.isArray(analytics.byPost)
    ? analytics.byPost
        .sort((a, b) => b._count - a._count)
        .slice(0, 3)
        .map((p) => ({ nama: `Pos ${p.postId}`, count: p._count, trend: '' }))
    : [];
  // Top Personel (dummy, perlu backend support)
  const topPersonel = [];

  return (
    <div className="dashboard-admin p-6 space-y-8">
      <h1 className="text-2xl font-bold mb-4 flex items-center gap-2"><LayoutDashboard size={24}/> Dashboard Admin</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow p-6">
          <h2 className="font-semibold mb-2 flex items-center gap-2"><BarChart3 size={18}/> Statistik Harian</h2>
          <div className="flex gap-2 items-end h-24">
            {trenHarian.map((val, i) => (
              <div key={i} className="flex flex-col items-center justify-end">
                <div className="w-4 bg-emerald-400 rounded-t" style={{height: `${val*2}px`}}></div>
                <span className="text-xs mt-1">{val}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="bg-white rounded-xl shadow p-6">
          <h2 className="font-semibold mb-2 flex items-center gap-2"><TrendingUp size={18}/> Top Pos</h2>
          <ul className="space-y-1">
            {topPos.map((pos, i) => (
              <li key={i} className="flex justify-between text-sm"><span>{pos.nama}</span><span className="font-bold">{pos.count} <span className="text-xs text-emerald-500">{pos.trend}</span></span></li>
            ))}
          </ul>
        </div>
        <div className="bg-white rounded-xl shadow p-6">
          <h2 className="font-semibold mb-2 flex items-center gap-2"><Users size={18}/> Top Personel</h2>
          <ul className="space-y-1">
            {topPersonel.length === 0 ? (
              <li className="text-sm text-slate-400">(Belum tersedia)</li>
            ) : topPersonel.map((p, i) => (
              <li key={i} className="flex justify-between text-sm"><span>{p.nama}</span><span className="font-bold">{p.count}</span></li>
            ))}
          </ul>
        </div>
      </div>
      <div className="bg-white rounded-xl shadow p-6 mt-6">
        <h2 className="font-semibold mb-4 flex items-center gap-2"><ClipboardList size={18}/> Log Aktivitas Personel</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm border">
            <thead>
              <tr className="bg-slate-100">
                <th className="p-2">Nama</th>
                <th className="p-2">NRP</th>
                <th className="p-2">Pos</th>
                <th className="p-2">Waktu</th>
                <th className="p-2">Alasan</th>
                <th className="p-2">Durasi (menit)</th>
                <th className="p-2">Status</th>
                <th className="p-2">Foto</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log.id} className="border-b">
                  <td className="p-2">{log.user?.name || '-'}</td>
                  <td className="p-2">{log.user?.nrp || '-'}</td>
                  <td className="p-2">{log.post?.name || '-'}</td>
                  <td className="p-2">{log.exitAt ? new Date(log.exitAt).toLocaleString() : '-'}</td>
                  <td className="p-2">{log.reason}</td>
                  <td className="p-2">{log.durationMin}</td>
                  <td className="p-2">{log.status}</td>
                  <td className="p-2">{log.photoUrl ? <img src={log.photoUrl} alt="foto" className="w-10 h-10 object-cover rounded"/> : '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
