import React, { useState, useEffect } from 'react';
import axios from '../api/axios';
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
import StatCard from '../components/StatCard'; // Assuming StatCard is a new component to be imported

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

  useEffect(() => {
    fetchData();
    loadFormData();
  }, []);

  const loadFormData = async () => {
    const token = localStorage.getItem('token');
    try {
      const [custRes, projRes] = await Promise.all([
        axios.get('/api/customers', { headers: { Authorization: `Bearer ${token}` } }),
        axios.get('/api/projects', { headers: { Authorization: `Bearer ${token}` } })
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
      const token = localStorage.getItem('token');
      const [invoicesRes, statsRes] = await Promise.all([
        axios.get('/api/finance/invoices', { headers: { Authorization: `Bearer ${token}` } }),
        axios.get('/api/finance/stats', { headers: { Authorization: `Bearer ${token}` } })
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

  const handleCreateInvoice = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const res = await axios.post('/api/finance/invoices', formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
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
      const token = localStorage.getItem('token');
      await axios.delete(`/api/finance/invoices/${deleteModal.id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setDeleteModal({ show: false, id: null });
      fetchData();
    } catch (error) {
      console.error(error);
      alert('Silinemedi');
    }
  };

  const handleToggleStatus = async (invoice) => {
    try {
      const token = localStorage.getItem('token');
      await axios.patch(
        `/api/finance/invoices/${invoice.id}`,
        { isPaid: !invoice.isPaid },
        { headers: { Authorization: `Bearer ${token}` } }
      );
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
    if (invoice.isPaid) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800">
          <CheckCircle2 size={14} /> Ödendi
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

  if (loading) return <div className="p-6">Yükleniyor...</div>;

  // Filter projects based on selected customer
  const filteredProjects = formData.customerId
    ? projects.filter((p) => p.customerId === parseInt(formData.customerId))
    : [];

  return (
    <div>
      <PageHeader
        title="Finans"
        description="Gelir, gider ve fatura takibi"
        icon={FileText}
        actions={
          user?.role !== 'CUSTOMER' && (
            <button
              onClick={() => setShowModal(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2"
            >
              <Plus size={18} />
              Yeni Fatura
            </button>
          )
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border-l-4 border-blue-500">
          <p className="text-slate-500 text-sm font-medium">Toplam Gelir</p>
          <div className="flex items-end justify-between mt-2">
            <h3 className="text-2xl font-bold text-slate-900">
              {formatCurrency(stats.totalRevenue || 0)}
            </h3>
            <span className="text-blue-600 text-sm font-medium bg-blue-50 px-2 py-1 rounded">
              Tahsil Edilen
            </span>
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border-l-4 border-amber-500">
          <p className="text-slate-500 text-sm font-medium">Bekleyen Tahsilat</p>
          <div className="flex items-end justify-between mt-2">
            <h3 className="text-2xl font-bold text-slate-900">
              {formatCurrency(stats.pendingCollection || 0)}
            </h3>
            <span className="text-amber-600 text-sm font-medium bg-amber-50 px-2 py-1 rounded">
              {stats.pendingCount || 0} Adet
            </span>
          </div>
        </div>

        {user?.role === 'customer' ? (
          <div className="bg-white p-6 rounded-xl shadow-sm border-l-4 border-green-500">
            <p className="text-slate-500 text-sm font-medium">Sağlanan Hibe/Teşvik</p>
            <div className="flex items-end justify-between mt-2">
              <h3 className="text-2xl font-bold text-slate-900">
                {formatCurrency(stats.totalBenefits || 0)}
              </h3>
              <span className="text-green-600 text-sm font-medium bg-green-50 px-2 py-1 rounded">
                Toplam
              </span>
            </div>
          </div>
        ) : (
          <div className="bg-white p-6 rounded-xl shadow-sm border-l-4 border-purple-500">
            <p className="text-slate-500 text-sm font-medium">Bu Ay Hedef</p>
            <div className="flex items-end justify-between mt-2">
              <h3 className="text-2xl font-bold text-slate-900">₺1,000,000</h3>
              <span className="text-purple-600 text-sm font-medium bg-purple-50 px-2 py-1 rounded">
                %45
              </span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-1.5 mt-3">
              <div className="bg-purple-500 h-1.5 rounded-full" style={{ width: '45%' }}></div>
            </div>
          </div>
        )}
      </div>

      {/* Invoices Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex justify-between items-center bg-slate-50/50">
          <h3 className="font-semibold text-slate-800 flex items-center gap-2">
            <FileText size={18} className="text-slate-400" />
            Fatura Listesi
          </h3>
        </div>
        <table className="w-full text-left text-sm text-slate-600">
          <thead className="bg-slate-50 text-slate-500 font-medium border-b border-slate-200">
            <tr>
              <th className="px-6 py-4">Fatura No</th>
              <th className="px-6 py-4">Müşteri / Proje</th>
              <th className="px-6 py-4">Tutar</th>
              <th className="px-6 py-4">Vade Tarihi</th>
              <th className="px-6 py-4">Taksit</th>
              <th className="px-6 py-4">Durum</th>
              <th className="px-6 py-4">İşlem</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {invoices.map((inv) => (
              <tr key={inv.id} className="hover:bg-slate-50/50 transition-colors">
                <td className="px-6 py-4 font-medium text-slate-900">
                  INV-{inv.id.toString().padStart(3, '0')}
                </td>
                <td className="px-6 py-4">
                  <div className="font-medium text-slate-800">{inv.customer.companyName}</div>
                  {inv.project && <div className="text-xs text-slate-400">{inv.project.name}</div>}
                </td>
                <td className="px-6 py-4 font-medium">{formatCurrency(inv.amount)}</td>
                <td className="px-6 py-4 text-slate-400">{formatDate(inv.dueDate)}</td>
                <td className="px-6 py-4 text-slate-400">
                  {inv.installmentNo} / {inv.totalInstallments}
                </td>
                <td className="px-6 py-4">{getStatusBadge(inv)}</td>
                {user?.role !== 'CUSTOMER' && (
                  <td className="px-6 py-4 flex items-center gap-3">
                    <button
                      onClick={() => handleToggleStatus(inv)}
                      className={`flex items-center gap-1 text-xs font-bold px-2 py-1 rounded border transition-colors ${inv.isPaid
                        ? 'bg-white border-slate-200 text-slate-500 hover:text-amber-600 hover:border-amber-200'
                        : 'bg-emerald-50 border-emerald-200 text-emerald-600 hover:bg-emerald-100'
                        }`}
                    >
                      {inv.isPaid ? 'İptal Et' : 'Ödendi Yap'}
                    </button>
                    <button
                      onClick={() => handleDeleteInvoice(inv.id)}
                      className="text-red-400 hover:text-red-600"
                    >
                      Sil
                    </button>
                  </td>
                )}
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
      {
        deleteModal.show && (
          <div className="fixed inset-0 bg-black/50 z-[60] flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl w-full max-w-sm shadow-xl p-6 text-center animate-in fade-in zoom-in duration-200">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4 text-red-600">
                <AlertCircle size={32} />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">Faturayı Sil?</h3>
              <p className="text-slate-500 mb-6">Bu işlem geri alınamaz. Devam etmek istiyor musunuz?</p>
              <div className="flex gap-3">
                <button onClick={() => setDeleteModal({ show: false, id: null })} className="flex-1 py-3 bg-slate-100 text-slate-700 rounded-xl font-bold transition-colors hover:bg-slate-200">İptal</button>
                <button onClick={confirmDelete} className="flex-1 py-3 bg-red-600 text-white rounded-xl font-bold hover:bg-red-700 transition-colors">Sil</button>
              </div>
            </div>
          </div>
        )
      }

      {/* Create Invoice Modal */}
      {
        showModal && (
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
        )
      }
    </div >
  );
};

export default Finance;
