import React, { useState } from 'react';
import { Info, X, ChevronRight } from 'lucide-react';

const FeatureInfo = ({ title, description, steps = [], type = 'info' }) => {
  const [isOpen, setIsOpen] = useState(false);

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="inline-flex items-center justify-center p-1.5 text-blue-500 hover:bg-blue-50 rounded-full transition-all group relative"
        title="Bilgi Al"
      >
        <Info size={16} />
        <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-slate-800 text-white text-[10px] rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
          Bilgi Al
        </span>
      </button>
    );
  }

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-[2px] animate-in fade-in duration-200">
      <div className="bg-white rounded-[1.5rem] shadow-2xl w-full max-w-sm overflow-hidden animate-in zoom-in duration-300 border border-white/20">
        <div className="p-6 bg-gradient-to-br from-blue-600 to-indigo-700 text-white relative">
          <button
            onClick={() => setIsOpen(false)}
            className="absolute top-4 right-4 p-1 hover:bg-white/20 rounded-lg transition-colors"
          >
            <X size={20} />
          </button>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-white/20 rounded-xl">
              <Info size={24} />
            </div>
            <h3 className="text-xl font-black tracking-tight">{title}</h3>
          </div>
        </div>

        <div className="p-6 space-y-4">
          <p className="text-sm text-slate-600 font-medium leading-relaxed">{description}</p>

          {steps.length > 0 && (
            <div className="space-y-2">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                Nasıl Yapılır?
              </p>
              {steps.map((step, idx) => (
                <div key={idx} className="flex items-start gap-3 group">
                  <div className="w-5 h-5 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">
                    {idx + 1}
                  </div>
                  <span className="text-xs text-slate-700 font-medium group-hover:text-blue-600 transition-colors">
                    {step}
                  </span>
                </div>
              ))}
            </div>
          )}

          <button
            onClick={() => setIsOpen(false)}
            className="w-full py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold text-sm transition-all active:scale-[0.98] mt-2 flex items-center justify-center gap-2"
          >
            Anladım! <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default FeatureInfo;
