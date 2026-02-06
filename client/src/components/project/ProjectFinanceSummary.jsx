import React from 'react';
import { CreditCard, Briefcase, Banknote, Edit2, CheckCircle, FileText } from 'lucide-react';

const ProjectFinanceSummary = ({
  project,
  isCustomer,
  isEditingFinance,
  setIsEditingFinance,
  financeData,
  setFinanceData,
  handleUpdateFinance,
  handleCreateQuote,
  syncFinance,
  setSyncFinance,
  handleAddPayment // New prop
}) => {
  return (
    <div className="premium-card p-10">
      <div className="flex justify-between items-center mb-10">
        <div>
          <h3 className="font-display font-black text-slate-800 text-xl tracking-tighter uppercase">Finansal Özet</h3>
          <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mt-1">PROJE MALİYET VE BÜTÇE ANALİZİ</p>
        </div>
        {!isCustomer && (
          <button
            onClick={() => {
              if (isEditingFinance) {
                handleUpdateFinance();
              } else {
                setIsEditingFinance(true);
              }
            }}
            className="premium-button-secondary py-2 px-6"
          >
            {isEditingFinance ? <CheckCircle size={16} /> : <Edit2 size={16} />}
            {isEditingFinance ? 'KAYDET' : 'DÜZENLE'}
          </button>
        )}
      </div>
      <div className="space-y-4">
        <div className="flex items-center gap-3 text-sm">
          <div className="w-10 h-10 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600">
            <CreditCard size={18} />
          </div>
          <div className="flex-1">
            <p className="text-slate-400 text-xs">Yazım Ücreti (Peşin)</p>
            {isEditingFinance ? (
              <div className="space-y-2 mt-1">
                <div className="relative">
                  <input
                    type="number"
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 font-bold"
                    value={financeData.contractAmount}
                    onChange={(e) =>
                      setFinanceData({ ...financeData, contractAmount: e.target.value })
                    }
                  />
                  <span className="absolute right-3 top-1.5 text-slate-400">₺</span>
                </div>

                {/* AUTO SYNC CHECKBOX */}
                <div className="flex items-center gap-2 mt-2 bg-blue-50 p-2 rounded-lg border border-blue-100 animate-in fade-in slide-in-from-top-1">
                  <div
                    className={`w-4 h-4 rounded border flex items-center justify-center cursor-pointer transition-colors ${syncFinance ? 'bg-blue-600 border-blue-600 text-white' : 'bg-white border-slate-300'}`}
                    onClick={() => setSyncFinance(!syncFinance)}
                  >
                    {syncFinance && <CheckCircle size={12} />}
                  </div>
                  <label
                    className="text-xs text-blue-800 font-medium cursor-pointer select-none"
                    onClick={() => setSyncFinance(!syncFinance)}
                  >
                    Buna bağlı, ödenmemiş faturayı da güncelle
                  </label>
                </div>
              </div>
            ) : (
              <div>
                <p className="font-display font-black text-slate-800 text-2xl tracking-tighter">
                  {(project.contractAmount || 0).toLocaleString('tr-TR')} ₺
                </p>

                {/* PARTIAL PAYMENT SHORTCUT */}
                {!isCustomer && (
                  <div className="mt-3 flex items-center gap-2">
                    <button
                      className="text-[10px] bg-emerald-50 text-emerald-600 px-3 py-1.5 rounded-full border border-emerald-100 font-black tracking-widest hover:bg-emerald-100 transition-all flex items-center gap-2 uppercase shadow-sm active:scale-95"
                      onClick={() => {
                        const amount = window.prompt('Ne kadar ödeme alındı?');
                        if (amount) {
                          alert('Ödeme kaydedilecek: ' + amount + ' TL. (Fonksiyon yüklendiğinde çalışacak)');
                        }
                      }}
                    >
                      <Banknote size={14} />
                      Ödeme Al / Güncelle
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-6 group pt-6 border-t border-slate-50">
          <div className="w-14 h-14 rounded-radius-component bg-blue-50 flex items-center justify-center text-blue-500 shadow-inner transition-transform group-hover:scale-110">
            <Briefcase size={24} />
          </div>
          <div className="flex-1">
            <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mb-1.5 leading-none">
              Yürütme Hizmet Bedeli
            </p>
            {isEditingFinance ? (
              <div className="relative mt-2">
                <input
                  type="number"
                  className="w-full px-4 py-2.5 border-2 border-slate-100 rounded-radius-component outline-none focus:border-primary font-display font-black text-slate-800 text-lg transition-all"
                  value={financeData.budget}
                  onChange={(e) => setFinanceData({ ...financeData, budget: e.target.value })}
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 font-bold">₺</span>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-4">
                <p className="font-display font-black text-slate-800 text-2xl tracking-tighter">
                  {(project.budget || 0).toLocaleString('tr-TR')} ₺
                </p>
                {project.budget > 0 && (
                  <button
                    onClick={handleCreateQuote}
                    className="text-[10px] bg-primary/5 text-primary px-4 py-2 rounded-full hover:bg-primary/10 font-black tracking-widest transition-all border border-primary/10 flex items-center gap-2 uppercase active:scale-95"
                    title="Bu bütçe için Finans modülünde fiyat teklifi oluştur"
                  >
                    <FileText size={16} />
                    FİNANSA AKTAR
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-6 group pt-6 border-t border-slate-50">
          <div className="w-14 h-14 rounded-radius-component bg-emerald-50 flex items-center justify-center text-emerald-500 shadow-inner transition-transform group-hover:scale-110">
            <Banknote size={24} />
          </div>
          <div className="flex-1">
            <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mb-1.5 leading-none">
              Tahmini Hibe Getirisi
            </p>
            {isEditingFinance ? (
              <div className="relative mt-2">
                <input
                  type="number"
                  className="w-full px-4 py-2.5 border-2 border-slate-100 rounded-radius-component outline-none focus:border-primary font-display font-black text-slate-800 text-lg transition-all"
                  value={financeData.estimatedBenefit}
                  onChange={(e) =>
                    setFinanceData({ ...financeData, estimatedBenefit: e.target.value })
                  }
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 font-bold">₺</span>
              </div>
            ) : (
              <p className="font-display font-black text-slate-800 text-2xl tracking-tighter">
                {(project.estimatedBenefit || 0).toLocaleString('tr-TR')} ₺
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProjectFinanceSummary;
