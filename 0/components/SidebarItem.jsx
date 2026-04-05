import React from 'react';

const SidebarItem = ({ id, icon: Icon, label, danger, activeTab, setActiveTab, setMobileMenuOpen }) => (
  <button
    onClick={() => {
      setActiveTab(id);
      setMobileMenuOpen && setMobileMenuOpen(false);
    }}
    className={`w-full flex items-center gap-4 px-5 py-4 rounded-2xl transition-all duration-200 font-bold text-sm group ${
      activeTab === id 
        ? 'bg-emerald-600 text-white shadow-xl shadow-emerald-900/40' 
        : danger ? 'text-rose-500 hover:bg-rose-500/10' : 'text-slate-500 hover:bg-slate-800 hover:text-slate-200'
    }`}
  >
    <Icon size={20} className={`${activeTab === id ? 'scale-110' : 'group-hover:scale-110'} transition-transform`} />
    {label}
  </button>
);

export default SidebarItem;
