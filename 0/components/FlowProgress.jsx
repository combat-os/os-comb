import React from 'react';

const FlowProgress = ({ step }) => {
  const steps = [
    { id: 1, label: 'Beranda' },
    { id: 2, label: 'Scan Pos' },
    { id: 3, label: 'Isi Form' },
    { id: 4, label: 'Selesai' }
  ];

  return (
    <div className="w-full max-w-xl mx-auto">
      <div className="grid grid-cols-4 gap-2">
        {steps.map((item) => (
          <div key={item.id} className="space-y-2">
            <div className={`h-1.5 rounded-full transition-all ${step >= item.id ? 'bg-emerald-500' : 'bg-slate-800'}`} />
            <p className={`text-[9px] uppercase tracking-widest font-black text-center ${step >= item.id ? 'text-emerald-400' : 'text-slate-600'}`}>
              {item.label}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default FlowProgress;
