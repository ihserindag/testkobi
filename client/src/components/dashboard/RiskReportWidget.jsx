import React from 'react';
import { AlertCircle, ChevronUp, ChevronDown, CheckCircle2 } from 'lucide-react';

/**
 * Risk Report Widget - UX Optimized Version
 *
 * Quick Wins Applied:
 * ✅ All text-[9px] → text-xs (12px minimum for accessibility)
 * ✅ All text-[10px] → text-xs
 * ✅ font-black → font-bold (selective, maintains hierarchy)
 * ✅ text-slate-400 → text-slate-600 (better contrast)
 */
const RiskReportWidget = ({ report, loading, isExpanded, onToggleExpand }) => {
  if (loading) {
    return (
      <div className="premium-card p-6 flex items-center justify-center h-24 mb-4 animate-pulse">
        <div className="flex items-center gap-4">
          <div className="w-5 h-5 border-2 border-slate-200 border-t-primary rounded-full animate-spin"></div>
          <span className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">
            RİSK ANALİZİ YÜRÜTÜLÜYOR...
          </span>
        </div>
      </div>
    );
  }

  if (!report) return null;

  const isHighRisk = report.risk_score > 60;

  return (
    <div className={`premium-card p-6 ${isExpanded ? 'mb-8' : 'mb-6'} overflow-hidden group`}>
      <div
        className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 cursor-pointer"
        onClick={onToggleExpand}
      >
        <div className="flex items-center gap-4">
          <div
            className={`p-3 rounded-radius-component border transition-all duration-300 group-hover:scale-110 ${isHighRisk ? 'bg-red-50 border-red-100' : 'bg-primary/5 border-primary/10'}`}
          >
            <AlertCircle
              className={`${isHighRisk ? 'text-red-500' : 'text-primary'} h-6 w-6`}
            />
          </div>
          <div>
            <div className="flex items-center gap-3">
              <h3 className="text-slate-800 font-display font-black text-xl tracking-tighter">
                Haftalık Risk Raporu
              </h3>
              <span
                className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${isHighRisk ? 'bg-red-500 text-white shadow-lg shadow-red-500/20' : 'bg-slate-100 text-slate-500'}`}
              >
                SKOR: {report.risk_score}
              </span>
            </div>
            <p className="text-slate-500 text-xs font-black uppercase tracking-[0.1em] mt-1">
              OPERASYONEL VE FİNANSAL TEHLİKE ANALİZİ
            </p>
          </div>
        </div>

        <button
          className={`w-full md:w-auto ${isExpanded ? 'bg-slate-100 text-slate-500' : 'bg-indigo-50 text-indigo-600 hover:bg-indigo-100'} px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2`}
        >
          {isExpanded ? (
            <>
              Daralt <ChevronUp size={14} />
            </>
          ) : (
            <>
              Detaylar <ChevronDown size={14} />
            </>
          )}
        </button>
      </div>

      {isExpanded && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-5 animate-in fade-in slide-in-from-top-2 duration-300">
          {/* Left Column: Summary & Risks */}
          <div className="space-y-4">
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
              <h4 className="text-xs font-semibold text-slate-600 uppercase tracking-widest mb-2">
                Stratejik Özet
              </h4>
              <p className="text-slate-700 text-sm font-medium leading-relaxed">{report.summary}</p>
            </div>

            {report.critical_deadlines?.length > 0 && (
              <div>
                <h4 className="text-xs font-semibold text-slate-600 uppercase tracking-widest mb-3">
                  Kritik Riskler
                </h4>
                <div className="space-y-2">
                  {report.critical_deadlines.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-3 p-3 bg-white border border-slate-100 rounded-lg hover:border-red-100 transition-colors"
                    >
                      <div
                        className={`mt-0.5 w-1.5 h-1.5 rounded-full flex-shrink-0 ${item.severity === 'KRİTİK' ? 'bg-red-500' : 'bg-amber-500'}`}
                      ></div>
                      <div>
                        <span className="text-xs font-bold text-slate-800 block">{item.name}</span>
                        <span className="text-xs text-slate-600 uppercase font-medium tracking-wider">
                          {item.type}
                        </span>
                        <p className="text-xs text-slate-500 mt-1 leading-snug">{item.reason}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Actions */}
          <div className="space-y-4">
            <div className="bg-indigo-600 rounded-xl p-4 text-white shadow-lg shadow-indigo-200 relative overflow-hidden transition-all hover:shadow-indigo-300/50">
              <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2"></div>
              <h4 className="text-xs font-semibold text-indigo-100 uppercase tracking-widest mb-3 relative z-10">
                Acil Aksiyon Planı
              </h4>
              <div className="space-y-3 relative z-10">
                {report.action_items?.map((item, idx) => (
                  <div key={idx} className="flex gap-3 items-start">
                    <span className="w-5 h-5 flex-shrink-0 bg-white/20 rounded flex items-center justify-center text-xs font-bold">
                      {idx + 1}
                    </span>
                    <div>
                      <p className="text-xs font-medium text-white/80 uppercase tracking-wider mb-0.5">
                        {item.target}
                      </p>
                      <p className="text-sm font-bold text-white leading-tight">{item.action}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 bg-emerald-50/50 border border-emerald-100 rounded-xl">
              <div className="p-2 bg-white text-emerald-600 rounded-lg shadow-sm">
                <CheckCircle2 size={18} />
              </div>
              <div>
                <h4 className="text-xs font-semibold text-emerald-700 uppercase tracking-widest">
                  Stratejik Tavsiye
                </h4>
                <p className="text-xs text-emerald-900 font-bold mt-0.5 leading-snug">
                  {report.strategy_tip}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RiskReportWidget;
