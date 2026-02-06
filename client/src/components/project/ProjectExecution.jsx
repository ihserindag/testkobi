import React from 'react';
import { Plus, CheckCircle, Calendar, Trash2, X, FileText } from 'lucide-react';
import TimelineView from '../TimelineView';

const ProjectExecution = ({
  project,
  isCustomer,
  openStepModal,
  handleStepStatusChange,
  handleDeleteStep,
  showStepModal,
  setShowStepModal,
  editingStep,
  stepFormData,
  setStepFormData,
  handleSaveStep
}) => {
  const getStepStatusColor = (status) => {
    switch (status) {
      case 'COMPLETED':
        return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      case 'IN_PROGRESS':
        return 'bg-blue-100 text-blue-700 border-blue-200';
      default:
        return 'bg-slate-100 text-slate-500 border-slate-200';
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Timeline View */}
      <div className="premium-card p-10">
        <div className="mb-8">
          <h3 className="font-display font-black text-slate-800 text-xl tracking-tighter uppercase">Proje İlerlemesi</h3>
          <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mt-1">SÜREÇ TAKİBİ VE GÖRSELLEŞTİRME</p>
        </div>
        <TimelineView steps={project.steps} />
      </div>

      {/* Steps List */}
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h3 className="font-display font-black text-slate-800 text-2xl tracking-tighter uppercase">Yürütme Aşamaları</h3>
            <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mt-1">SİSTEMATİK PROJE YÖNETİM SÜRECİ ADIMLARI</p>
          </div>
          {!isCustomer && (
            <button
              onClick={() => openStepModal()}
              className="premium-button-primary shadow-primary/20"
            >
              <Plus size={18} /> YENİ AŞAMA
            </button>
          )}
        </div>

        <div className="divide-y divide-slate-100">
          {project.steps.length === 0 ? (
            <div className="p-12 text-center text-slate-400 bg-white rounded-2xl border border-dashed border-slate-200">
              Bu proje için tanımlanmış bir şablon veya adım yok.
            </div>
          ) : (
            project.steps.map((step, index) => (
              <div
                key={step.id}
                className="p-8 bg-white premium-card mb-4 flex items-start gap-8 hover:shadow-premium transition-all duration-300 group relative border-none"
              >
                {/* Status Indicator */}
                <div className="mt-1">
                  <button
                    onClick={() =>
                      handleStepStatusChange(
                        step.id,
                        step.status === 'COMPLETED' ? 'PENDING' : 'COMPLETED'
                      )
                    }
                    className={`w-10 h-10 rounded-radius-component flex items-center justify-center border-2 transition-all duration-300 ${step.status === 'COMPLETED'
                        ? 'bg-emerald-500 border-emerald-500 text-white shadow-lg shadow-emerald-200 group-hover:scale-110'
                        : step.status === 'IN_PROGRESS'
                          ? 'bg-primary border-primary text-white shadow-lg shadow-primary/20 animate-pulse'
                          : 'bg-white border-slate-100 text-slate-300 group-hover:border-primary/30 group-hover:text-primary/30'
                      }`}
                  >
                    {step.status === 'COMPLETED' ? (
                      <CheckCircle size={20} />
                    ) : (
                      <span className="text-sm font-black italic">{index + 1}</span>
                    )}
                  </button>
                </div>

                {/* Content */}
                <div className="flex-1">
                  <div className="flex justify-between items-start mb-2">
                    <h4
                      className={`font-display font-black text-xl tracking-tight transition-colors ${step.status === 'COMPLETED' ? 'text-slate-300 line-through decoration-emerald-500/50' : 'text-slate-800 group-hover:text-primary'}`}
                    >
                      {step.title}
                    </h4>
                    <div className="flex items-center gap-3">
                      <span
                        className={`px-4 py-1.5 rounded-full text-[10px] font-black tracking-widest border transition-all ${step.status === 'PENDING'
                            ? 'bg-slate-50 text-slate-400 border-slate-100'
                            : step.status === 'IN_PROGRESS'
                              ? 'bg-primary/5 text-primary border-primary/10'
                              : 'bg-emerald-50 text-emerald-600 border-emerald-100'
                          }`}
                      >
                        {step.status === 'PENDING'
                          ? 'BEKLEMEDE'
                          : step.status === 'IN_PROGRESS'
                            ? 'DEVAM EDİYOR'
                            : 'TAMAMLANDI'}
                      </span>
                      {!isCustomer && (
                        <div className="flex gap-1.5 opacity-0 group-hover:opacity-100 transition-all translate-x-2 group-hover:translate-x-0">
                          <button
                            onClick={() => openStepModal(step)}
                            className="p-2 text-slate-400 hover:text-primary hover:bg-primary/5 rounded-lg transition-colors"
                            title="Düzenle"
                          >
                            <FileText size={18} />
                          </button>
                          <button
                            onClick={() => handleDeleteStep(step.id)}
                            className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                            title="Sil"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {step.description && (
                    <p className="text-slate-500 text-sm font-bold border-l-2 border-slate-100 pl-4 mb-4 mt-2 italic">
                      {step.description}
                    </p>
                  )}

                  <div className="flex items-center gap-6">
                    {(step.startDate || step.endDate) && (
                      <div className="flex items-center gap-2.5 text-[10px] font-black text-slate-400 uppercase tracking-widest bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100">
                        <Calendar size={14} className="text-slate-300" />
                        {step.startDate
                          ? new Date(step.startDate).toLocaleDateString('tr-TR')
                          : 'TBD'}
                        <span className="text-slate-300">/</span>
                        {step.endDate ? new Date(step.endDate).toLocaleDateString('tr-TR') : 'TBD'}
                      </div>
                    )}
                  </div>

                  {step.status !== 'COMPLETED' && step.status !== 'IN_PROGRESS' && (
                    <div className="mt-5">
                      <button
                        onClick={() => handleStepStatusChange(step.id, 'IN_PROGRESS')}
                        className="text-[10px] font-black uppercase tracking-widest text-primary hover:text-primary-dark transition-colors flex items-center gap-2"
                      >
                        SÜRECİ BAŞLAT <Plus size={14} />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Step Modal */}
      {showStepModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in duration-200">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="font-bold text-slate-800">
                {editingStep ? 'Aşamayı Düzenle' : 'Yeni Aşama'}
              </h3>
              <button
                onClick={() => setShowStepModal(false)}
                className="text-slate-400 hover:text-slate-600 transition-colors"
              >
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSaveStep} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Başlık</label>
                <input
                  type="text"
                  required
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                  value={stepFormData.title}
                  onChange={(e) => setStepFormData({ ...stepFormData, title: e.target.value })}
                  placeholder="Aşama başlığı..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Açıklama</label>
                <textarea
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 min-h-[100px]"
                  value={stepFormData.description}
                  onChange={(e) =>
                    setStepFormData({ ...stepFormData, description: e.target.value })
                  }
                  placeholder="Detaylar..."
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Başlangıç</label>
                  <input
                    type="date"
                    className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                    value={stepFormData.startDate}
                    onChange={(e) =>
                      setStepFormData({ ...stepFormData, startDate: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Bitiş</label>
                  <input
                    type="date"
                    className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                    value={stepFormData.endDate}
                    onChange={(e) => setStepFormData({ ...stepFormData, endDate: e.target.value })}
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold mt-4 transition-all shadow-lg shadow-blue-200"
              >
                {editingStep ? 'Güncelle' : 'Kaydet'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProjectExecution;
