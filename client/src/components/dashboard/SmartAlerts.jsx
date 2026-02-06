import React from 'react';
import { AlertCircle, Clock, TrendingUp, CheckCircle2, ChevronRight } from 'lucide-react';

const SmartAlerts = ({ stats, loading }) => {
    if (loading) return null;

    const alerts = [];

    // Logic for generating alerts
    if (stats.pendingAmount > 100000) {
        alerts.push({
            id: 'high-pending',
            type: 'warning',
            icon: Clock,
            title: 'Yüksek Tahsilat Bekliyor',
            description: `${stats.pendingAmount.toLocaleString('tr-TR')} ₺ bekleyen ödemeniz var. Hatırlatıcı gönderin.`,
            action: 'İncele',
            link: '/finances'
        });
    }

    if (stats.projectCount === 0) {
        alerts.push({
            id: 'no-projects',
            type: 'info',
            icon: TrendingUp,
            title: 'Yeni Proje Fırsatı?',
            description: 'Şu an aktif projeniz bulunmuyor. Satış hunisini kontrol edin.',
            action: 'Huniye Git',
            link: '/funnel'
        });
    }

    if (alerts.length === 0) return null;

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
            {alerts.map((alert) => (
                <div
                    key={alert.id}
                    className={`flex items-start gap-4 p-4 rounded-radius-component border transition-all hover:translate-y-[-2px] ${alert.type === 'warning'
                            ? 'bg-amber-50 border-amber-100 text-amber-900 group shadow-sm shadow-amber-500/5'
                            : 'bg-blue-50 border-blue-100 text-blue-900 group shadow-sm shadow-blue-500/5'
                        }`}
                >
                    <div className={`p-2 rounded-lg ${alert.type === 'warning' ? 'bg-amber-200/50 text-amber-700' : 'bg-blue-200/50 text-blue-700'
                        }`}>
                        <alert.icon size={20} />
                    </div>
                    <div className="flex-1">
                        <h4 className="font-bold text-sm leading-tight">{alert.title}</h4>
                        <p className="text-xs opacity-80 mt-1 leading-relaxed font-medium">{alert.description}</p>
                        <button className="flex items-center gap-1 text-[11px] font-black uppercase tracking-wider mt-3 opacity-60 hover:opacity-100 transition-opacity">
                            {alert.action} <ChevronRight size={12} />
                        </button>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default SmartAlerts;
