import React from 'react';
import { Eye, EyeOff } from 'lucide-react';

const Button = ({ children, onClick, variant = 'primary', className = '', disabled = false, icon: Icon, type = "button" }) => {
  const variants = {
    primary: 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg active:scale-95 disabled:bg-slate-800 disabled:text-slate-500',
    secondary: 'bg-slate-700 hover:bg-slate-600 text-slate-100',
    outline: 'border-2 border-slate-700 text-slate-400 hover:bg-slate-800'
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`flex items-center justify-center gap-3 w-full py-4 px-6 rounded-2xl font-black uppercase tracking-widest transition-all ${variants[variant]} ${className}`}
    >
      {Icon && <Icon size={20} />}
      {children}
    </button>
  );
};

export default Button;
