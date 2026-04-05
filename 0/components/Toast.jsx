import React from 'react';

const Toast = ({ toast }) => {
  if (!toast) return null;
  return (
    <div className={`fixed top-4 right-4 z-[90] px-4 py-3 rounded-xl border text-xs font-black uppercase tracking-widest shadow-xl ${toast.type === 'error' ? 'bg-rose-950/90 border-rose-700 text-rose-200' : 'bg-emerald-950/90 border-emerald-700 text-emerald-200'}`}>
      {toast.message}
    </div>
  );
};

export default Toast;
