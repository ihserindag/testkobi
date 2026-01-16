import React, { useState, useEffect } from 'react';
import KanbanBoard from '../components/KanbanBoard';
import VisualFunnel from '../components/VisualFunnel';
import { LayoutGrid, BarChart3, Plus, X, User, Phone, Mail, Building2, Filter } from 'lucide-react';
import axios from 'axios';
import PageHeader from '../components/PageHeader';
import ProposalModal from '../components/ProposalModal';

const Funnel = () => {
  const [view, setView] = useState('board');
  const [data, setData] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [showProposalModal, setShowProposalModal] = useState(null);

  const [formData, setFormData] = useState({
    companyName: '',
    contactName: '',
    email: '',
    phone: '',
    leadStatus: 'POTENTIAL'
  });

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('/api/funnel', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setData(res.data.data || res.data);
    } catch (error) {
      console.error(error);
    }
  };

  const handleCreateCandidate = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      await axios.post('/api/customers', formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setShowModal(false);
      setFormData({
        companyName: '',
        contactName: '',
        email: '',
        phone: '',
        leadStatus: 'POTENTIAL'
      });
      fetchData();
      window.location.reload();
    } catch (error) {
      console.error(error);
      alert('Aday oluşturulamadı');
    }
  };

  const handleConvertToProject = (customer) => {
    setShowProposalModal(customer);
  };

  useEffect(() => {
    fetchData();
  }, [view]);

  return (
    <div className="h-full flex flex-col">
      <PageHeader
        title="Satış Hunisi"
        description="Müşteri adaylarını ve fırsatları yönetin"
        icon={Filter}
        actions={
          <div className="flex items-center gap-4">
            <div className="bg-slate-100 p-1 rounded-lg flex items-center">
              <button
                onClick={() => setView('board')}
                className={`p-2 rounded-md transition-colors ${view === 'board' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}
              >
                <LayoutGrid size={20} />
              </button>
              <button
                onClick={() => setView('chart')}
                className={`p-2 rounded-md transition-colors ${view === 'chart' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}
              >
                <BarChart3 size={20} />
              </button>
            </div>
            <button
              onClick={() => setShowModal(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2"
            >
              <Plus size={20} />
              Yeni Aday
            </button>
          </div>
        }
      />

      <div className="flex-1 min-h-0">
        {view === 'board' ? (
          <KanbanBoard onConvertToProject={handleConvertToProject} />
        ) : (
          <div className="max-w-4xl mx-auto mt-8">
            {data ? (
              <VisualFunnel data={data} />
            ) : (
              <div className="text-center text-slate-400 mt-12">Veriler Yükleniyor...</div>
            )}
          </div>
        )}

        {/* Proposal Modal */}
        {showProposalModal && (
          <ProposalModal customer={showProposalModal} onClose={() => setShowProposalModal(null)} />
        )}

        {/* Add Candidate Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl animate-in fade-in zoom-in duration-200">
              <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                <h2 className="text-xl font-bold text-slate-800">Yeni Aday Ekle</h2>
                <button
                  onClick={() => setShowModal(false)}
                  className="text-slate-400 hover:text-slate-600"
                >
                  <X size={24} />
                </button>
              </div>
              <form onSubmit={handleCreateCandidate} className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Firma Adı</label>
                  <div className="relative">
                    <Building2
                      size={18}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      required
                      className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                      placeholder="Firma Adı"
                      value={formData.companyName}
                      onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Yetkili Kişi
                  </label>
                  <div className="relative">
                    <User
                      size={18}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                      placeholder="Ad Soyad"
                      value={formData.contactName}
                      onChange={(e) => setFormData({ ...formData, contactName: e.target.value })}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">E-Posta</label>
                  <div className="relative">
                    <Mail
                      size={18}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      type="email"
                      className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                      placeholder="ornek@sirket.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Telefon</label>
                  <div className="relative">
                    <Phone
                      size={18}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                      placeholder="05..."
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    />
                  </div>
                </div>

                <div className="pt-4 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="px-4 py-2 text-slate-500 hover:bg-slate-100 rounded-lg font-medium"
                  >
                    İptal
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium"
                  >
                    Kaydet
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Funnel;
