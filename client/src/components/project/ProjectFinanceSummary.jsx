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
    handleCreateQuote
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
                            <div className="relative mt-1">
                                <input
                                    type="number"
                                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 font-bold"
                                    value={financeData.contractAmount}
                                    onChange={(e) => setFinanceData({ ...financeData, contractAmount: e.target.value })}
                                />
                                <span className="absolute right-3 top-1.5 text-slate-400">₺</span>
                            </div>
                        ) : (
                            <p className="font-bold text-slate-800 text-lg">
                                {(project.contractAmount || 0).toLocaleString('tr-TR')} ₺
                            </p>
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
                                {(project.budget > 0) && (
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
                                    onChange={(e) => setFinanceData({ ...financeData, estimatedBenefit: e.target.value })}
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
