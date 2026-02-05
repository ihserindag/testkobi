import React from 'react';
import { AlertCircle, ChevronUp, ChevronDown, CheckCircle2 } from 'lucide-react';

const RiskReportWidget = ({ report, loading, isExpanded, onToggleExpand }) => {
    if (loading) {
        return (
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-center h-24 mb-6 animate-pulse">
                <div className="flex items-center gap-3">
                    <div className="w-5 h-5 border-2 border-slate-100 border-t-indigo-600 rounded-full animate-spin"></div>
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                        Risk Analizi Gerçekleştiriliyor...
                    </span>
                </div>
            </div>
        );
    }

    if (!report) return null;

    const isHighRisk = report.risk_score > 60;

    return (
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 mb-6 overflow-hidden transition-all duration-500 hover:shadow-md">
            <div
                className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 cursor-pointer group"
                onClick={onToggleExpand}
            >
                <div className="flex items-center gap-3">
                    <div
                        className={`p-2.5 rounded-xl border relative transition-colors ${isHighRisk ? 'bg-red-50 border-red-100' : 'bg-indigo-50 border-indigo-100'}`}
                    >
                        <AlertCircle
                            className={`${isHighRisk ? 'text-red-500' : 'text-indigo-600'} h-5 w-5 group-hover:scale-110 transition-transform`}
                        />
                        {isHighRisk && (
                            <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full flex items-center justify-center border-2 border-white animate-bounce">
                                <span className="text-[6px] text-white font-black">!</span>
                            </div>
                        )}
                    </div>
                    <div>
                        <div className="flex items-center gap-2">
                            <h3 className="text-slate-800 font-bold text-lg tracking-tight">
                                Haftalık Risk Raporu
                            </h3>
                            <span
                                className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider ${isHighRisk ? 'bg-red-100 text-red-600' : 'bg-slate-100 text-slate-500'}`}
                            >
                                Skor: {report.risk_score}/100
                            </span>
                        </div>
                        <p className="text-slate-400 text-xs font-medium mt-0.5 tracking-tight">
                            Operasyonel ve finansal tehlike analizi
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
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6 animate-in fade-in slide-in-from-top-2 duration-300">
                    {/* Left Column: Summary & Risks */}
                    <div className="space-y-4">
                        <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                            <h4 className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2">
                                Stratejik Özet
                            </h4>
                            <p className="text-slate-700 text-sm font-medium leading-relaxed">
                                {report.summary}
                            </p>
                        </div>

                        {report.critical_deadlines?.length > 0 && (
                            <div>
                                <h4 className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-3">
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
                                                <span className="text-xs font-bold text-slate-800 block">
                                                    {item.name}
                                                </span>
                                                <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">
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
                        <div className="bg-indigo-600 rounded-xl p-5 text-white shadow-lg shadow-indigo-200 relative overflow-hidden transition-all hover:shadow-indigo-300/50">
                            <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2"></div>
                            <h4 className="text-[9px] font-black text-indigo-200 uppercase tracking-widest mb-3 relative z-10">
                                Acil Aksiyon Planı
                            </h4>
                            <div className="space-y-3 relative z-10">
                                {report.action_items?.map((item, idx) => (
                                    <div key={idx} className="flex gap-3 items-start">
                                        <span className="w-5 h-5 flex-shrink-0 bg-white/20 rounded flex items-center justify-center text-[10px] font-bold">
                                            {idx + 1}
                                        </span>
                                        <div>
                                            <p className="text-[9px] font-bold text-white/50 uppercase tracking-wider mb-0.5">
                                                {item.target}
                                            </p>
                                            <p className="text-sm font-bold text-white leading-tight">{item.action}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="flex items-center gap-3 p-4 bg-emerald-50/50 border border-emerald-100 rounded-xl">
                            <div className="p-2 bg-white text-emerald-600 rounded-lg shadow-sm">
                                <CheckCircle2 size={18} />
                            </div>
                            <div>
                                <h4 className="text-[9px] font-black text-emerald-600/70 uppercase tracking-widest">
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
