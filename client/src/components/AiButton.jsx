import React from 'react';
import { Sparkles, Loader2 } from 'lucide-react';

const AiButton = ({ onClick, loading, label = 'AI Analizi', className = '' }) => {
  return (
    <button
      onClick={onClick}
      disabled={loading}
      className={`
                group relative overflow-hidden
                bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500
                text-white font-bold py-2.5 px-4 rounded-xl
                shadow-lg shadow-indigo-200 transition-all active:scale-95
                disabled:opacity-70 disabled:cursor-not-allowed
                flex items-center gap-2
                ${className}
            `}
    >
      {/* Background Animation Effect */}
      <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 pointer-events-none" />

      {loading ? (
        <Loader2 size={18} className="animate-spin" />
      ) : (
        <Sparkles size={18} className="animate-pulse" />
      )}

      <span className="relative z-10">{loading ? 'Analiz Ediliyor...' : label}</span>
    </button>
  );
};

export default AiButton;
