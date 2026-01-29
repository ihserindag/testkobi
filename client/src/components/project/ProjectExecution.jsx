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
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                <h3 className="font-bold text-slate-800 mb-6">Proje İlerlemesi</h3>
                <TimelineView steps={project.steps} />
            </div>

            {/* Steps List */}
            <div className="space-y-6">
                <div className="flex justify-between items-center">
                    <div>
                        <h3 className="font-bold text-lg text-slate-800">Yürütme Aşamaları</h3>
                        <p className="text-slate-500 text-sm">Bu proje için tanımlanmış süreç adımları</p>
                    </div>
                    {!isCustomer && (
                        <button
                            onClick={() => openStepModal()}
                            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
                        >
                            <Plus size={18} /> Yeni Aşama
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
                                className="p-6 bg-white first:rounded-t-2xl last:rounded-b-2xl border-x first:border-t last:border-b border-slate-200 flex items-start gap-6 hover:bg-slate-50 transition-colors group"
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
                                        className={`w-8 h-8 rounded-full flex items-center justify-center border-2 transition-all ${step.status === 'COMPLETED'
                                            ? 'bg-emerald-500 border-emerald-500 text-white'
                                            : step.status === 'IN_PROGRESS'
                                                ? 'bg-white border-blue-500 text-blue-500'
                                                : 'bg-white border-slate-300 text-slate-300 hover:border-blue-400'
                                            }`}
                                    >
                                        {step.status === 'COMPLETED' ? (
                                            <CheckCircle size={18} />
                                        ) : (
                                            <span className="text-xs font-bold">{index + 1}</span>
                                        )}
                                    </button>
                                </div>

                                {/* Content */}
                                <div className="flex-1">
                                    <div className="flex justify-between items-start mb-2">
                                        <h4
                                            className={`font-bold text-lg ${step.status === 'COMPLETED' ? 'text-slate-400 line-through' : 'text-slate-800'}`}
                                        >
                                            {step.title}
                                        </h4>
                                        <div className="flex items-center gap-2">
                                            <span
                                                className={`px-3 py-1 rounded-full text-xs font-bold border ${getStepStatusColor(step.status)}`}
                                            >
                                                {step.status === 'PENDING'
                                                    ? 'BEKLİYOR'
                                                    : step.status === 'IN_PROGRESS'
                                                        ? 'SÜRECİNDE'
                                                        : 'TAMAMLANDI'}
                                            </span>
                                            {!isCustomer && (
                                                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <button
                                                        onClick={() => openStepModal(step)}
                                                        className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                                    >
                                                        <FileText size={16} />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDeleteStep(step.id)}
                                                        className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {step.description && (
                                        <p className="text-slate-600 text-sm mb-3">{step.description}</p>
                                    )}

                                    <div className="flex items-center gap-4 text-xs text-slate-500">
                                        {(step.startDate || step.endDate) && (
                                            <div className="flex items-center gap-2 bg-slate-50 px-2 py-1 rounded border border-slate-100">
                                                <Calendar size={14} />
                                                {step.startDate
                                                    ? new Date(step.startDate).toLocaleDateString('tr-TR')
                                                    : '...'}
                                                {' - '}
                                                {step.endDate
                                                    ? new Date(step.endDate).toLocaleDateString('tr-TR')
                                                    : '...'}
                                            </div>
                                        )}
                                    </div>

                                    {step.status !== 'COMPLETED' && step.status !== 'IN_PROGRESS' && (
                                        <div className="mt-4">
                                            <button
                                                onClick={() => handleStepStatusChange(step.id, 'IN_PROGRESS')}
                                                className="text-blue-600 text-xs font-bold hover:underline"
                                            >
                                                Başlat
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
                                    onChange={(e) => setStepFormData({ ...stepFormData, description: e.target.value })}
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
                                        onChange={(e) => setStepFormData({ ...stepFormData, startDate: e.target.value })}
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
