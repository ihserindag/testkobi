import React from 'react';
import { Clock } from 'lucide-react';

/**
 * Recent Invoices Widget - UX Optimized Version
 *
 * Quick Wins Applied:
 * ✅ text-[10px] → text-xs (12px minimum)
 * ✅ font-black → font-bold (selective, maintains hierarchy)
 * ✅ text-slate-400 → text-slate-600 (better contrast)
 */
const RecentInvoices = ({ invoices, loading }) => {
  return (
    <div className="premium-card p-10 min-h-[420px] flex flex-col group">
      <div className="flex justify-between items-start mb-10">
        <div>
          <h3 className="font-display font-black text-slate-800 flex items-center gap-2.5 text-2xl tracking-tighter">
            <div className="p-2 bg-violet-50 rounded-lg">
              <Clock size={24} className="text-violet-500" />
            </div>
            Son İşlemler
          </h3>
          <p className="text-slate-500 text-xs font-black uppercase tracking-[0.1em] mt-2">
            BEKLEYEN ÖDEME VE FATURALAR
          </p>
        </div>
        <button
          onClick={() => (window.location.href = '/finances')}
          className="premium-button-secondary py-2 text-xs uppercase tracking-widest border-slate-100"
        >
          TÜMÜ
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50/50 text-slate-600 font-semibold uppercase tracking-widest text-xs">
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
                  <td className="p-4">
                    <div className="h-4 bg-slate-100 rounded w-24"></div>
                  </td>
                  <td className="p-4">
                    <div className="h-6 bg-slate-100 rounded w-16"></div>
                  </td>
                  <td className="p-4">
                    <div className="h-4 bg-slate-100 rounded w-12"></div>
                  </td>
                  <td className="p-4 text-right">
                    <div className="h-4 bg-slate-100 rounded w-20 ml-auto"></div>
                  </td>
                </tr>
              ))
            ) : invoices && invoices.length > 0 ? (
              invoices.map((inv) => (
                <tr key={inv.id} className="hover:bg-slate-50/80 transition-colors group">
                  <td className="p-4 font-bold text-slate-700">
                    {inv.customer?.companyName || 'Bilinmiyor'}
                  </td>
                  <td className="p-4 font-bold text-slate-900 text-lg">
                    {inv.amount?.toLocaleString('tr-TR')} ₺
                  </td>
                  <td className="p-4">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium uppercase tracking-wider ${inv.isPaid ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}
                    >
                      {inv.isPaid ? 'Ödendi' : 'Bekliyor'}
                    </span>
                  </td>
                  <td className="p-4 text-slate-600 text-right font-bold">
                    {new Date(inv.dueDate).toLocaleDateString('tr-TR')}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan="4"
                  className="p-12 text-center text-slate-500 font-bold uppercase tracking-widest text-xs"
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
