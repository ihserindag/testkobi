import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import {
  Building2,
  User,
  Banknote,
  FileText,
  ArrowLeft,
  Phone,
  Mail,
  MapPin,
  Briefcase,
  Calendar,
  CheckCircle,
  Clock,
  File,
  X,
  Plus,
  Send,
  AlertCircle,
  Users
} from 'lucide-react';
import EmptyState from '../components/EmptyState';
import { Skeleton } from '../components/ui/skeleton';

const CustomerDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview'); // overview, projects, financial, activities
  const [activities, setActivities] = useState([]);
  const [activityLoading, setActivityLoading] = useState(false);
  const [newActivity, setNewActivity] = useState({ type: 'NOTE', content: '' });
  const [showContractModal, setShowContractModal] = useState(false);
  const [templates, setTemplates] = useState([]); // Contract templates
  const [newContract, setNewContract] = useState({
    name: '',
    templateId: '',
    content: '' // Optional override
  });

  // Project Creation State
  const [showProjectModal, setShowProjectModal] = useState(false);
  const [projectTemplates, setProjectTemplates] = useState([]);
  const [newProject, setNewProject] = useState({
    name: '',
    templateId: '',
    description: '',
    startDate: '',
    endDate: '',
    status: 'PLANNED',
    contractAmount: '',
    type: 'GENERAL',
    budget: '',
    estimatedBenefit: ''
  });

  // Payment Modal State
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentData, setPaymentData] = useState({
    invoiceId: null,
    amount: '',
    date: new Date().toISOString().split('T')[0],
    method: 'TRANSFER',
    note: ''
  });

  const fetchCustomerDetails = async () => {
    try {
      const res = await api.get(`/api/customers/${id}`);
      setCustomer(res.data.data || res.data);
      setLoading(false);
    } catch (error) {
      console.error(error);
      setLoading(false);
    }
  };

  const fetchActivities = async () => {
    try {
      setActivityLoading(true);
      const res = await api.get(`/api/customers/${id}/activities`);
      setActivities(res.data.data || res.data);
      setActivityLoading(false);
    } catch (error) {
      console.error('Activities fetch error', error);
      setActivityLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchCustomerDetails();
    if (activeTab === 'activities') {
      fetchActivities();
    }
  }, [id, activeTab]);

  const handleCreateActivity = async (e) => {
    e.preventDefault();
    if (!newActivity.content.trim()) return;
    try {
      await api.post(`/api/customers/${id}/activities`, newActivity);
      setNewActivity({ type: 'NOTE', content: '' });
      fetchActivities();
    } catch (error) {
      alert('Aktivite kaydedilemedi');
    }
  };

  if (loading) {
    return (
      <div className="p-8 space-y-8">
        <Skeleton className="h-20 w-full rounded-2xl" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Skeleton className="h-64 rounded-2xl" />
          <Skeleton className="h-64 rounded-2xl" />
          <Skeleton className="h-64 rounded-2xl" />
        </div>
        <Skeleton className="h-96 w-full rounded-2xl" />
      </div>
    );
  }
  if (!customer) return <div className="p-8 text-center text-red-500">Müşteri bulunamadı</div>;

  const tabs = [
    { id: 'overview', label: 'Genel Bakış', icon: <Building2 size={18} /> },
    { id: 'projects', label: 'Projeler', icon: <Briefcase size={18} /> },
    { id: 'financial', label: 'Finansal & Faturalar', icon: <Banknote size={18} /> },
    { id: 'activities', label: 'Etkileşim Geçmişi', icon: <Clock size={18} /> }
  ];

  const getStatusInfo = (status) => {
    switch (status) {
      case 'POTENTIAL':
        return { label: 'Potansiyel', color: 'bg-blue-100 text-blue-700' };
      case 'CONTACTED':
        return { label: 'Görüşüldü', color: 'bg-violet-100 text-violet-700' };
      case 'PROPOSAL':
        return { label: 'Teklif', color: 'bg-amber-100 text-amber-700' };
      case 'CLOSED':
        return { label: 'Satış/Sözleşme', color: 'bg-emerald-100 text-emerald-700' };
      default:
        return { label: status, color: 'bg-slate-100 text-slate-700' };
    }
  };

  // Helper for safe date formatting
  const formatDate = (dateString) => {
    if (!dateString) return '-';
    const d = new Date(dateString);
    return isNaN(d.getTime()) ? '-' : d.toLocaleDateString('tr-TR');
  };

  const handleOpenContractModal = async () => {
    try {
      const res = await api.get('/api/contracts/templates');
      setTemplates(res.data.data || res.data);
      setShowContractModal(true);
    } catch (error) {
      console.error('Templates fetch error', error);
    }
  };

  const handleCreateContract = async (e) => {
    e.preventDefault();
    try {
      await api.post('/api/contracts', {
        ...newContract,
        customerId: customer.id
      });
      setShowContractModal(false);
      fetchCustomerDetails(); // Refresh
    } catch (error) {
      alert('Sözleşme oluşturulamadı');
    }
  };

  const handleOpenProjectModal = async () => {
    try {
      const res = await api.get('/api/templates');
      setProjectTemplates(res.data.data || res.data);
      setShowProjectModal(true);
    } catch (error) {
      console.error('Templates fetch error', error);
    }
  };

  const handleCreateProject = async (e) => {
    e.preventDefault();
    try {
      // Include customerId from params
      await api.post('/api/projects', { ...newProject, customerId: customer.id });
      setShowProjectModal(false);
      fetchCustomerDetails(); // Refresh to show new project
      // Reset form
      setNewProject({
        name: '',
        templateId: '',
        description: '',
        startDate: '',
        endDate: '',
        status: 'PLANNED',
        contractAmount: ''
      });
    } catch (error) {
      console.error(error);
      const errorMsg = error.response?.data?.error || error.message || 'Proje oluşturulamadı';
      alert(`Hata: ${errorMsg}`);
    }
  };

  const handleOpenPaymentModal = (invoice) => {
    const remaining = invoice.amount - (invoice.paidAmount || 0);
    setPaymentData({
      invoiceId: invoice.id,
      amount: remaining > 0 ? remaining : '',
      date: new Date().toISOString().split('T')[0],
      method: 'TRANSFER',
      note: ''
    });
    setShowPaymentModal(true);
  };

  const handleMakePayment = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/api/finance/invoices/${paymentData.invoiceId}/payments`, {
        amount: paymentData.amount,
        date: paymentData.date,
        method: paymentData.method,
        note: paymentData.note
      });
      setShowPaymentModal(false);
      fetchCustomerDetails(); // Refresh to see updated status
      // Also fetch activities/logs if we want
    } catch (error) {
      console.error(error);
      alert('Ödeme kaydedilemedi');
    }
  };

  // Use Backend Financial Stats (Standardized)
  const totalInvoiced = customer?.financialStats?.totalInvoiced || 0;
  const totalPaid = customer?.financialStats?.totalPaid || 0;
  const totalPending = customer?.financialStats?.totalPending || 0;

  return (
    <div className="flex flex-col h-full bg-slate-50">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 px-8 py-6">
        <button
          onClick={() => navigate('/customers')}
          className="flex items-center gap-2 text-slate-500 hover:text-slate-800 mb-4 transition-colors"
        >
          <ArrowLeft size={18} /> Müşterilere Dön
        </button>
        <div className="flex justify-between items-start">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-3xl font-bold text-slate-800">{customer.companyName}</h1>
              <span
                className={`px-3 py-1 rounded-full text-xs font-bold ${getStatusInfo(customer.leadStatus).color}`}
              >
                {getStatusInfo(customer.leadStatus).label}
              </span>
            </div>
            <div className="flex gap-6 text-slate-500 text-sm mt-2">
              {customer.contactName && (
                <div className="flex items-center gap-2">
                  <User size={16} />
                  {customer.contactName}
                </div>
              )}
              {customer.email && (
                <div className="flex items-center gap-2">
                  <Mail size={16} />
                  {customer.email}
                </div>
              )}
              {customer.phone && (
                <div className="flex items-center gap-2">
                  <Phone size={16} />
                  {customer.phone}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-8 mt-8 border-b border-slate-100">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`pb-4 flex items-center gap-2 text-sm font-medium border-b-2 transition-all ${activeTab === tab.id
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-slate-500 hover:text-slate-700'
                }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="p-8 max-w-7xl mx-auto w-full">
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Company Info */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
              <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                <Building2 size={20} className="text-blue-500" />
                Firma Bilgileri
              </h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between py-2 border-b border-slate-50">
                  <span className="text-slate-500">Vergi No</span>
                  <span className="font-medium text-slate-700">{customer.taxId || '-'}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-slate-50">
                  <span className="text-slate-500">Vergi Dairesi</span>
                  <span className="font-medium text-slate-700">{customer.taxOffice || '-'}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-slate-50">
                  <span className="text-slate-500">NACE Kodu</span>
                  <span className="font-medium text-slate-700">{customer.naceCode || '-'}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-slate-50">
                  <span className="text-slate-500">Çalışan Sayısı</span>
                  <span className="font-medium text-slate-700">
                    {customer.employeeCount || '-'}
                  </span>
                </div>
                <div className="flex justify-between py-2 border-b border-slate-50">
                  <span className="text-slate-500">Kuruluş Tarihi</span>
                  <span className="font-medium text-slate-700">
                    {formatDate(customer.foundationDate)}
                  </span>
                </div>
                <div className="flex justify-between py-2 border-b border-slate-50">
                  <span className="text-slate-500">Yıllık Ciro</span>
                  <span className="font-medium text-slate-700">
                    {customer.annualRevenue
                      ? new Intl.NumberFormat('tr-TR', {
                        style: 'currency',
                        currency: 'TRY'
                      }).format(customer.annualRevenue)
                      : '-'}
                  </span>
                </div>
              </div>
            </div>

            {/* Contact Info */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
              <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                <User size={20} className="text-violet-500" />
                İletişim & Yetkili
              </h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between py-2 border-b border-slate-50">
                  <span className="text-slate-500">Yetkili Adı</span>
                  <span className="font-medium text-slate-700">{customer.contactName || '-'}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-slate-50">
                  <span className="text-slate-500">Telefon</span>
                  <span className="font-medium text-slate-700">{customer.phone || '-'}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-slate-50">
                  <span className="text-slate-500">E-Posta</span>
                  <span className="font-medium text-slate-700">{customer.email || '-'}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-slate-50">
                  <span className="text-slate-500">Yetkili TC</span>
                  <span className="font-medium text-slate-700">
                    {customer.authorizedPersonId || '-'}
                  </span>
                </div>
                <div className="flex flex-col gap-1 py-2 border-b border-slate-50">
                  <span className="text-slate-500">Adres</span>
                  <span className="font-medium text-slate-700">{customer.address || '-'}</span>
                </div>
              </div>
            </div>

            {/* Notes & Other */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
              <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                <FileText size={20} className="text-amber-500" />
                Notlar & Geçmiş
              </h3>
              <div className="space-y-4 text-sm">
                <div>
                  <span className="text-slate-500 block mb-1">Geçmiş Destekler</span>
                  <p className="font-medium text-slate-700 bg-slate-50 p-3 rounded-lg">
                    {customer.pastSupports || 'Kayıt bulunamadı.'}
                  </p>
                </div>
                <div>
                  <span className="text-slate-500 block mb-1">Notlar</span>
                  <p className="font-medium text-slate-700 bg-slate-50 p-3 rounded-lg whitespace-pre-wrap">
                    {customer.notes || 'Not bulunamadı.'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'projects' && (
          <div className="space-y-6">
            <div className="flex justify-end">
              <button
                onClick={handleOpenProjectModal}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2"
              >
                <Briefcase size={18} />+ Yeni Proje
              </button>
            </div>
            {customer.projects && customer.projects.length > 0 ? (
              customer.projects.map((project) => (
                <div
                  key={project.id}
                  className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 hover:shadow-md transition-all cursor-pointer"
                  onClick={() => navigate(`/projects/${project.id}`)}
                >
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="font-bold text-lg text-slate-800">{project.name}</h3>
                      <p className="text-slate-500 text-sm mt-1">{project.description}</p>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold ${project.status === 'ACTIVE'
                          ? 'bg-blue-100 text-blue-700'
                          : project.status === 'COMPLETED'
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                    >
                      {project.status}
                    </span>
                  </div>
                  <div className="flex items-center gap-6 text-sm text-slate-500 border-t border-slate-50 pt-4">
                    <div className="flex items-center gap-2">
                      <Calendar size={16} />
                      {formatDate(project.startDate)}
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle size={16} className="text-blue-500" />
                      {project.steps
                        ? project.steps.filter((s) => s.status === 'COMPLETED').length
                        : 0}{' '}
                      / {project.steps ? project.steps.length : 0} Aşama
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle size={16} className="text-slate-400" />
                      {project.tasks
                        ? project.tasks.filter((t) => t.status === 'DONE').length
                        : 0}{' '}
                      / {project.tasks ? project.tasks.length : 0} Görev
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-12 text-center text-slate-400 bg-white rounded-2xl border border-dashed border-slate-200">
                Bu müşteriye ait proje bulunamadı.
              </div>
            )}
          </div>
        )}

        {activeTab === 'financial' && (
          <div className="space-y-8">
            {/* Financial Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white p-6 rounded-xl shadow-sm border-l-4 border-blue-500">
                <p className="text-slate-500 text-sm font-medium">Toplam Faturalanan</p>
                <h3 className="text-2xl font-bold text-slate-900 mt-1">
                  {new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(
                    totalInvoiced
                  )}
                </h3>
              </div>
              <div className="bg-white p-6 rounded-xl shadow-sm border-l-4 border-emerald-500">
                <p className="text-slate-500 text-sm font-medium">Tahsil Edilen</p>
                <h3 className="text-2xl font-bold text-slate-900 mt-1">
                  {new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(
                    totalPaid
                  )}
                </h3>
              </div>
              <div className="bg-white p-6 rounded-xl shadow-sm border-l-4 border-amber-500">
                <p className="text-slate-500 text-sm font-medium">Kalan Bakiye</p>
                <h3 className="text-2xl font-bold text-slate-900 mt-1">
                  {new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(
                    totalPending
                  )}
                </h3>
              </div>
            </div>

            {/* Contracts Section */}
            <div>
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-lg text-slate-800 flex items-center gap-2">
                  <FileText size={20} className="text-indigo-500" />
                  Sözleşmeler
                </h3>
                <button
                  onClick={handleOpenContractModal}
                  className="text-sm bg-indigo-50 text-indigo-700 px-3 py-1.5 rounded-lg hover:bg-indigo-100 transition-colors font-medium border border-indigo-100"
                >
                  + Sözleşme Oluştur
                </button>
              </div>
              <div className="space-y-3">
                {customer.contracts && customer.contracts.length > 0 ? (
                  customer.contracts.map((contract) => (
                    <div
                      key={contract.id}
                      className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex justify-between items-center"
                    >
                      <div className="flex items-center gap-3">
                        <div className="bg-indigo-50 p-2 rounded-lg text-indigo-600">
                          <FileText size={18} />
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-800">{contract.name}</h4>
                          <p className="text-xs text-slate-500">{formatDate(contract.createdAt)}</p>
                        </div>
                      </div>
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-bold ${contract.status === 'SIGNED'
                            ? 'bg-emerald-100 text-emerald-700'
                            : contract.status === 'SENT'
                              ? 'bg-blue-100 text-blue-700'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                      >
                        {contract.status === 'SIGNED'
                          ? 'İmzalandı'
                          : contract.status === 'SENT'
                            ? 'Gönderildi'
                            : 'Taslak'}
                      </span>
                    </div>
                  ))
                ) : (
                  <div className="p-6 text-center text-slate-400 bg-white rounded-xl border border-dashed border-slate-200 text-sm">
                    Henüz sözleşme yok.
                  </div>
                )}
              </div>
            </div>

            {/* PROJECT FINANCIAL SUMMARY TABLE (NEW) */}
            <div className="mb-8 animate-in slide-in-from-bottom-2 duration-500 delay-100">
              <h3 className="font-bold text-lg text-slate-800 mb-4 flex items-center gap-2">
                <Briefcase size={20} className="text-blue-500" />
                Proje Bazlı Finans Durumu
              </h3>

              {customer.projectFinancials && customer.projectFinancials.length > 0 ? (
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-slate-50 text-slate-500 font-medium border-b border-slate-200">
                        <tr>
                          <th className="px-4 py-3">Proje Adı</th>
                          <th className="px-4 py-3 text-right">Anlaşma Tutarı</th>
                          <th className="px-4 py-3 text-right">Tahsil Edilen</th>
                          <th className="px-4 py-3 text-right">Kalan Bakiye</th>
                          <th className="px-4 py-3 text-center">Durum</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {customer.projectFinancials.map((proj) => (
                          <tr key={proj.id} className="hover:bg-slate-50 transition-colors">
                            <td className="px-4 py-3 font-medium text-slate-800">{proj.name}</td>
                            <td className="px-4 py-3 text-right font-bold text-slate-700">
                              {proj.contractAmount.toLocaleString('tr-TR')} ₺
                            </td>
                            <td className="px-4 py-3 text-right text-emerald-600 font-medium">
                              {proj.paid.toLocaleString('tr-TR')} ₺
                            </td>
                            <td className="px-4 py-3 text-right text-red-600 font-medium">
                              {proj.remaining > 0
                                ? proj.remaining.toLocaleString('tr-TR') + ' ₺'
                                : '-'}
                            </td>
                            <td className="px-4 py-3 text-center">
                              <span
                                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${proj.status === 'PAID'
                                    ? 'bg-emerald-100 text-emerald-700'
                                    : proj.status === 'PARTIAL'
                                      ? 'bg-amber-100 text-amber-700'
                                      : 'bg-slate-100 text-slate-600'
                                  }`}
                              >
                                {proj.status === 'PAID'
                                  ? 'ÖDENDİ'
                                  : proj.status === 'PARTIAL'
                                    ? 'KISMİ'
                                    : 'BEKLİYOR'}
                              </span>
                            </td>
                          </tr>
                        ))}
                        {/* TOTAL FOOTER for TABLE */}
                        <tr className="bg-slate-50 font-bold text-slate-800 border-t border-slate-200">
                          <td className="px-4 py-3">GENEL TOPLAM</td>
                          <td className="px-4 py-3 text-right">
                            {customer.financialStats?.totalProjectValue?.toLocaleString('tr-TR') ||
                              0}{' '}
                            ₺
                          </td>
                          <td className="px-4 py-3 text-right text-emerald-600">
                            {customer.projectFinancials
                              .reduce((sum, p) => sum + p.paid, 0)
                              .toLocaleString('tr-TR')}{' '}
                            ₺
                          </td>
                          <td className="px-4 py-3 text-right text-red-600">
                            {customer.projectFinancials
                              .reduce((sum, p) => sum + p.remaining, 0)
                              .toLocaleString('tr-TR')}{' '}
                            ₺
                          </td>
                          <td></td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <div className="bg-white p-6 rounded-xl border border-dashed border-slate-200 text-center text-slate-400">
                  Bu müşteriye ait finansal veri bulunan proje yok.
                </div>
              )}
            </div>

            {/* Invoices Section */}
            <div>
              <h3 className="font-bold text-lg text-slate-800 mb-4 flex items-center gap-2">
                <Banknote size={20} className="text-emerald-500" />
                Faturalar
              </h3>
              {customer.invoices && customer.invoices.length > 0 ? (
                <div className="space-y-3">
                  {customer.invoices.map((invoice) => (
                    <div
                      key={invoice.id}
                      className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex justify-between items-center"
                    >
                      <div>
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500">
                            <Banknote size={20} />
                          </div>
                          <div>
                            <h4 className="font-bold text-slate-800">Fatura #{invoice.id}</h4>
                            <p className="text-sm text-slate-500">
                              Vade: {formatDate(invoice.dueDate)}
                              {invoice.totalInstallments > 1 && (
                                <span className="ml-2 text-xs bg-slate-100 px-1.5 py-0.5 rounded">
                                  Taksit: {invoice.installmentNo}/{invoice.totalInstallments}
                                </span>
                              )}
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-lg text-slate-800">
                          {new Intl.NumberFormat('tr-TR', {
                            style: 'currency',
                            currency: 'TRY'
                          }).format(invoice.amount)}
                        </div>

                        {/* Status Badge */}
                        <div className="flex flex-col items-end gap-1 mt-1">
                          <span
                            className={`text-xs font-bold px-2 py-0.5 rounded ${invoice.status === 'PAID'
                                ? 'bg-emerald-100 text-emerald-600'
                                : invoice.status === 'PARTIAL'
                                  ? 'bg-amber-100 text-amber-600'
                                  : 'bg-red-100 text-red-600'
                              }`}
                          >
                            {invoice.status === 'PAID'
                              ? 'ÖDENDİ'
                              : invoice.status === 'PARTIAL'
                                ? 'KISMEN ÖDENDİ'
                                : 'ÖDENMEDİ'}
                          </span>

                          {/* Partial Amount Display */}
                          {(invoice.paidAmount > 0 || invoice.status === 'PARTIAL') &&
                            invoice.status !== 'PAID' && (
                              <span className="text-xs text-slate-500 font-medium">
                                Ödenen:{' '}
                                {new Intl.NumberFormat('tr-TR', {
                                  style: 'currency',
                                  currency: 'TRY'
                                }).format(invoice.paidAmount || 0)}
                              </span>
                            )}

                          {/* Payment Button */}
                          {invoice.status !== 'PAID' && (
                            <button
                              onClick={() => handleOpenPaymentModal(invoice)}
                              className="mt-2 text-xs bg-blue-600 text-white px-3 py-1.5 rounded-lg hover:bg-blue-700 transition-colors font-bold shadow-sm flex items-center gap-1"
                            >
                              <Banknote size={12} /> Ödeme Al
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-8 text-center text-slate-400 bg-white rounded-2xl border border-dashed border-slate-200">
                  Fatura bilgisi bulunamadı.
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'activities' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* New Activity Form */}
            <div className="lg:col-span-1">
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 sticky top-8">
                <h3 className="font-bold text-slate-800 mb-6 flex items-center gap-2">
                  <Plus size={20} className="text-blue-500" />
                  Yeni Etkileşim Kaydet
                </h3>
                <form onSubmit={handleCreateActivity} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">
                      Etkileşim Tipi
                    </label>
                    <select
                      className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 transition-all font-medium text-sm"
                      value={newActivity.type}
                      onChange={(e) => setNewActivity({ ...newActivity, type: e.target.value })}
                    >
                      <option value="NOTE">Not</option>
                      <option value="CALL">Telefon Görüşmesi</option>
                      <option value="MEETING">Toplantı</option>
                      <option value="EMAIL">E-Posta</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">
                      Detaylar
                    </label>
                    <textarea
                      rows="4"
                      className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 transition-all resize-none text-sm"
                      placeholder="Neler konuşuldu? Önemli notlar..."
                      value={newActivity.content}
                      onChange={(e) => setNewActivity({ ...newActivity, content: e.target.value })}
                      required
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-bold shadow-lg shadow-blue-100 transition-all active:scale-[0.98] flex items-center justify-center gap-2"
                  >
                    <Send size={18} /> Kaydet
                  </button>
                </form>
              </div>
            </div>

            {/* Timeline */}
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-slate-100 min-h-[500px]">
                <h3 className="font-black text-slate-800 mb-8 flex items-center gap-3 text-xl">
                  <Clock size={24} className="text-blue-500" />
                  Zaman Çizelgesi
                </h3>

                {activityLoading ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map((i) => (
                      <Skeleton key={i} className="h-20 w-full rounded-xl" />
                    ))}
                  </div>
                ) : activities.length > 0 ? (
                  <div className="relative scroll-mt-20">
                    {/* Vertical Line */}
                    <div className="absolute left-[19px] top-2 bottom-2 w-0.5 bg-slate-100" />

                    <div className="space-y-10">
                      {activities.map((activity, idx) => {
                        const getActivityIcon = (type) => {
                          switch (type) {
                            case 'CALL':
                              return { icon: <Phone size={14} />, color: 'bg-emerald-500' };
                            case 'MEETING':
                              return { icon: <Users size={14} />, color: 'bg-indigo-500' };
                            case 'EMAIL':
                              return { icon: <Mail size={14} />, color: 'bg-amber-500' };
                            case 'TICKET_UPDATE':
                              return { icon: <AlertCircle size={14} />, color: 'bg-red-500' };
                            default:
                              return { icon: <FileText size={14} />, color: 'bg-slate-500' };
                          }
                        };
                        const { icon, color } = getActivityIcon(activity.type);

                        return (
                          <div key={activity.id} className="relative pl-12 group">
                            {/* Dot/Icon */}
                            <div
                              className={`absolute left-0 top-1 w-10 h-10 rounded-full ${color} text-white flex items-center justify-center shadow-lg border-4 border-white z-10`}
                            >
                              {icon}
                            </div>

                            <div className="bg-white border border-slate-100 p-5 rounded-3xl shadow-sm group-hover:shadow-md transition-all group-hover:-translate-y-1">
                              <div className="flex justify-between items-start mb-2">
                                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                                  {activity.type === 'NOTE'
                                    ? 'Not'
                                    : activity.type === 'CALL'
                                      ? 'Telefon Görüşmesi'
                                      : activity.type === 'MEETING'
                                        ? 'Toplantı'
                                        : activity.type === 'EMAIL'
                                          ? 'E-Posta'
                                          : activity.type}
                                </span>
                                <span className="text-[10px] text-slate-400 font-bold">
                                  {new Date(activity.createdAt).toLocaleString('tr-TR', {
                                    day: 'numeric',
                                    month: 'long',
                                    year: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit'
                                  })}
                                </span>
                              </div>
                              <p className="text-slate-700 text-sm leading-relaxed whitespace-pre-wrap">
                                {activity.content}
                              </p>
                              <div className="mt-4 pt-4 border-t border-slate-50 flex items-center gap-2">
                                <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center">
                                  <User size={12} className="text-slate-400" />
                                </div>
                                <span className="text-xs font-bold text-slate-500">
                                  {activity.user?.name}
                                </span>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <div className="p-20 text-center flex flex-col items-center justify-center">
                    <Clock size={48} className="text-slate-200 mb-4" />
                    <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">
                      Henüz bir etkileşim kaydı bulunmuyor.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Create Contract Modal */}
      {showContractModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-xl animate-in fade-in zoom-in duration-200">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h2 className="text-xl font-bold text-slate-800">Sözleşme Oluştur</h2>
              <button
                onClick={() => setShowContractModal(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleCreateContract} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Sözleşme Adı
                </label>
                <input
                  required
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                  value={newContract.name}
                  onChange={(e) => setNewContract({ ...newContract, name: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Şablon Seç</label>
                <select
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                  value={newContract.templateId}
                  onChange={(e) => setNewContract({ ...newContract, templateId: e.target.value })}
                >
                  <option value="">Şablon Yok (Boş)</option>
                  {templates.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowContractModal(false)}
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

      {/* Create Project Modal */}
      {showProjectModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-xl animate-in fade-in zoom-in duration-200 overflow-y-auto max-h-[90vh]">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h2 className="text-xl font-bold text-slate-800">Yeni Proje Oluştur</h2>
              <button
                onClick={() => setShowProjectModal(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleCreateProject} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Proje Adı</label>
                <input
                  required
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                  value={newProject.name}
                  onChange={(e) => setNewProject({ ...newProject, name: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Proje Türü (DNA)
                </label>
                <select
                  required
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  value={newProject.type}
                  onChange={(e) => setNewProject({ ...newProject, type: e.target.value })}
                >
                  <option value="GENERAL">Genel</option>
                  <option value="HIBE">Hibe / Teşvik</option>
                  <option value="CONSULTANCY">Danışmanlık</option>
                  <option value="SOFTWARE">Yazılım / Teknoloji</option>
                  <option value="OTHER">Diğer</option>
                </select>
              </div>

              <div className="p-4 bg-blue-50 rounded-xl border border-blue-100">
                <label className="block text-sm font-bold text-blue-800 mb-1">
                  Proje Şablonu (Opsiyonel)
                </label>
                <p className="text-xs text-blue-600 mb-2">
                  Seçerseniz ilgili adımlar otomatik yüklenir.
                </p>
                <select
                  className="w-full px-4 py-2 border border-blue-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  value={newProject.templateId}
                  onChange={(e) => setNewProject({ ...newProject, templateId: e.target.value })}
                >
                  <option value="">Şablon Yok (Boş Proje)</option>
                  {projectTemplates.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Proje Açıklaması
                </label>
                <textarea
                  required
                  rows="2"
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                  placeholder="Proje kapsamı ve detayları..."
                  value={newProject.description}
                  onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Yazım Ücreti (Peşin TL)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                    value={newProject.contractAmount}
                    onChange={(e) =>
                      setNewProject({ ...newProject, contractAmount: e.target.value })
                    }
                    placeholder="0.00"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Yürütme Bedeli (TL)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                    value={newProject.budget}
                    onChange={(e) => setNewProject({ ...newProject, budget: e.target.value })}
                    placeholder="0.00"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Tahmini Yarar / Hibe (TL)
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                  value={newProject.estimatedBenefit}
                  onChange={(e) =>
                    setNewProject({ ...newProject, estimatedBenefit: e.target.value })
                  }
                  placeholder="0.00"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Başlangıç Tarihi
                  </label>
                  <input
                    type="date"
                    className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                    value={newProject.startDate}
                    onChange={(e) => setNewProject({ ...newProject, startDate: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Bitiş Tarihi
                  </label>
                  <input
                    type="date"
                    className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                    value={newProject.endDate}
                    onChange={(e) => setNewProject({ ...newProject, endDate: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Açıklama</label>
                <textarea
                  rows={3}
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                  value={newProject.description}
                  onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                />
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowProjectModal(false)}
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
      {/* Payment Modal */}
      {showPaymentModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-xl animate-in fade-in zoom-in duration-200">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h2 className="text-xl font-bold text-slate-800">Ödeme Al (Tahsilat)</h2>
              <button
                onClick={() => setShowPaymentModal(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleMakePayment} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Tahsil Edilen Tutar
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.01"
                    required
                    className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 font-bold text-lg"
                    value={paymentData.amount}
                    onChange={(e) => setPaymentData({ ...paymentData, amount: e.target.value })}
                  />
                  <span className="absolute right-4 top-2.5 text-slate-400 font-bold">₺</span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Ödeme Yöntemi
                </label>
                <select
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  value={paymentData.method}
                  onChange={(e) => setPaymentData({ ...paymentData, method: e.target.value })}
                >
                  <option value="TRANSFER">Havale / EFT</option>
                  <option value="CASH">Nakit</option>
                  <option value="CREDIT_CARD">Kredi Kartı</option>
                  <option value="CHECK">Çek / Senet</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Not / Açıklama
                </label>
                <textarea
                  rows="2"
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                  placeholder="Örn: 1. Taksit ödemesi..."
                  value={paymentData.note}
                  onChange={(e) => setPaymentData({ ...paymentData, note: e.target.value })}
                />
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowPaymentModal(false)}
                  className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold shadow-lg shadow-emerald-100"
                >
                  Ödemeyi Kaydet
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomerDetails;
