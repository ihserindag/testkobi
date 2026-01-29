import React from 'react';
import { Calendar, Clock, Edit2, CheckCircle, FileText } from 'lucide-react';
import ProjectFinanceSummary from './ProjectFinanceSummary';

const ProjectOverview = ({
    project,
    isCustomer,
    isEditingDesc,
    setIsEditingDesc,
    descText,
    setDescText,
    handleUpdateDescription,
    isEditingFinance,
    setIsEditingFinance,
    financeData,
    setFinanceData,
    handleUpdateFinance,
    handleCreateQuote
}) => {
    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="lg:col-span-2 space-y-6">
                {/* Description Card */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="font-bold text-slate-800 flex items-center gap-2">
                            <FileText size={18} className="text-blue-600" />
                            Proje Açıklaması
                        </h3>
                        {!isCustomer && (
                            <button
                                onClick={() => {
                                    if (isEditingDesc) {
                                        handleUpdateDescription();
                                    } else {
                                        setIsEditingDesc(true);
                                    }
                                }}
                                className="text-blue-600 hover:text-blue-700 text-sm font-bold flex items-center gap-1 hover:underline transition-all"
                            >
                                {isEditingDesc ? <CheckCircle size={14} /> : <Edit2 size={14} />}
                                {isEditingDesc ? 'Kaydet' : 'Düzenle'}
                            </button>
                        )}
                    </div>

                    {isEditingDesc ? (
                        <textarea
                            className="w-full p-4 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all min-h-[200px] text-slate-700 bg-slate-50"
                            value={descText}
                            onChange={(e) => setDescText(e.target.value)}
                            placeholder="Proje hedeflerini, kapsamını ve detaylarını buraya ekleyin..."
                        />
                    ) : (
                        <div className="prose prose-slate max-w-none">
                            <p className="text-slate-600 leading-relaxed whitespace-pre-wrap">
                                {project.description || 'Bu proje için henüz bir açıklama eklenmemiş.'}
                            </p>
                        </div>
                    )}
                </div>
            </div>

            <div className="space-y-6">
                {/* Project Timeline Stats */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                    <h3 className="font-bold text-slate-800 mb-6">Proje Takvimi</h3>
                    <div className="space-y-6">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 shadow-sm">
                                <Calendar size={20} />
                            </div>
                            <div>
                                <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">Başlangıç Tarihi</p>
                                <p className="font-bold text-slate-800 text-lg">
                                    {project.startDate ? new Date(project.startDate).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }) : '-'}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600 shadow-sm">
                                <Clock size={20} />
                            </div>
                            <div>
                                <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">Hedef Bitiş</p>
                                <p className="font-bold text-slate-800 text-lg">
                                    {project.endDate ? new Date(project.endDate).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }) : '-'}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Financial Summary */}
                <ProjectFinanceSummary
                    project={project}
                    isCustomer={isCustomer}
                    isEditingFinance={isEditingFinance}
                    setIsEditingFinance={setIsEditingFinance}
                    financeData={financeData}
                    setFinanceData={setFinanceData}
                    handleUpdateFinance={handleUpdateFinance}
                    handleCreateQuote={handleCreateQuote}
                />
            </div>
        </div>
    );
};

export default ProjectOverview;
