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

// --- DATA SIMULASI ---
const DATA_LOGS = [
  { id: 101, nama: 'Budi Santoso', nrp: '3112045566', pos: 'Pos Alpha', waktu: '2023-10-27 08:30', alasan: 'Patroli Sektor 1', durasi: '02:15:00', status: 'Selesai', coord: '-6.2088, 106.8456', foto: 'https://images.unsplash.com/photo-1590133323030-9494372a1061?w=400' },
  { id: 102, nama: 'Andi Wijaya', nrp: '3112045567', pos: 'Pos Bravo', waktu: '2023-10-27 09:15', alasan: 'Pengecekan Perimeter', durasi: '01:00:00', status: 'Aktif', coord: '-6.2100, 106.8500', foto: null },
  { id: 103, nama: 'Slamet Riyadi', nrp: '3112045568', pos: 'Pos Alpha', waktu: '2023-10-27 10:00', alasan: 'Pengambilan Logistik', durasi: '00:45:00', status: 'Peringatan', coord: '-6.2050, 106.8400', foto: 'https://images.unsplash.com/photo-1579935110464-fcd041be62d0?w=400' },
];

const ANALYTICS_DATA = {
  trenHarian: [12, 18, 15, 25, 32, 28, 20],
  topPos: [
    { nama: 'Pos Alpha', count: 142, trend: '+12%' },
    { nama: 'Pos Bravo', count: 98, trend: '+5%' },
    { nama: 'Pos Charlie', count: 45, trend: '-2%' },
  ],
  topPersonel: [
    { nama: 'Sertu Budi Santoso', count: 24 },
    { nama: 'Praka Andi Wijaya', count: 19 },
    { nama: 'Kopda Slamet', count: 15 },
  ]
};



import api from '../lib/api';

export default function DashboardAdmin() {
  // Simulasi data, ganti dengan fetch API jika backend siap
  const [logs] = useState(DATA_LOGS);
  const [analytics] = useState(ANALYTICS_DATA);

  return (
    <div className="dashboard-admin p-6 space-y-8">
      <h1 className="text-2xl font-bold mb-4 flex items-center gap-2"><LayoutDashboard size={24}/> Dashboard Admin</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow p-6">
          <h2 className="font-semibold mb-2 flex items-center gap-2"><BarChart3 size={18}/> Statistik Harian</h2>
          <div className="flex gap-2 items-end h-24">
            {analytics.trenHarian.map((val, i) => (
              <div key={i} className="flex flex-col items-center justify-end">
                <div className="w-4 bg-emerald-400 rounded-t h-" style={{height: `${val*2}px`}}></div>
                <span className="text-xs mt-1">{val}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="bg-white rounded-xl shadow p-6">
          <h2 className="font-semibold mb-2 flex items-center gap-2"><TrendingUp size={18}/> Top Pos</h2>
          <ul className="space-y-1">
            {analytics.topPos.map((pos, i) => (
              <li key={i} className="flex justify-between text-sm"><span>{pos.nama}</span><span className="font-bold">{pos.count} <span className="text-xs text-emerald-500">{pos.trend}</span></span></li>
            ))}
          </ul>
        </div>
        <div className="bg-white rounded-xl shadow p-6">
          <h2 className="font-semibold mb-2 flex items-center gap-2"><Users size={18}/> Top Personel</h2>
          <ul className="space-y-1">
            {analytics.topPersonel.map((p, i) => (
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
                <th className="p-2">Durasi</th>
                <th className="p-2">Status</th>
                <th className="p-2">Foto</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log.id} className="border-b">
                  <td className="p-2">{log.nama}</td>
                  <td className="p-2">{log.nrp}</td>
                  <td className="p-2">{log.pos}</td>
                  <td className="p-2">{log.waktu}</td>
                  <td className="p-2">{log.alasan}</td>
                  <td className="p-2">{log.durasi}</td>
                  <td className="p-2">{log.status}</td>
                  <td className="p-2">{log.foto ? <img src={log.foto} alt="foto" className="w-10 h-10 object-cover rounded"/> : '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
