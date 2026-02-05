import React from 'react';
import { LayoutDashboard, RefreshCw, X } from 'lucide-react';

const BriefingWidget = ({ data, loading, dismissed, onDismiss, onRefresh }) => {
    if (dismissed) return null;

    const hasUrgentItems =
        (data?.summary?.pendingTasksCount || 0) > 0 ||
        (data?.summary?.overdueCount || 0) > 0;

    const bgGradient = hasUrgentItems
        ? 'bg-gradient-to-r from-red-600 to-orange-500 shadow-lg shadow-orange-500/20'
        : 'bg-gradient-to-r from-indigo-600 to-purple-600 shadow-lg shadow-indigo-500/20';

    return (
        <div
            className={`${bgGradient} rounded-2xl p-5 relative overflow-hidden mb-6 animate-in fade-in slide-in-from-top-4 duration-500 transition-all`}
        >
            <div className="absolute inset-0 bg-white/5 pointer-events-none"></div>

            <div className="relative z-10 flex flex-col xl:flex-row items-center justify-between gap-6">
                {/* Header */}
                <div className="flex items-center gap-4 min-w-[220px]">
                    <div className="p-2.5 bg-white/10 rounded-xl backdrop-blur-sm border border-white/10 shadow-inner group">
                        <LayoutDashboard className="text-white h-5 w-5 group-hover:scale-110 transition-transform" />
                    </div>
                    <div>
                        <h3 className="text-white font-bold text-base leading-tight">Günlük Brifing</h3>
                        <div className="flex items-center gap-1.5 mt-1">
                            <div
                                className={`w-1.5 h-1.5 rounded-full ${hasUrgentItems ? 'bg-red-200 animate-pulse' : 'bg-emerald-300'} `}
                            ></div>
                            <p className="text-white/70 text-[10px] font-bold uppercase tracking-wider">
                                {hasUrgentItems ? 'Kritik Aksiyonlar' : 'Sistem Optimal'}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Metrics Bar */}
                <div className="flex-1 w-full grid grid-cols-2 md:grid-cols-4 gap-3">
                    {loading ? (
                        <div className="col-span-4 text-center text-white/70 text-xs font-medium py-3 flex items-center justify-center gap-2">
                            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                            Veriler güncelleniyor...
                        </div>
                    ) : data ? (
                        [
                            { label: 'Bekleyen İş', value: data.summary?.pendingTasksCount || 0 },
                            {
                                label: 'Geciken Ödeme',
                                value: data.summary?.overdueCount || 0,
                                isAlert: (data.summary?.overdueCount || 0) > 0
                            },
                            {
                                label: 'Aylık Gelir',
                                value: `${(data.summary?.monthlyRevenue || 0).toLocaleString('tr-TR')} ₺`
                            },
                            { label: 'Teklif Hacmi', value: data.summary?.proposalCount || 0 }
                        ].map((item, idx) => (
                            <div
                                key={idx}
                                className={`relative overflow-hidden rounded-xl p-3 flex flex-col items-center justify-center border transition-all duration-300 group ${item.isAlert ? 'bg-red-500/20 border-red-500/30' : 'bg-white/10 border-white/5 hover:bg-white/15'}`}
                            >
                                <span
                                    className={`text-[9px] font-bold uppercase tracking-wider mb-0.5 ${item.isAlert ? 'text-red-100' : 'text-white/60'}`}
                                >
                                    {item.label}
                                </span>
                                <span className="text-lg font-black text-white leading-none tracking-tight">{item.value}</span>
                            </div>
                        ))
                    ) : (
                        <div className="col-span-4 text-center text-white/50 text-xs py-3">
                            Veri görüntülenemiyor
                        </div>
                    )}
                </div>

                {/* Controls */}
                <div className="flex gap-2 pl-0 xl:pl-4 xl:border-l border-white/10">
                    <button
                        onClick={onRefresh}
                        className="p-2.5 text-white/70 hover:text-white hover:bg-white/10 rounded-xl transition-colors bg-white/5"
                        title="Verileri Yenile"
                    >
                        <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
                    </button>
                    <button
                        onClick={onDismiss}
                        className="p-2.5 text-white/70 hover:text-white hover:bg-white/10 rounded-xl transition-colors bg-white/5"
                        title="Paneli Gizle"
                    >
                        <X size={18} />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default BriefingWidget;
