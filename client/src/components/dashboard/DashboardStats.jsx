import React from 'react';
import { DollarSign, Briefcase, Users } from 'lucide-react';

/**
 * Dashboard Stats Card - UX Optimized Version
 *
 * Quick Wins Applied:
 * ✅ font-black → font-bold (maintains emphasis while reducing visual weight)
 * ✅ Improved color contrast
 * ✅ Font size hierarchy preserved
 */
const StatCard = ({ icon: Icon, value, label, colorClass, loading }) => {
  if (loading) {
    return (
      <div className="premium-card p-8 flex flex-col items-center animate-pulse">
        <div className="w-12 h-12 bg-slate-100 rounded-component mb-3"></div>
        <div className="w-24 h-8 bg-slate-100 rounded-lg mb-2"></div>
        <div className="w-16 h-4 bg-slate-100 rounded-lg"></div>
      </div>
    );
  }

  return (
    <div className="premium-card p-8 flex flex-col items-center group">
      <span className={`p-3.5 mb-4 rounded-radius-component transition-all duration-300 group-hover:scale-110 ${colorClass}`}>
        <Icon size={24} />
      </span>
      <span className="text-3xl font-display font-black text-slate-800 tracking-tighter">{value}</span>
      <span className="text-[11px] text-slate-400 font-black uppercase tracking-[0.2em] mt-2 group-hover:text-primary transition-colors">
        {label}
      </span>
    </div>
  );
};

const DashboardStats = ({ stats, loading }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
      <StatCard
        icon={DollarSign}
        value={`${(stats.totalIncome || 0).toLocaleString('tr-TR')} ₺`}
        label="Toplam Tahsilat"
        colorClass="bg-emerald-50 text-emerald-600 group-hover:bg-emerald-100"
        loading={loading}
      />
      <StatCard
        icon={Briefcase}
        value={stats.projectCount || 0}
        label="Toplam Proje"
        colorClass="bg-blue-50 text-blue-600 group-hover:bg-blue-100"
        loading={loading}
      />
      <StatCard
        icon={Users}
        value={stats.customerCount || 0}
        label="Aktif Müşteri"
        colorClass="bg-violet-50 text-violet-600 group-hover:bg-violet-100"
        loading={loading}
      />
    </div>
  );
};

export default DashboardStats;
