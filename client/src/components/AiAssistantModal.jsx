import React from 'react';
import { X, Lightbulb, AlertTriangle, CheckCircle2, Bot, Target } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const AiAssistantModal = ({ isOpen, onClose, analysis, isLoading, type = 'funnel' }) => {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="bg-white rounded-[2rem] w-full max-w-2xl overflow-hidden shadow-2xl relative"
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-violet-600 to-indigo-600 p-8 flex justify-between items-start text-white">
            <div className="flex gap-4">
              <div className="p-3 bg-white/20 rounded-2xl backdrop-blur-md">
                <Bot size={32} className="text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-black tracking-tight">Kobi AI Asistanı</h2>
                <p className="text-indigo-100 font-medium opacity-90">
                  Akıllı İş Analizi & Öneriler
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white/10 rounded-full transition-colors"
            >
              <X size={24} />
            </button>
          </div>

          {/* Content */}
          <div className="p-8 max-h-[60vh] overflow-y-auto">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-12 text-slate-400 space-y-4">
                <div className="w-16 h-16 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin"></div>
                <p className="font-medium animate-pulse">
                  Verileriniz analiz ediliyor, lütfen bekleyin...
                </p>
              </div>
            ) : analysis ? (
              <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="flex gap-4">
                  <div className="flex-1 bg-indigo-50 rounded-2xl p-6 border border-indigo-100">
                    <h3 className="flex items-center gap-2 text-indigo-900 font-bold mb-3">
                      <Target size={20} />
                      Durum Özeti
                    </h3>
                    <p className="text-indigo-800 leading-relaxed font-medium">
                      {analysis.summary}
                    </p>
                  </div>
                  {analysis.risk_level && (
                    <div
                      className={`w-32 rounded-2xl p-4 flex flex-col items-center justify-center border ${
                        analysis.risk_level === 'Yüksek'
                          ? 'bg-red-50 border-red-100 text-red-600'
                          : analysis.risk_level === 'Orta'
                            ? 'bg-amber-50 border-amber-100 text-amber-600'
                            : 'bg-emerald-50 border-emerald-100 text-emerald-600'
                      }`}
                    >
                      <span className="text-[10px] uppercase font-bold tracking-wider opacity-60">
                        RİSK
                      </span>
                      <span className="text-lg font-black">{analysis.risk_level}</span>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* 2. Darboğazlar / Riskler */}
                  {analysis.bottlenecks && analysis.bottlenecks.length > 0 && (
                    <div className="bg-amber-50 rounded-2xl p-6 border border-amber-100">
                      <h3 className="flex items-center gap-2 text-amber-900 font-bold mb-4">
                        <AlertTriangle size={20} />
                        Tespit Edilen Riskler
                      </h3>
                      <ul className="space-y-4">
                        {analysis.bottlenecks.map((item, idx) => (
                          <li
                            key={idx}
                            className="bg-white/50 p-3 rounded-xl border border-amber-100/50"
                          >
                            <span className="block font-bold text-amber-900 text-[10px] uppercase mb-1">
                              {item.stage || 'Genel'}
                            </span>
                            <span className="text-sm text-amber-800 leading-tight block">
                              {item.reason || item}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* 3. Öneriler */}
                  {analysis.recommendations && analysis.recommendations.length > 0 && (
                    <div className="bg-emerald-50 rounded-2xl p-6 border border-emerald-100">
                      <h3 className="flex items-center gap-2 text-emerald-900 font-bold mb-4">
                        <Lightbulb size={20} />
                        Aksiyon Önerileri
                      </h3>
                      <ul className="space-y-4">
                        {analysis.recommendations.map((item, idx) => (
                          <li
                            key={idx}
                            className="bg-white/50 p-3 rounded-xl border border-emerald-100/50"
                          >
                            <div className="flex items-center gap-2 mb-1">
                              <CheckCircle2 size={14} className="text-emerald-600" />
                              <span className="font-bold text-emerald-900 text-[10px] uppercase">
                                {item.title || 'Tavsiye'}
                              </span>
                            </div>
                            <p className="text-sm text-emerald-800 leading-snug">
                              {item.description || item}
                            </p>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {/* 4. Aksiyon Planı */}
                {analysis.action_plan && (
                  <div className="border-t border-slate-100 pt-6">
                    <h3 className="text-slate-800 font-black mb-3">🚀 Öncelikli Aksiyon</h3>
                    <p className="text-slate-600 bg-slate-50 p-4 rounded-xl border border-slate-200">
                      {analysis.action_plan}
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-12 text-slate-400">
                <p>Analiz sonucu bulunamadı.</p>
              </div>
            )}
          </div>

          {/* Footer */}
          {!isLoading && (
            <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-end">
              <button
                onClick={onClose}
                className="px-6 py-3 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-colors"
              >
                Anlaşıldı, Teşekkürler
              </button>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default AiAssistantModal;
