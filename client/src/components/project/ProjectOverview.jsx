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
  handleCreateQuote,
  syncFinance,
  setSyncFinance,
  handleAddPayment
}) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="lg:col-span-2 space-y-6">
        {/* Description Card */}
        <div className="premium-card p-10">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h3 className="font-display font-black text-slate-800 flex items-center gap-3 text-xl tracking-tighter">
                <div className="p-2 bg-primary/5 rounded-lg">
                  <FileText size={20} className="text-primary" />
                </div>
                Proje Açıklaması
              </h3>
              <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mt-1 ml-11">
                KAPSAM VE STRATEJİK HEDEFLER
              </p>
            </div>
            {!isCustomer && (
              <button
                onClick={() => {
                  if (isEditingDesc) {
                    handleUpdateDescription();
                  } else {
                    setIsEditingDesc(true);
                  }
                }}
                className="premium-button-secondary py-2 px-6"
              >
                {isEditingDesc ? <CheckCircle size={16} /> : <Edit2 size={16} />}
                {isEditingDesc ? 'KAYDET' : 'DÜZENLE'}
              </button>
            )}
          </div>

          {isEditingDesc ? (
            <textarea
              className="w-full p-6 border-2 border-slate-100 rounded-radius-component focus:border-primary focus:bg-white bg-slate-50 outline-none transition-all min-h-[300px] font-bold text-slate-700 shadow-inner"
              value={descText}
              onChange={(e) => setDescText(e.target.value)}
              placeholder="Proje hedeflerini, kapsamını ve detaylarını buraya ekleyin..."
            />
          ) : (
            <div className="prose prose-slate max-w-none ml-11">
              <p className="text-slate-500 font-bold leading-loose whitespace-pre-wrap text-sm italic border-l-4 border-slate-100 pl-6">
                {project.description || 'Bu proje için henüz bir açıklama eklenmemiş.'}
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="space-y-6">
        {/* Project Timeline Stats */}
        <div className="premium-card p-10">
          <div className="mb-8">
            <h3 className="font-display font-black text-slate-800 text-xl tracking-tighter uppercase">Proje Takvimi</h3>
            <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mt-1">ZAMAN ÇİZELGESİ VE TERMİNLER</p>
          </div>

          <div className="space-y-10">
            <div className="flex items-center gap-6 group">
              <div className="w-14 h-14 rounded-radius-component bg-primary/5 flex items-center justify-center text-primary shadow-inner transition-transform group-hover:scale-110">
                <Calendar size={24} />
              </div>
              <div>
                <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mb-1.5">
                  Başlangıç Tarihi
                </p>
                <p className="font-display font-black text-slate-800 text-lg">
                  {project.startDate
                    ? new Date(project.startDate).toLocaleDateString('tr-TR', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric'
                    })
                    : '-'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-6 group">
              <div className="w-14 h-14 rounded-radius-component bg-amber-50 flex items-center justify-center text-amber-500 shadow-inner transition-transform group-hover:scale-110">
                <Clock size={24} />
              </div>
              <div>
                <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mb-1.5">
                  Hedef Bitiş
                </p>
                <p className="font-display font-black text-slate-800 text-lg">
                  {project.endDate
                    ? new Date(project.endDate).toLocaleDateString('tr-TR', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric'
                    })
                    : '-'}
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
          syncFinance={syncFinance}
          setSyncFinance={setSyncFinance}
          handleAddPayment={handleAddPayment}
        />
      </div>
    </div>
  );
};

export default ProjectOverview;
