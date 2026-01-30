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
    const totalPaid = milestones.filter(m => m.isPaid).reduce((sum, m) => sum + m.amount, 0);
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
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
                    <div className="text-slate-500 text-xs font-medium uppercase tracking-wider mb-1">Toplam Sözleşme</div>
                    <div className="text-2xl font-bold text-slate-800">{contractAmount.toLocaleString('tr-TR')} ₺</div>
                </div>
                <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
                    <div className="text-slate-500 text-xs font-medium uppercase tracking-wider mb-1">Planlanan Toplam</div>
                    <div className={`text-2xl font-bold ${totalPlanned > contractAmount ? 'text-red-600' : 'text-blue-600'}`}>
                        {totalPlanned.toLocaleString('tr-TR')} ₺
                    </div>
                    {contractAmount > 0 && (
                        <div className="text-xs mt-1 text-slate-400">
                            {remainingBudget > 0
                                ? `${remainingBudget.toLocaleString('tr-TR')} ₺ daha planlanabilir`
                                : totalPlanned > contractAmount
                                    ? 'Bütçe aşıldı!'
                                    : 'Tamamı planlandı'}
                        </div>
                    )}
                </div>
                <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
                    <div className="text-slate-500 text-xs font-medium uppercase tracking-wider mb-1">Gerçekleşen Tahsilat</div>
                    <div className="text-2xl font-bold text-emerald-600">{totalPaid.toLocaleString('tr-TR')} ₺</div>
                    <div className="text-xs mt-1 text-slate-400">
                        Planın %{totalPlanned > 0 ? Math.round((totalPaid / totalPlanned) * 100) : 0} tamamlandı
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
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                    <h3 className="font-bold text-slate-800 flex items-center gap-2">
                        <Calendar size={18} className="text-blue-500" />
                        Ödeme Takvimi
                    </h3>
                    {!isCustomer && (
                        <button
                            onClick={() => handleOpenModal()}
                            className="text-sm bg-blue-600 text-white px-3 py-1.5 rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-1 font-medium shadow-sm hover:shadow"
                        >
                            <Plus size={16} /> Yeni Plan Ekle
                        </button>
                    )}
                </div>

                {milestones.length > 0 ? (
                    <div className="divide-y divide-slate-100">
                        {milestones.map((milestone) => (
                            <div key={milestone.id} className={`p-4 hover:bg-slate-50 transition-colors flex items-center justify-between ${milestone.isPaid ? 'bg-emerald-50/30' : ''}`}>
                                <div className="flex items-center gap-4">
                                    <div
                                        onClick={() => !isCustomer && handleToggleStatus(milestone)}
                                        className={`w-10 h-10 rounded-full flex items-center justify-center cursor-pointer transition-all ${milestone.isPaid
                                            ? 'bg-emerald-100 text-emerald-600 shadow-sm'
                                            : 'bg-white border-2 border-slate-200 text-slate-300 hover:border-slate-300'
                                            }`}
                                    >
                                        <CheckCircle size={20} className={milestone.isPaid ? 'opacity-100' : 'opacity-0 hover:opacity-100'} />
                                    </div>
                                    <div>
                                        <div className="font-bold text-slate-800 flex items-center gap-2">
                                            {milestone.title}
                                            {milestone.isPaid && <span className="text-[10px] bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full">ÖDENDİ</span>}
                                        </div>
                                        <div className="text-sm text-slate-500 flex items-center gap-3 mt-0.5">
                                            <span className="flex items-center gap-1">
                                                <Calendar size={12} />
                                                {milestone.dueDate ? new Date(milestone.dueDate).toLocaleDateString('tr-TR') : 'Tarih Yok'}
                                            </span>
                                            {milestone.description && <span>• {milestone.description}</span>}
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-6">
                                    <div className="text-right">
                                        <div className="font-bold text-slate-800 text-lg">
                                            {milestone.amount.toLocaleString('tr-TR')} ₺
                                        </div>
                                        {milestone.isPaid && milestone.paidDate && (
                                            <div className="text-xs text-emerald-600 font-medium">
                                                Tahsilat: {new Date(milestone.paidDate).toLocaleDateString('tr-TR')}
                                            </div>
                                        )}
                                    </div>

                                    {!isCustomer && (
                                        <div className="flex items-center gap-2">
                                            <button
                                                onClick={() => handleOpenModal(milestone)}
                                                className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                            >
                                                <Edit2 size={16} />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(milestone.id)}
                                                className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="p-12 text-center text-slate-400">
                        <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300">
                            <Banknote size={32} />
                        </div>
                        <p>Henüz bir ödeme planı oluşturulmamış.</p>
                        {!isCustomer && (
                            <button onClick={() => handleOpenModal()} className="text-blue-600 font-medium hover:underline mt-2">
                                İlk kalemi ekle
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
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Tutar (TL)</label>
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
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Vade Tarihi</label>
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
                                        onChange={(e) => setFormData({
                                            ...formData,
                                            isPaid: e.target.checked,
                                            paidDate: e.target.checked && !formData.paidDate ? new Date().toISOString().split('T')[0] : formData.paidDate
                                        })}
                                        className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500 border-gray-300"
                                    />
                                    <label htmlFor="isPaid" className="text-sm font-medium text-slate-800">
                                        Ödeme Alındı Olarak İşaretle
                                    </label>
                                </div>

                                {formData.isPaid && (
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">Tahsilat Tarihi</label>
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
