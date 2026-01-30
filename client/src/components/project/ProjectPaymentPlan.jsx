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
    // ... (calculations remain same)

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

    // ... (handleSubmit, handleDelete, handleToggleStatus remain same)

    // ... (Inside Modal Form)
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

    {/* Payment Status Fields */ }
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
                        </form >
                    </div >
                </div >
            )}
        </div >
    );
};

export default ProjectPaymentPlan;
