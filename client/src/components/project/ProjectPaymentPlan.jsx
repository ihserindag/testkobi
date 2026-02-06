import React, { useState } from 'react';
import { Plus, Calendar, CheckCircle, AlertCircle, Trash2, Edit2, Banknote } from 'lucide-react';
import api from '../../api/axios';
import { toast } from 'react-hot-toast';

const ProjectPaymentPlan = ({ project, isCustomer, onRefresh }) => {
  const [showModal, setShowModal] = useState(false);
  const [editingMilestone, setEditingMilestone] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    amount: '',
    dueDate: '',
    paidDate: '',
    isPaid: false,
    description: ''
  });

  const milestones = project.milestones || [];
  const totalPlanned = milestones.reduce((sum, m) => sum + m.amount, 0);
  const totalPaid = milestones.filter((m) => m.isPaid).reduce((sum, m) => sum + m.amount, 0);
  const contractAmount = project.contractAmount || 0;
  const remainingBudget = Math.max(0, contractAmount - totalPlanned);

  const handleOpenModal = (milestone = null) => {
    if (milestone) {
      setEditingMilestone(milestone);
      setFormData({
        title: milestone.title,
        amount: milestone.amount,
        dueDate: milestone.dueDate ? milestone.dueDate.split('T')[0] : '',
        paidDate: milestone.paidDate ? milestone.paidDate.split('T')[0] : '',
        isPaid: milestone.isPaid || false,
        description: milestone.description || ''
      });
    } else {
      setEditingMilestone(null);
      setFormData({
        title: '',
        amount: '',
        dueDate: '',
        paidDate: '',
        isPaid: false,
        description: ''
      });
    }
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingMilestone) {
        await api.patch(`/api/projects/milestones/${editingMilestone.id}`, formData);
        toast.success('Ödeme planı güncellendi');
      } else {
        await api.post(`/api/projects/${project.id}/milestones`, formData);
        toast.success('Ödeme planı eklendi');
      }
      setShowModal(false);
      onRefresh();
    } catch (error) {
      console.error(error);
      toast.error('İşlem başarısız');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Bu kalemi silmek istediğinize emin misiniz?')) return;
    try {
      await api.delete(`/api/projects/milestones/${id}`);
      toast.success('Silindi');
      onRefresh();
    } catch (error) {
      toast.error('Silinemedi');
    }
  };

  const handleToggleStatus = async (milestone) => {
    try {
      // Toggle status
      await api.patch(`/api/projects/milestones/${milestone.id}`, {
        isPaid: !milestone.isPaid,
        paidDate: !milestone.isPaid ? new Date() : null
      });
      toast.success('Durum güncellendi');
      onRefresh();
    } catch (error) {
      toast.error('Güncellenemedi');
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Summary Cards */}
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="premium-card p-6 border-none shadow-premium/5 group hover:shadow-premium transition-all duration-500">
          <div className="text-slate-400 text-[10px] font-black uppercase tracking-widest mb-1.5 leading-none">
            Toplam Sözleşme
          </div>
          <div className="text-3xl font-display font-black text-slate-800 tracking-tighter group-hover:text-primary transition-colors">
            {contractAmount.toLocaleString('tr-TR')} ₺
          </div>
        </div>
        <div className="premium-card p-6 border-none shadow-premium/5 group hover:shadow-premium transition-all duration-500">
          <div className="text-slate-400 text-[10px] font-black uppercase tracking-widest mb-1.5 leading-none">
            Planlanan Toplam
          </div>
          <div
            className={`text-3xl font-display font-black tracking-tighter ${totalPlanned > contractAmount ? 'text-red-500' : 'text-blue-500'}`}
          >
            {totalPlanned.toLocaleString('tr-TR')} ₺
          </div>
          {contractAmount > 0 && (
            <div className="text-[10px] mt-2 font-black uppercase tracking-widest text-slate-300">
              {remainingBudget > 0
                ? `${remainingBudget.toLocaleString('tr-TR')} ₺ BAKİYE PLANLANABİLİR`
                : totalPlanned > contractAmount
                  ? 'BÜTÇE AŞILDI!'
                  : 'TAMAMI PLANLANDI'}
            </div>
          )}
        </div>
        <div className="premium-card p-6 border-none shadow-premium/5 group hover:shadow-premium transition-all duration-500">
          <div className="text-slate-400 text-[10px] font-black uppercase tracking-widest mb-1.5 leading-none">
            Gerçekleşen Tahsilat
          </div>
          <div className="text-3xl font-display font-black text-emerald-500 tracking-tighter">
            {totalPaid.toLocaleString('tr-TR')} ₺
          </div>
          <div className="text-[10px] mt-2 font-black uppercase tracking-widest text-emerald-600/60 flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
            PLANIN %{totalPlanned > 0 ? Math.round((totalPaid / totalPlanned) * 100) : 0} TAMAMLANDI
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      {totalPlanned > 0 && (
        <div className="h-2 bg-slate-100 rounded-full overflow-hidden flex">
          <div
            className="bg-emerald-500 h-full transition-all duration-500"
            style={{ width: `${(totalPaid / totalPlanned) * 100}%` }}
          />
        </div>
      )}

      {/* Milestones List */}
      <div className="premium-card overflow-hidden border-none shadow-premium/5">
        <div className="px-10 py-6 border-b border-slate-50 flex justify-between items-center bg-slate-50/30">
          <div>
            <h3 className="font-display font-black text-slate-800 text-xl tracking-tighter uppercase flex items-center gap-3">
              <Calendar size={20} className="text-primary" />
              Ödeme Takvimi
            </h3>
            <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mt-1">TAHSİLAT DÖNGÜSÜ VE MİLESTONELAR</p>
          </div>
          {!isCustomer && (
            <button
              onClick={() => handleOpenModal()}
              className="premium-button-primary shadow-primary/20 py-2.5"
            >
              <Plus size={18} /> YENİ PLAN EKLE
            </button>
          )}
        </div>

        {milestones.length > 0 ? (
          <div className="divide-y divide-slate-50">
            {milestones.map((milestone) => (
              <div
                key={milestone.id}
                className={`p-8 hover:bg-slate-50/50 transition-all duration-300 flex items-center justify-between group ${milestone.isPaid ? 'bg-emerald-50/20' : ''}`}
              >
                <div className="flex items-center gap-8">
                  <div
                    onClick={() => !isCustomer && handleToggleStatus(milestone)}
                    className={`w-14 h-14 rounded-radius-component flex items-center justify-center cursor-pointer transition-all duration-500 shadow-inner group/status ${milestone.isPaid
                      ? 'bg-emerald-500 text-white shadow-emerald-200'
                      : 'bg-white border-2 border-slate-100 text-slate-200 hover:border-primary/30 hover:text-primary/30'
                      }`}
                  >
                    <CheckCircle
                      size={28}
                      className={`transition-all duration-500 ${milestone.isPaid ? 'scale-110 rotate-0' : 'scale-75 -rotate-12 group-hover/status:scale-100 group-hover/status:rotate-0'}`}
                    />
                  </div>
                  <div>
                    <div className="font-display font-black text-slate-800 text-xl tracking-tight flex items-center gap-4">
                      {milestone.title}
                      {milestone.isPaid && (
                        <span className="text-[10px] font-black bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full uppercase tracking-widest shadow-sm">
                          ÖDENDİ
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-6 mt-2">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2 bg-slate-50 px-2 py-0.5 rounded border border-slate-100">
                        <Calendar size={12} className="text-slate-300" />
                        VADE: {milestone.dueDate
                          ? new Date(milestone.dueDate).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })
                          : 'BELİRTİLMEDİ'}
                      </p>
                      {milestone.description && (
                        <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest italic flex items-center gap-2">
                          <AlertCircle size={12} />
                          {milestone.description}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-10">
                  <div className="text-right">
                    <div className="font-display font-black text-slate-800 text-2xl tracking-tighter group-hover:text-primary transition-colors">
                      {milestone.amount.toLocaleString('tr-TR')} ₺
                    </div>
                    {milestone.isPaid && milestone.paidDate && (
                      <div className="text-[10px] font-black text-emerald-600 uppercase tracking-widest mt-1">
                        TAHSİLAT: {new Date(milestone.paidDate).toLocaleDateString('tr-TR')}
                      </div>
                    )}
                  </div>

                  {!isCustomer && (
                    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300 -translate-x-2 group-hover:translate-x-0">
                      <button
                        onClick={() => handleOpenModal(milestone)}
                        className="p-2 text-slate-300 hover:text-primary hover:bg-primary/5 rounded-lg transition-all"
                        title="Düzenle"
                      >
                        <Edit2 size={20} />
                      </button>
                      <button
                        onClick={() => handleDelete(milestone.id)}
                        className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                        title="Sil"
                      >
                        <Trash2 size={20} />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-20 text-center">
            <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-200">
              <Banknote size={32} />
            </div>
            <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">Henüz bir ödeme planı oluşturulmamış.</p>
            {!isCustomer && (
              <button
                onClick={() => handleOpenModal()}
                className="text-primary font-black uppercase tracking-widest text-[10px] mt-4 hover:underline"
              >
                İLK KALEMİ EKLE
              </button>
            )}
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[60] flex items-center justify-center">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl animate-in zoom-in-95 duration-200">
            <h3 className="font-bold text-xl text-slate-800 mb-4">
              {editingMilestone ? 'Ödeme Planını Düzenle' : 'Yeni Ödeme Planı Ekle'}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Başlık</label>
                <input
                  type="text"
                  required
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Örn: 1. Taksit, Peşinat..."
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Tutar (TL)
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    step="0.01"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Vade Tarihi
                  </label>
                  <input
                    type="date"
                    required
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                    value={formData.dueDate}
                    onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                  />
                </div>
              </div>

              {/* Payment Status Fields */}
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 space-y-3">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="isPaid"
                    checked={formData.isPaid}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        isPaid: e.target.checked,
                        paidDate:
                          e.target.checked && !formData.paidDate
                            ? new Date().toISOString().split('T')[0]
                            : formData.paidDate
                      })
                    }
                    className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500 border-gray-300"
                  />
                  <label htmlFor="isPaid" className="text-sm font-medium text-slate-800">
                    Ödeme Alındı Olarak İşaretle
                  </label>
                </div>

                {formData.isPaid && (
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Tahsilat Tarihi
                    </label>
                    <input
                      type="date"
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                      value={formData.paidDate}
                      onChange={(e) => setFormData({ ...formData, paidDate: e.target.value })}
                    />
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Açıklama</label>
                <textarea
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 h-20 resize-none"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 px-4 py-2 border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50 font-medium"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium shadow-sm hover:shadow"
                >
                  {editingMilestone ? 'Güncelle' : 'Ekle'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProjectPaymentPlan;
