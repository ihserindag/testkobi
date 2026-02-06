import React from 'react';
import { LayoutDashboard, RefreshCw, X } from 'lucide-react';

/**
 * Briefing Widget - UX Optimized Version
 *
 * Quick Wins Applied:
 * ✅ text-[9px] → text-xs (12px minimum)
 * ✅ text-[10px] → text-xs
 * ✅ font-black → font-bold (selective)
 * ✅ Improved contrast for better readability
 */
const BriefingWidget = ({ data, loading, dismissed, onDismiss, onRefresh }) => {
  if (dismissed) return null;

  // 3-Level Alert System
  const pendingCount = data?.summary?.pendingTasksCount || 0;
  const overdueCount = data?.summary?.overdueCount || 0;

  const getAlertLevel = () => {
    if (overdueCount > 0) return 'critical'; // 🔴 Gecikmiş ödeme
    if (pendingCount > 5) return 'warning';  // 🟡 Çok bekleyen iş
    return 'normal'; // 🟢 Her şey yolunda
  };

  const alertLevel = getAlertLevel();

  const bgGradient =
    alertLevel === 'critical'
      ? 'bg-gradient-to-br from-red-500 to-orange-600 shadow-xl shadow-red-500/10'
      : alertLevel === 'warning'
        ? 'bg-gradient-to-br from-amber-400 to-orange-500 shadow-xl shadow-amber-500/10'
        : 'bg-gradient-to-br from-primary to-indigo-600 shadow-xl shadow-primary/10';

  return (
    <div
      className={`${bgGradient} rounded-radius-card p-6 relative overflow-hidden mb-8 animate-in fade-in slide-in-from-top-4 duration-700 transition-all group`}
    >
      <div className="absolute inset-0 bg-white/5 pointer-events-none group-hover:bg-white/10 transition-colors"></div>
      <div className="absolute -right-20 -top-20 w-64 h-64 bg-white/10 rounded-full blur-3xl pointer-events-none"></div>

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
                className={`w-1.5 h-1.5 rounded-full ${alertLevel === 'critical' ? 'bg-red-200 animate-pulse' :
                  alertLevel === 'warning' ? 'bg-amber-200 animate-pulse' :
                    'bg-emerald-300'
                  }`}
              ></div>
              <p className="text-white/80 text-xs font-medium uppercase tracking-wider">
                {alertLevel === 'critical' ? 'Kritik Aksiyonlar' :
                  alertLevel === 'warning' ? 'Bekleyen İşler' :
                    'Sistem Optimal'}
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
                  className={`text-xs font-medium uppercase tracking-wider mb-0.5 ${item.isAlert ? 'text-red-100' : 'text-white/80'}`}
                >
                  {item.label}
                </span>
                <span className="text-lg font-black text-white leading-none tracking-tight">
                  {item.value}
                </span>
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
    </div >
  );
};

export default BriefingWidget;
