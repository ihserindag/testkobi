import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Briefcase, FileText, DollarSign, Calendar, User } from 'lucide-react';
import axios from 'axios';

const ProposalModal = ({ customer, onClose }) => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: `${customer.companyName} - Hizmet Teklifi`,
    description: '',
    startDate: '',
    endDate: '',
    contractAmount: '',
    customerId: customer.id
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');

      // Create project
      const projectRes = await axios.post('/api/projects', formData, {
        headers: { Authorization: `Bearer ${token}` }
      });

      // Update customer status to CLOSED
      await axios.patch(
        `/api/customers/${customer.id}`,
        { leadStatus: 'CLOSED' },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      onClose();
      navigate(`/projects/${projectRes.data.id}`);
    } catch (error) {
      console.error('Error creating project:', error);
      alert('Proje oluşturulamadı');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-200 flex flex-col">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center">
          <div>
            <h2 className="text-xl font-bold text-slate-800">Teklif Oluştur - Proje Dönüştür</h2>
            <p className="text-sm text-slate-500 mt-1">{customer.companyName}</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">Proje Adı</label>
            <input
              required
              type="text"
              className="w-full px-4 py-2.5 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Örn: Web Sitesi Geliştirme"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">Proje Açıklaması</label>
            <textarea
              required
              rows={3}
              className="w-full px-4 py-2.5 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              placeholder="Projenin kapsamını açıklayın..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">
                Başlangıç Tarihi
              </label>
              <div className="relative">
                <Calendar
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  required
                  type="date"
                  className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                  value={formData.startDate}
                  onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Bitiş Tarihi</label>
              <div className="relative">
                <Calendar
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  required
                  type="date"
                  className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                  value={formData.endDate}
                  onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">
                Sözleşme Tutarı (₺)
              </label>
              <div className="relative">
                <DollarSign
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  required
                  type="number"
                  step="0.01"
                  min="0"
                  className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="0.00"
                  value={formData.contractAmount}
                  onChange={(e) => setFormData({ ...formData, contractAmount: e.target.value })}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Durum</label>
              <div className="relative">
                <Briefcase
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <select
                  className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  value={formData.status || 'PLANNED'}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                >
                  <option value="PLANNED">Planlanan</option>
                  <option value="ACTIVE">Aktif</option>
                </select>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2.5 text-slate-600 hover:bg-slate-100 rounded-lg font-medium transition-colors"
            >
              İptal
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors flex items-center gap-2"
            >
              <FileText size={18} />
              Proje Oluştur
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProposalModal;
