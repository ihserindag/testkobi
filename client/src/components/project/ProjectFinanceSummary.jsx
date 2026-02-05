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
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-bold text-slate-800">Finansal Özet</h3>
        {!isCustomer && (
          <button
            onClick={() => {
              if (isEditingFinance) {
                handleUpdateFinance();
              } else {
                setIsEditingFinance(true);
              }
            }}
            className="text-blue-600 hover:text-blue-700 text-sm font-medium hover:underline flex items-center gap-1"
          >
            {isEditingFinance ? <CheckCircle size={14} /> : <Edit2 size={14} />}
            {isEditingFinance ? 'Kaydet' : 'Düzenle'}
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
                <p className="font-bold text-slate-800 text-lg">
                  {(project.contractAmount || 0).toLocaleString('tr-TR')} ₺
                </p>

                {/* PARTIAL PAYMENT SHORTCUT */}
                {!isCustomer && (
                  <div className="mt-2 flex items-center gap-2">
                    <button
                      className="text-[10px] bg-green-50 text-green-700 px-2 py-1 rounded border border-green-100 font-bold hover:bg-green-100 transition-colors flex items-center gap-1"
                      onClick={() => {
                        // TODO: Add handler for opening payment modal
                        // For now, let's just use window.prompt as a quick MVP or pass a prop
                        const amount = window.prompt('Ne kadar ödeme alındı?');
                        if (amount) {
                          // We need to trigger a payment function here.
                          // Since we don't have it in props yet, we will add it to the parent next.
                          // For now, this is a visual placeholder.
                          alert(
                            'Ödeme kaydedilecek: ' +
                              amount +
                              ' TL. (Fonksiyon yüklendiğinde çalışacak)'
                          );
                        }
                      }}
                    >
                      <Banknote size={12} />
                      Ödeme Al / Güncelle
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3 text-sm pt-3 border-t border-slate-100">
          <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600">
            <Briefcase size={18} />
          </div>
          <div className="flex-1">
            <p className="text-slate-400 text-xs">Yürütme Hizmet Bedeli</p>
            {isEditingFinance ? (
              <div className="relative mt-1">
                <input
                  type="number"
                  className="w-full px-3 py-1.5 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 font-bold"
                  value={financeData.budget}
                  onChange={(e) => setFinanceData({ ...financeData, budget: e.target.value })}
                />
                <span className="absolute right-3 top-1.5 text-slate-400">₺</span>
              </div>
            ) : (
              <div className="flex items-center justify-between">
                <p className="font-bold text-slate-800 text-lg">
                  {(project.budget || 0).toLocaleString('tr-TR')} ₺
                </p>
                {project.budget > 0 && (
                  <button
                    onClick={handleCreateQuote}
                    className="text-xs bg-blue-50 text-blue-600 px-3 py-1.5 rounded-lg hover:bg-blue-100 font-bold transition-colors border border-blue-100 flex items-center gap-1 group"
                    title="Bu bütçe için Finans modülünde fiyat teklifi oluştur"
                  >
                    <FileText size={14} className="group-hover:scale-110 transition-transform" />
                    Finansa Aktar
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3 text-sm pt-3 border-t border-slate-100">
          <div className="w-10 h-10 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600">
            <Banknote size={18} />
          </div>
          <div className="flex-1">
            <p className="text-slate-400 text-xs">Tahmini Hibe Getirisi</p>
            {isEditingFinance ? (
              <div className="relative mt-1">
                <input
                  type="number"
                  className="w-full px-3 py-1.5 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 font-bold"
                  value={financeData.estimatedBenefit}
                  onChange={(e) =>
                    setFinanceData({ ...financeData, estimatedBenefit: e.target.value })
                  }
                />
                <span className="absolute right-3 top-1.5 text-slate-400">₺</span>
              </div>
            ) : (
              <p className="font-bold text-slate-800 text-lg">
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
