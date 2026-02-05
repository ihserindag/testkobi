import React from 'react';
import { Clock } from 'lucide-react';

const RecentInvoices = ({ invoices, loading }) => {
    return (
        <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-slate-100 min-h-[400px] flex flex-col hover:shadow-md transition-shadow">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h3 className="font-black text-slate-800 flex items-center gap-2 text-xl tracking-tight">
                        <Clock size={24} className="text-violet-500" />
                        Son İşlemler
                    </h3>
                    <p className="text-slate-400 text-sm font-medium mt-1">
                        En son oluşturulan ve ödeme bekleyen faturalar
                    </p>
                </div>
                <button
                    onClick={() => (window.location.href = '/finance')}
                    className="px-4 py-2 bg-slate-50 text-slate-600 rounded-xl font-bold text-xs hover:bg-slate-100 transition-colors uppercase tracking-wider"
                >
                    Tümünü Gör
                </button>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50/50 text-slate-400 font-black uppercase tracking-widest text-[10px]">
                        <tr>
                            <th className="p-4 rounded-l-2xl">Müşteri</th>
                            <th className="p-4">Tutar</th>
                            <th className="p-4">Durum</th>
                            <th className="p-4 rounded-r-2xl text-right">Vade Tarihi</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                        {loading ? (
                            [...Array(5)].map((_, idx) => (
                                <tr key={idx} className="animate-pulse">
                                    <td className="p-4"><div className="h-4 bg-slate-100 rounded w-24"></div></td>
                                    <td className="p-4"><div className="h-6 bg-slate-100 rounded w-16"></div></td>
                                    <td className="p-4"><div className="h-4 bg-slate-100 rounded w-12"></div></td>
                                    <td className="p-4 text-right"><div className="h-4 bg-slate-100 rounded w-20 ml-auto"></div></td>
                                </tr>
                            ))
                        ) : invoices && invoices.length > 0 ? (
                            invoices.map((inv) => (
                                <tr key={inv.id} className="hover:bg-slate-50/80 transition-colors group">
                                    <td className="p-4 font-bold text-slate-700">
                                        {inv.customer?.companyName || 'Bilinmiyor'}
                                    </td>
                                    <td className="p-4 font-black text-slate-900 text-lg">
                                        {inv.amount?.toLocaleString('tr-TR')} ₺
                                    </td>
                                    <td className="p-4">
                                        <span
                                            className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${inv.isPaid ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}
                                        >
                                            {inv.isPaid ? 'Ödendi' : 'Bekliyor'}
                                        </span>
                                    </td>
                                    <td className="p-4 text-slate-400 text-right font-bold">
                                        {new Date(inv.dueDate).toLocaleDateString('tr-TR')}
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td
                                    colSpan="4"
                                    className="p-12 text-center text-slate-300 font-bold uppercase tracking-widest text-xs"
                                >
                                    İşlem bulunamadı.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default RecentInvoices;
