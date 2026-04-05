import React from 'react';
import { Menu } from 'lucide-react';

const HeaderMobile = ({ tabTitle, activeTab, setMobileMenuOpen, time }) => (
  <header className="h-20 bg-slate-900/95 backdrop-blur-md border-b border-slate-800 flex items-center justify-between px-4 sm:px-6 lg:hidden shrink-0 z-30">
    <div className="flex items-center gap-3 min-w-0">
      <button onClick={() => setMobileMenuOpen(true)} className="p-2.5 rounded-xl bg-slate-800 text-slate-300" aria-label="Buka menu">
        <Menu size={20} />
      </button>
      <div className="min-w-0">
        <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest truncate">OS Combat</p>
        <h2 className="text-sm font-black text-white truncate">{tabTitle[activeTab] || 'Dashboard'}</h2>
      </div>
    </div>
    <div className="text-right">
      <p className="text-[10px] text-emerald-500 font-black">{time.toLocaleTimeString()}</p>
      <p className="text-[10px] text-slate-500">{time.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}</p>
    </div>
  </header>
);

export default HeaderMobile;
