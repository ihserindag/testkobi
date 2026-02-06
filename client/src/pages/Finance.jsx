import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import {
  FileText,
  Plus,
  AlertCircle,
  CheckCircle2,
  Clock,
  CheckSquare,
  XCircle,
  AlertTriangle,
  TrendingUp,
  Target,
  Gift,
  DollarSign
} from 'lucide-react';
import useAuthStore from '../store/useAuthStore';
import PageHeader from '../components/PageHeader';
import EmptyState from '../components/EmptyState';
import { Skeleton } from '../components/ui/skeleton';

const Finance = () => {
  const { user } = useAuthStore();
  const [stats, setStats] = useState({
    totalRevenue: 0,
    pendingCollection: 0,
    pendingCount: 0,
    monthlyTarget: 1000000, // Default value
    monthlyTargetProgress: 0, // Default value
    totalBenefits: 0 // Default value
  });
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [deleteModal, setDeleteModal] = useState({ show: false, id: null });
  const [customers, setCustomers] = useState([]);
  const [projects, setProjects] = useState([]);
  const [formData, setFormData] = useState({
    customerId: '',
    projectId: '',
    amount: '',
    dueDate: '',
    installmentNo: 1,
    totalInstallments: 1
  });

  const loadFormData = async () => {
    try {
      const [custRes, projRes] = await Promise.all([
        api.get('/api/customers'),
        api.get('/api/projects')
      ]);
      const cData = custRes.data.data || custRes.data;
      const pData = projRes.data.data || projRes.data;
      setCustomers(Array.isArray(cData) ? cData : cData.customers || []);
      setProjects(Array.isArray(pData) ? pData : pData.projects || []);
    } catch (error) {
      console.error('Error loading form data', error);
    }
  };

  const fetchData = async () => {
    try {
      const [invoicesRes, statsRes] = await Promise.all([
        api.get('/api/finance/invoices'),
        api.get('/api/finance/stats')
      ]);

      setInvoices(invoicesRes.data.data || invoicesRes.data);
      const sData = statsRes.data.data || statsRes.data;
      setStats(sData);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching finance data', error);
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchData();
    loadFormData();
  }, []);

  const handleCreateInvoice = async (e) => {
    e.preventDefault();
    try {
      await api.post('/api/finance/invoices', formData);
      setShowModal(false);
      setFormData({
        customerId: '',
        projectId: '',
        amount: '',
        dueDate: '',
        installmentNo: 1,
        totalInstallments: 1
      });
      fetchData();
      // toast might be better but page uses alert/console.error
    } catch (error) {
      console.error(error);
      alert(error.message || 'Fatura oluşturulamadı');
    }
  };

  const handleDeleteInvoice = (id) => {
    setDeleteModal({ show: true, id });
  };

  const confirmDelete = async () => {
    try {
      await api.delete(`/api/finance/invoices/${deleteModal.id}`);
      setDeleteModal({ show: false, id: null });
      fetchData();
    } catch (error) {
      console.error(error);
      alert('Silinemedi');
    }
  };

  const handleToggleStatus = async (invoice) => {
    try {
      await api.patch(`/api/finance/invoices/${invoice.id}`, { isPaid: !invoice.isPaid });
      fetchData();
    } catch (error) {
      console.error(error);
      alert('Durum güncellenemedi');
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(amount);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('tr-TR');
  };

  const getStatusBadge = (invoice) => {
    if (invoice.isPaid || invoice.status === 'PAID') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800">
          <CheckCircle2 size={14} /> Ödendi
        </span>
      );
    }

    if (invoice.status === 'PARTIAL' || (invoice.paidAmount > 0 && !invoice.isPaid)) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
          <Clock size={14} /> Kısmen Ödendi
        </span>
      );
    }

    // Check overdue
    const isOverdue = new Date(invoice.dueDate) < new Date();
    if (isOverdue) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
          <AlertCircle size={14} /> Gecikmiş
        </span>
      );
    }

    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-800">
        <Clock size={14} /> Bekliyor
      </span>
    );
  };

  if (loading) {
    return (
      <div className="p-8">
        <Skeleton className="h-12 w-[300px] mb-8" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-10">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-40 rounded-3xl" />
          ))}
        </div>
        <div className="premium-card p-1">
          <Skeleton className="h-[400px] w-full" />
        </div>
      </div>
    );
  }

  // Filter projects based on selected customer
  const filteredProjects = formData.customerId
    ? projects.filter((p) => p.customerId === parseInt(formData.customerId))
    : [];

  return (
    <div>
      <PageHeader
        title="Finans"
        actions={
          user?.role !== 'CUSTOMER' && (
            <button
              onClick={() => setShowModal(true)}
              className="premium-button-primary shadow-primary/20"
            >
              <Plus size={20} />
              YENİ FATURA
            </button>
          )
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-10">
        <div className="premium-card p-8 group">
          <div className="p-3.5 mb-4 rounded-radius-component bg-emerald-50 text-emerald-500 w-fit transition-all duration-300 group-hover:scale-110">
            <TrendingUp size={24} />
          </div>
          <span className="text-3xl font-display font-black text-slate-800 tracking-tighter block">
            {formatCurrency(stats.totalRevenue || 0)}
          </span>
          <span className="text-[11px] text-slate-400 font-black uppercase tracking-[0.2em] mt-3 block group-hover:text-emerald-500 transition-colors">
            TOPLAM GELİR (TAHSİL EDİLEN)
          </span>
        </div>

        <div className="premium-card p-8 group">
          <div className="p-3.5 mb-4 rounded-radius-component bg-amber-50 text-amber-500 w-fit transition-all duration-300 group-hover:scale-110">
            <Clock size={24} />
          </div>
          <span className="text-3xl font-display font-black text-slate-800 tracking-tighter block">
            {formatCurrency(stats.pendingCollection || 0)}
          </span>
          <span className="text-[11px] text-slate-400 font-black uppercase tracking-[0.2em] mt-3 block group-hover:text-amber-500 transition-colors">
            BEKLEYEN TAHSİLAT ({stats.pendingCount || 0} ADET)
          </span>
        </div>

        {user?.role === 'customer' ? (
          <div className="premium-card p-8 group">
            <div className="p-3.5 mb-4 rounded-radius-component bg-green-50 text-green-500 w-fit transition-all duration-300 group-hover:scale-110">
              <Gift size={24} />
            </div>
            <span className="text-3xl font-display font-black text-slate-800 tracking-tighter block">
              {formatCurrency(stats.totalBenefits || 0)}
            </span>
            <span className="text-[11px] text-slate-400 font-black uppercase tracking-[0.2em] mt-3 block group-hover:text-green-500 transition-colors">
              SAĞLANAN HİBE/TEŞVİK
            </span>
          </div>
        ) : (
          <div className="premium-card p-8 group">
            <div className="p-3.5 mb-4 rounded-radius-component bg-indigo-50 text-indigo-500 w-fit transition-all duration-300 group-hover:scale-110">
              <Target size={24} />
            </div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-3xl font-display font-black text-slate-800 tracking-tighter">
                {formatCurrency(stats.monthlyTarget || 1000000)}
              </span>
              <span className="text-xs font-black text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">
                %{Math.round(stats.monthlyTargetProgress || 45)}
              </span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-1.5 mb-3 overflow-hidden">
              <div
                className="bg-indigo-500 h-1.5 rounded-full transition-all duration-1000"
                style={{ width: `${Math.round(stats.monthlyTargetProgress || 45)}%` }}
              ></div>
            </div>
            <span className="text-[11px] text-slate-400 font-black uppercase tracking-[0.2em] group-hover:text-indigo-500 transition-colors">
              BU AY HEDEF ANALİZİ
            </span>
          </div>
        )}
      </div>

      {/* Invoices Table */}
      <div className="premium-card overflow-hidden">
        <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <div>
            <h3 className="font-display font-black text-slate-800 flex items-center gap-2.5 text-xl tracking-tighter">
              <div className="p-2 bg-white rounded-lg shadow-sm">
                <FileText size={20} className="text-primary" />
              </div>
              Fatura Listesi
            </h3>
            <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest mt-1">
              GÜNCEL FİNANSAL KAYITLAR VE TAHSİLAT DURUMU
            </p>
          </div>
        </div>
        <table className="w-full text-left">
          <thead>
            <tr className="bg-slate-50/50 text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">
              <th className="px-8 py-5">FATURA NO</th>
              <th className="px-8 py-5">MÜŞTERİ / PROJE</th>
              <th className="px-8 py-5">TUTAR</th>
              <th className="px-8 py-5">VADE TARİHİ</th>
              <th className="px-8 py-5">TAKSİT</th>
              <th className="px-8 py-5">DURUM</th>
              <th className="px-8 py-5 text-right">İŞLEMLER</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {invoices.map((inv) => (
              <tr key={inv.id} className="hover:bg-slate-50/30 transition-colors group">
                <td className="px-8 py-6 font-mono font-bold text-slate-400 text-xs">
                  INV-{inv.id.toString().padStart(3, '0')}
                </td>
                <td className="px-8 py-6">
                  <div className="font-bold text-slate-800 text-sm group-hover:text-primary transition-colors">{inv.customer.companyName}</div>
                  {inv.project && (
                    <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">{inv.project.name}</div>
                  )}
                </td>
                <td className="px-8 py-6 font-display font-black text-slate-800 text-base tracking-tight">
                  {formatCurrency(inv.amount)}
                </td>
                <td className="px-8 py-6 text-slate-500 text-xs font-bold">{formatDate(inv.dueDate)}</td>
                <td className="px-8 py-6">
                  <span className="text-[10px] font-black text-slate-400 bg-slate-100 px-2 py-1 rounded">
                    {inv.installmentNo} / {inv.totalInstallments}
                  </span>
                </td>
                <td className="px-8 py-6">{getStatusBadge(inv)}</td>
                <td className="px-8 py-6">
                  {user?.role !== 'CUSTOMER' && (
                    <div className="flex items-center justify-end gap-3 opacity-0 group-hover:opacity-100 transition-all translate-x-2 group-hover:translate-x-0">
                      <button
                        onClick={() => handleToggleStatus(inv)}
                        className={`text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-lg border transition-all ${inv.isPaid
                          ? 'bg-white border-slate-200 text-slate-400 hover:text-amber-600 hover:border-amber-200'
                          : 'bg-emerald-50 border-emerald-100 text-emerald-600 hover:bg-emerald-100'
                          }`}
                      >
                        {inv.isPaid ? 'İPTAL ET' : 'ÖDENDİ YAP'}
                      </button>
                      <button
                        onClick={() => handleDeleteInvoice(inv.id)}
                        className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                        title="Sil"
                      >
                        <XCircle size={18} />
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {invoices.length === 0 && (
          <EmptyState
            title="Henüz fatura bulunmuyor"
            description="Sistemde fatura kaydı yok. İlk faturanızı oluşturarak başlayın."
            actionText="Yeni Fatura Oluştur"
            onAction={() => setShowModal(true)}
          />
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {deleteModal.show && (
        <div className="fixed inset-0 bg-black/50 z-[60] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm shadow-xl p-6 text-center animate-in fade-in zoom-in duration-200">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4 text-red-600">
              <AlertCircle size={32} />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">Faturayı Sil?</h3>
            <p className="text-slate-500 mb-6">
              Bu işlem geri alınamaz. Devam etmek istiyor musunuz?
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteModal({ show: false, id: null })}
                className="flex-1 py-3 bg-slate-100 text-slate-700 rounded-xl font-bold transition-colors hover:bg-slate-200"
              >
                İptal
              </button>
              <button
                onClick={confirmDelete}
                className="flex-1 py-3 bg-red-600 text-white rounded-xl font-bold hover:bg-red-700 transition-colors"
              >
                Sil
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create Invoice Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-xl animate-in fade-in zoom-in duration-200">
            <div className="p-6 border-b border-slate-100">
              <h2 className="text-xl font-bold text-slate-800">Yeni Fatura Kes</h2>
            </div>
            <form onSubmit={handleCreateInvoice} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Müşteri</label>
                <select
                  required
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                  value={formData.customerId}
                  onChange={(e) =>
                    setFormData({ ...formData, customerId: e.target.value, projectId: '' })
                  }
                >
                  <option value="">Seçiniz</option>
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.companyName}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Proje (Opsiyonel)
                </label>
                <select
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                  value={formData.projectId}
                  onChange={(e) => setFormData({ ...formData, projectId: e.target.value })}
                  disabled={!formData.customerId}
                >
                  <option value="">Proje Yok</option>
                  {filteredProjects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Tutar (TL)
                  </label>
                  <input
                    required
                    type="number"
                    className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Vade Tarihi
                  </label>
                  <input
                    required
                    type="date"
                    className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                    value={formData.dueDate}
                    onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                  />
                </div>
              </div>

              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                <label className="block text-sm font-bold text-slate-700 mb-2">
                  Ödeme Planı / Taksit
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min="1"
                    className="w-20 px-3 py-1 border border-slate-300 rounded text-center"
                    value={formData.installmentNo}
                    onChange={(e) => setFormData({ ...formData, installmentNo: e.target.value })}
                  />
                  <span className="text-slate-500">/</span>
                  <input
                    type="number"
                    min="1"
                    className="w-20 px-3 py-1 border border-slate-300 rounded text-center"
                    value={formData.totalInstallments}
                    onChange={(e) =>
                      setFormData({ ...formData, totalInstallments: e.target.value })
                    }
                  />
                  <span className="text-xs text-slate-500 ml-2">(Kaçıncı taksit / Toplam)</span>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium"
                >
                  Oluştur
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Finance;
