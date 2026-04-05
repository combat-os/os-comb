import React from 'react';
import { Shield, LayoutDashboard, BarChart3, ClipboardList, Users, MapPin, Lock, Settings, LogOut } from 'lucide-react';
import SidebarItem from './SidebarItem.jsx';

const Sidebar = ({ activeTab, setActiveTab, setMobileMenuOpen }) => (
  <aside className={`w-72 bg-slate-900 border-r border-slate-800 flex flex-col p-6 shrink-0 fixed lg:static inset-y-0 left-0 z-50 transform transition-transform duration-200 ${setMobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
    <div className="flex items-center gap-3 px-2 py-8 mb-4">
      <div className="bg-emerald-600 p-2.5 rounded-xl shadow-lg shadow-emerald-600/30">
        <Shield className="text-white" size={24} />
      </div>
      <div>
        <h1 className="text-2xl font-black tracking-tighter text-white">OS COMBAT</h1>
        <p className="text-[10px] text-emerald-500 font-black uppercase tracking-[0.2em] leading-none">Command Center</p>
      </div>
    </div>
    <nav className="flex-1 space-y-2 overflow-y-auto custom-scrollbar pr-2">
      <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest px-5 mb-2 mt-4">Utama</p>
      <SidebarItem id="dashboard" icon={LayoutDashboard} label="Dashboard" activeTab={activeTab} setActiveTab={setActiveTab} setMobileMenuOpen={setMobileMenuOpen} />
      <SidebarItem id="analytics" icon={BarChart3} label="Statistik & Tren" activeTab={activeTab} setActiveTab={setActiveTab} setMobileMenuOpen={setMobileMenuOpen} />
      <SidebarItem id="logs" icon={ClipboardList} label="Monitoring Logs" activeTab={activeTab} setActiveTab={setActiveTab} setMobileMenuOpen={setMobileMenuOpen} />
      <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest px-5 mb-2 mt-6">Database</p>
      <SidebarItem id="personel" icon={Users} label="Data Personel" activeTab={activeTab} setActiveTab={setActiveTab} setMobileMenuOpen={setMobileMenuOpen} />
      <SidebarItem id="pos" icon={MapPin} label="Manajemen Pos" activeTab={activeTab} setActiveTab={setActiveTab} setMobileMenuOpen={setMobileMenuOpen} />
      <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest px-5 mb-2 mt-6">Sistem</p>
      <SidebarItem id="roles" icon={Lock} label="Hak Akses (RBAC)" activeTab={activeTab} setActiveTab={setActiveTab} setMobileMenuOpen={setMobileMenuOpen} />
      <SidebarItem id="settings" icon={Settings} label="Pengaturan" activeTab={activeTab} setActiveTab={setActiveTab} setMobileMenuOpen={setMobileMenuOpen} />
    </nav>
    <div className="pt-6 border-t border-slate-800">
      <SidebarItem id="logout" icon={LogOut} label="Keluar Sistem" danger activeTab={activeTab} setActiveTab={setActiveTab} setMobileMenuOpen={setMobileMenuOpen} />
    </div>
  </aside>
);

export default Sidebar;
