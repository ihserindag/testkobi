import React from 'react';
import { DollarSign, Briefcase, Users } from 'lucide-react';

const StatCard = ({ icon: Icon, value, label, colorClass, loading }) => {
    if (loading) {
        return (
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col justify-center items-center text-center animate-pulse">
                <div className="w-12 h-12 bg-slate-100 rounded-xl mb-3"></div>
                <div className="w-24 h-8 bg-slate-100 rounded-lg mb-2"></div>
                <div className="w-16 h-4 bg-slate-100 rounded-lg"></div>
            </div>
        );
    }

    return (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col justify-center items-center text-center hover:shadow-md transition-shadow group">
            <span className={`p-3 mb-3 rounded-xl transition-colors ${colorClass}`}>
                <Icon size={24} />
            </span>
            <span className="text-3xl font-black text-slate-800 tracking-tight">
                {value}
            </span>
            <span className="text-sm text-slate-500 font-bold uppercase tracking-wider mt-1 group-hover:text-slate-600 transition-colors">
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
