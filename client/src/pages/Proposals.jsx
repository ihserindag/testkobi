import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import { useNavigate } from 'react-router-dom';
import {
  FileText,
  Plus,
  FileCheck,
  FileX,
  Clock,
  Building2,
  User as UserIcon,
  DollarSign,
  ArrowRight
} from 'lucide-react';
import useAuthStore from '../store/useAuthStore';
import { toast } from 'sonner';
import PageHeader from '../components/PageHeader';
import { Skeleton } from '../components/ui/skeleton';

const Proposals = () => {
  const [proposals, setProposals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const isAdmin = user?.role === 'admin' || user?.role === 'staff';

  const [formData, setFormData] = useState({
    customerId: '',
    amount: '',
    content: ''
  });
  const [customers, setCustomers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1 });

  const fetchProposals = async (page = 1) => {
    try {
      setLoading(true);
      const res = await api.get(`/api/proposals?page=${page}&limit=12`);
      const { proposals: data, pagination: pag } = res.data.data || res.data;
      setProposals(data);
      setPagination(pag);
      setLoading(false);
    } catch {
      toast.error('Teklifler yüklenemedi');
      setLoading(false);
    }
  };

  const fetchCustomers = async () => {
    try {
      const res = await api.get('/api/customers?all=true');
      setCustomers(res.data.data?.customers || res.data.customers || res.data);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    fetchProposals(1);
    if (isAdmin) {
      fetchCustomers();
    }
  }, [isAdmin]);

  const handleCreateProposal = async (e) => {
    e.preventDefault();
    try {
      await api.post('/api/proposals', formData);
      toast.success('Teklif taslağı oluşturuldu');
      setShowModal(false);
      setFormData({ customerId: '', amount: '', content: '' });
      fetchProposals();
    } catch {
      toast.error('Teklif oluşturulamadı');
    }
  };

  const handleApprove = async (id) => {
    try {
      await api.post(`/api/proposals/${id}/approve`);
      toast.success('Teklif onaylandı ve proje oluşturuldu!');
      fetchProposals();
    } catch {
      toast.error('Onaylama işlemi başarısız');
    }
  };

  const handleReject = async (id) => {
    try {
      await api.post(`/api/proposals/${id}/reject`);
      toast.success('Teklif reddedildi');
      fetchProposals();
    } catch {
      toast.error('İşlem başarısız');
    }
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case 'APPROVED':
        return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      case 'REJECTED':
        return 'bg-rose-100 text-rose-700 border-rose-200';
      case 'SENT':
        return 'bg-blue-100 text-blue-700 border-blue-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Teklif Yönetimi"
        actions={
          isAdmin && (
            <button
              onClick={() => setShowModal(true)}
              className="premium-button-primary shadow-primary/20"
            >
              <Plus size={20} />
              YENİ TEKLİF TASLAĞI
            </button>
          )
        }
      />

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-64 rounded-[2rem]" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
          {proposals.map((proposal) => (
            <div
              key={proposal.id}
              className="premium-card p-8 group relative"
            >
              <div className="flex justify-between items-start mb-6">
                <div className="p-4 bg-primary/5 rounded-radius-component border border-primary/10 text-primary transition-all duration-300 group-hover:scale-110">
                  <FileText size={24} />
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${getStatusStyle(proposal.status)} shadow-sm`}
                >
                  {proposal.status === 'DRAFT'
                    ? 'TASLAK'
                    : proposal.status === 'APPROVED'
                      ? 'ONAYLANDI'
                      : proposal.status === 'REJECTED'
                        ? 'REDDEDİLDİ'
                        : 'GÖNDERİLDİ'}
                </span>
              </div>

              <div className="space-y-6">
                <div>
                  <h3 className="text-xl font-display font-black text-slate-800 flex items-center gap-2 tracking-tighter">
                    Teklif #{proposal.id}{' '}
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest bg-slate-50 px-2 py-0.5 rounded ml-1">v{proposal.vNo}</span>
                  </h3>
                  <div className="flex items-center gap-2 mt-2">
                    <Building2 size={14} className="text-slate-300" />
                    <p className="text-slate-500 text-xs font-bold uppercase tracking-wider truncate">
                      {proposal.customer?.companyName}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between p-4 bg-slate-50 rounded-radius-component border border-slate-100">
                  <div className="flex items-center gap-2.5 text-slate-800">
                    <div className="p-1.5 bg-white rounded shadow-sm">
                      <DollarSign size={16} className="text-emerald-500" />
                    </div>
                    <span className="text-lg font-black tracking-tighter">{proposal.amount?.toLocaleString()} ₺</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-black uppercase tracking-widest">
                    <Clock size={12} />
                    {new Date(proposal.createdAt).toLocaleDateString('tr-TR')}
                  </div>
                </div>

                {proposal.status === 'DRAFT' && !isAdmin && (
                  <div className="grid grid-cols-2 gap-4 pt-2">
                    <button
                      onClick={() => handleApprove(proposal.id)}
                      className="premium-button-primary bg-emerald-600 hover:bg-emerald-700 py-3 text-xs shadow-emerald-500/10"
                    >
                      <FileCheck size={18} /> ONAYLA
                    </button>
                    <button
                      onClick={() => handleReject(proposal.id)}
                      className="premium-button-secondary py-3 text-xs border-slate-200"
                    >
                      <FileX size={18} /> REDDET
                    </button>
                  </div>
                )}

                {proposal.project && (
                  <div className="pt-6 border-t border-slate-50 flex items-center justify-between">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Oluşturulan Proje:</span>
                    <button
                      onClick={() => navigate(`/projects/${proposal.project.id}`)}
                      className="text-primary font-black text-xs flex items-center gap-1.5 hover:gap-2 transition-all p-1"
                    >
                      {proposal.project.name} <ArrowRight size={14} />
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}

          {proposals.length === 0 && (
            <div className="col-span-full bg-white p-12 rounded-3xl text-center border-2 border-dashed border-slate-200">
              <FileText size={48} className="mx-auto text-slate-300 mb-4" />
              <p className="text-lg font-bold text-slate-400">Henüz teklif bulunmuyor.</p>
              {isAdmin && (
                <p className="text-sm text-slate-400">
                  Yeni bir teklif taslağı oluşturarak başlayabilirsiniz.
                </p>
              )}
            </div>
          )}
        </div>
      )}

      {/* Pagination UI */}
      {!loading && pagination.totalPages > 1 && (
        <div className="flex justify-center items-center gap-4 pt-8">
          <button
            disabled={pagination.page === 1}
            onClick={() => fetchProposals(pagination.page - 1)}
            className="px-4 py-2 bg-white border border-slate-200 rounded-xl font-bold text-slate-600 disabled:opacity-50 hover:bg-slate-50 transition-all"
          >
            Geri
          </button>
          <span className="text-sm font-black text-slate-400 uppercase tracking-widest">
            Sayfa {pagination.page} / {pagination.totalPages}
          </span>
          <button
            disabled={pagination.page === pagination.totalPages}
            onClick={() => fetchProposals(pagination.page + 1)}
            className="px-4 py-2 bg-white border border-slate-200 rounded-xl font-bold text-slate-600 disabled:opacity-50 hover:bg-slate-50 transition-all"
          >
            İleri
          </button>
        </div>
      )}

      {/* Create Proposal Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[2rem] w-full max-w-lg shadow-2xl animate-in zoom-in slide-in-from-bottom-4 duration-300 overflow-hidden">
            <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <div>
                <h2 className="text-2xl font-black text-slate-800 tracking-tight">
                  Yeni Teklif Taslağı 📑
                </h2>
                <p className="text-sm text-slate-500 font-medium">
                  Satışı başlatmak için ilk adımı atın.
                </p>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="p-2 hover:bg-white rounded-xl text-slate-400 hover:text-slate-600 transition-all"
              >
                <Plus size={28} className="rotate-45" />
              </button>
            </div>

            <form onSubmit={handleCreateProposal} className="p-8 space-y-6">
              <div className="space-y-4">
                <div className="relative group">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1 mb-2 block group-focus-within:text-blue-600 transition-colors">
                    Müşteri Seçimi
                  </label>
                  <div className="relative">
                    <UserIcon
                      size={20}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <select
                      required
                      value={formData.customerId}
                      onChange={(e) => setFormData({ ...formData, customerId: e.target.value })}
                      className="w-full pl-12 pr-4 py-3 bg-slate-50 border-2 border-transparent focus:bg-white focus:border-blue-600 rounded-2xl outline-none font-bold text-slate-600 transition-all appearance-none"
                    >
                      <option value="">Müşteri Seçin...</option>
                      {customers.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.companyName}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="relative group">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1 mb-2 block group-focus-within:text-emerald-600 transition-colors">
                    Teklif Tutarı (Peşin)
                  </label>
                  <div className="relative">
                    <DollarSign
                      size={20}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      type="number"
                      required
                      value={formData.amount}
                      onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                      className="w-full pl-12 pr-4 py-3 bg-slate-50 border-2 border-transparent focus:bg-white focus:border-emerald-600 rounded-2xl outline-none font-bold text-slate-600 transition-all"
                      placeholder="0.00"
                    />
                  </div>
                </div>

                <div className="relative group">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1 mb-2 block group-focus-within:text-indigo-600 transition-colors">
                    Teklif Detayı / Notlar
                  </label>
                  <textarea
                    rows="3"
                    value={formData.content}
                    onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                    className="w-full p-4 bg-slate-50 border-2 border-transparent focus:bg-white focus:border-indigo-600 rounded-2xl outline-none font-medium text-slate-600 transition-all resize-none"
                    placeholder="Teklif içeriği veya özel notlar..."
                  />
                </div>
              </div>

              <div className="flex gap-4 pt-4">
                <button
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-4 rounded-2xl font-black text-sm uppercase tracking-widest hover:shadow-xl hover:shadow-blue-500/20 active:scale-95 transition-all"
                >
                  Taslağı Oluştur
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Proposals;
