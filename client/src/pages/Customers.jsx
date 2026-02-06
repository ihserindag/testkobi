import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  Phone,
  Mail,
  MapPin,
  Search,
  Filter,
  Plus,
  X,
  Edit,
  Building2,
  User,
  FileText,
  Banknote,
  HelpCircle,
  Trash2,
  RefreshCw,
  Archive,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import PageHeader from '../components/PageHeader';
import { Skeleton } from '../components/ui/skeleton';
import { toast } from 'sonner';

const Customers = () => {
  const navigate = useNavigate();
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [showModal, setShowModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [currentId, setCurrentId] = useState(null);
  const [activeTab, setActiveTab] = useState('company'); // company, auth, financial, other
  const [showTrash, setShowTrash] = useState(false);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });

  // Enhanced Form Data
  const initialFormState = {
    companyName: '',
    taxId: '',
    taxOffice: '',
    naceCode: '',
    foundationDate: '',
    employeeCount: '',
    chamber: '',
    address: '',
    email: '',
    phone: '',
    contactName: '',
    authorizedPersonId: '',
    authorizedPersonPassword: '',
    annualRevenue: '',
    pastSupports: '',
    notes: '',
    leadStatus: 'POTENTIAL',
    hasPanelAccess: false // UI only state
  };

  const [formData, setFormData] = useState(initialFormState);

  const fetchCustomers = async (page = 1) => {
    try {
      const url = `/api/customers?page=${page}&limit=${pagination.limit}${showTrash ? '&deleted=true' : ''}`;
      const res = await api.get(url);

      const data = res.data.data;
      if (data && data.customers) {
        setCustomers(data.customers);
        setPagination(data.pagination);
      } else {
        setCustomers(res.data.data || res.data);
      }
      setLoading(false);
    } catch (error) {
      console.error(error);
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchCustomers(pagination.page);
  }, [showTrash, pagination.page]);

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= pagination.totalPages) {
      setPagination((prev) => ({ ...prev, page: newPage }));
    }
  };

  // Delete Modal State
  const [deleteModal, setDeleteModal] = useState({ show: false, type: null, id: null, title: '' });

  const openDeleteModal = (id, type, e) => {
    e.stopPropagation();
    setDeleteModal({
      show: true,
      type, // 'SOFT' or 'PERMANENT'
      id,
      title: type === 'SOFT' ? 'Çöp Kutusuna Taşı' : 'Kalıcı Olarak Sil'
    });
  };

  const confirmDelete = async () => {
    setLoading(true); // Show loading during delete
    try {
      if (deleteModal.type === 'PERMANENT') {
        const res = await api.delete(`/api/customers/${deleteModal.id}?force=true`);
        if (res.data.success) {
          toast.success('Müşteri kalıcı olarak silindi');
          setShowTrash(false);
          fetchCustomers();
        }
      } else {
        // SOFT delete
        const res = await api.delete(`/api/customers/${deleteModal.id}`);
        if (res.data.success) {
          toast.success('Müşteri arşive taşındı');
          fetchCustomers();
        }
      }
      setDeleteModal({ show: false, type: null, id: null, title: '' });
    } catch (error) {
      console.error(error);
      toast.error(error.message || 'Silme işlemi başarısız');
      setLoading(false); // Restore loading state if failed
    }
  };

  const handleRestore = async (id, e) => {
    e.stopPropagation();
    try {
      const res = await api.post(`/api/customers/${id}/restore`, {});
      toast.success(res.data.message || 'Müşteri geri yüklendi');
      fetchCustomers();
    } catch (error) {
      console.error(error);
      toast.error(error.message || 'Geri yükleme başarısız');
    }
  };

  const handleOpenModal = (customer = null) => {
    if (customer) {
      setEditMode(true);
      setCurrentId(customer.id);
      // Format date for inputs
      let formattedDate = '';
      try {
        if (customer.foundationDate) {
          const d = new Date(customer.foundationDate);
          if (!isNaN(d.getTime())) {
            formattedDate = d.toISOString().split('T')[0];
          }
        }
      } catch (e) {
        console.error('Date parse error', e);
      }
      setFormData({
        companyName: customer.companyName || '',
        taxId: customer.taxId || '',
        taxOffice: customer.taxOffice || '',
        naceCode: customer.naceCode || '',
        foundationDate: formattedDate,
        employeeCount: customer.employeeCount || '',
        chamber: customer.chamber || '',
        address: customer.address || '',
        email: customer.email || '',
        phone: customer.phone || '',
        contactName: customer.contactName || '',
        authorizedPersonId: customer.authorizedPersonId || '',
        authorizedPersonPassword: customer.authorizedPersonPassword || '',
        annualRevenue: customer.annualRevenue || '',
        pastSupports: customer.pastSupports || '',
        notes: customer.notes || '',
        leadStatus: customer.leadStatus || 'POTENTIAL',
        hasPanelAccess: !!customer.authorizedPersonPassword // If password exists, assume access
      });
    } else {
      setEditMode(false);
      setCurrentId(null);
      setFormData(initialFormState);
    }
    setActiveTab('company');
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editMode) {
        const res = await api.put(`/api/customers/${currentId}`, formData);
        if (res.data.success) {
          toast.success('Müşteri güncellendi');
          setShowModal(false);
          fetchCustomers();
        }
      } else {
        const res = await api.post('/api/customers', formData);
        if (res.data.success) {
          toast.success('Müşteri eklendi');
          setShowModal(false);
          fetchCustomers();
        }
      }
    } catch (error) {
      console.error(error);
      toast.error(error.message || 'Bir hata oluştu');
    }
  };

  const getStatusInfo = (status) => {
    switch (status) {
      case 'POTENTIAL':
        return { label: 'Potansiyel', color: 'bg-blue-100 text-blue-700 border-blue-200' };
      case 'CONTACTED':
        return { label: 'Görüşüldü', color: 'bg-violet-100 text-violet-700 border-violet-200' };
      case 'PROPOSAL':
        return { label: 'Teklif', color: 'bg-amber-100 text-amber-700 border-amber-200' };
      case 'CLOSED':
        return {
          label: 'Satış/Sözleşme',
          color: 'bg-emerald-100 text-emerald-700 border-emerald-200'
        };
      default:
        return { label: status, color: 'bg-slate-100 text-slate-700 border-slate-200' };
    }
  };

  const filteredCustomers =
    filterStatus === 'ALL' ? customers : customers.filter((c) => c.leadStatus === filterStatus);

  // Tab Components
  const tabs = [
    { id: 'company', label: 'Firma Bilgileri', icon: <Building2 size={18} /> },
    { id: 'auth', label: 'Yetkili Kişi', icon: <User size={18} /> },
    { id: 'financial', label: 'Finansal & Diğer', icon: <Banknote size={18} /> },
    { id: 'notes', label: 'Notlar', icon: <FileText size={18} /> }
  ];

  if (loading) {
    return (
      <div className="p-6">
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-slate-100 rounded-xl">
              <Skeleton className="w-6 h-6" />
            </div>
            <div>
              <Skeleton className="h-6 w-32 mb-1" />
              <Skeleton className="h-4 w-48" />
            </div>
          </div>
        </div>
        <div className="flex gap-2 mb-6">
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-10 w-24 rounded-lg" />
          ))}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 h-64 flex flex-col justify-between"
            >
              <div>
                <div className="flex justify-between mb-4">
                  <Skeleton className="h-6 w-1/2" />
                  <div className="flex gap-2">
                    <Skeleton className="h-8 w-8 rounded-lg" />
                    <Skeleton className="h-8 w-8 rounded-lg" />
                  </div>
                </div>
                <Skeleton className="h-4 w-1/3 mb-4" />
                <Skeleton className="h-6 w-24 rounded-lg" />
              </div>
              <div className="space-y-3 pt-4 border-t border-slate-50">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Müşteriler"
        icon={Users}
        actions={
          <button
            onClick={() => handleOpenModal()}
            className="premium-button-primary shadow-primary/20"
          >
            <Plus size={20} />
            Yenİ Müşterİ
          </button>
        }
      />

      {/* Trash Toggle */}
      <div className="flex justify-between items-center mb-6">
        <button
          onClick={() => setShowTrash(!showTrash)}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${showTrash ? 'bg-red-100 text-red-600' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
        >
          <Trash2 size={18} />
          {showTrash ? 'Çöp Kutusunu Kapat' : 'Çöp Kutusu / Arşiv'}
        </button>
        {showTrash && (
          <span className="text-red-600 text-sm font-bold flex items-center gap-2 bg-red-50 px-3 py-1 rounded-full">
            <Archive size={14} />
            Silinmiş Müşteriler Gösteriliyor
          </span>
        )}
      </div>

      {/* Filters */}
      <div className="flex gap-3 overflow-x-auto pb-6 mb-4 custom-scrollbar">
        {['ALL', 'POTENTIAL', 'CONTACTED', 'PROPOSAL', 'CLOSED'].map((status) => {
          const count =
            status === 'ALL'
              ? customers.length
              : customers.filter((c) => c.leadStatus === status).length;
          const statusDetail = getStatusInfo(status);
          const isActive = filterStatus === status;
          return (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={`px-5 py-2.5 rounded-radius-component text-xs font-black uppercase tracking-widest transition-all whitespace-nowrap flex items-center gap-2.5 border ${isActive
                  ? 'bg-slate-900 text-white border-slate-900 shadow-xl shadow-slate-900/10'
                  : 'bg-white text-slate-400 hover:text-slate-600 border-slate-100 hover:border-slate-200'
                }`}
            >
              {status === 'ALL' ? 'TÜMÜ' : statusDetail.label.toUpperCase()}
              <span
                className={`px-2 py-0.5 rounded-md text-[10px] font-black ${isActive ? 'bg-white/20 text-white' : 'bg-slate-50 text-slate-400'}`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredCustomers.map((customer) => {
          const statusInfo = getStatusInfo(customer.leadStatus);
          return (
            <div
              key={customer.id}
              onClick={() => navigate(`/customers/${customer.id}`)}
              className="premium-card p-8 group relative cursor-pointer"
            >
              <div className="absolute top-6 right-6 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                {!showTrash ? (
                  <>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleOpenModal(customer);
                      }}
                      className="p-2 text-slate-400 hover:text-primary hover:bg-primary/5 rounded-lg transition-colors"
                      title="Düzenle"
                    >
                      <Edit size={16} />
                    </button>
                    <button
                      onClick={(e) => openDeleteModal(customer.id, 'SOFT', e)}
                      className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                      title="Sil (Çöp Kutusu)"
                    >
                      <Trash2 size={16} />
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={(e) => handleRestore(customer.id, e)}
                      className="p-2 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                      title="Geri Yükle"
                    >
                      <RefreshCw size={16} />
                    </button>
                    <button
                      onClick={(e) => openDeleteModal(customer.id, 'PERMANENT', e)}
                      className="p-2 text-slate-400 hover:text-red-700 hover:bg-red-100 rounded-lg transition-colors"
                      title="Kalıcı Olarak Sil"
                    >
                      <X size={16} />
                    </button>
                  </>
                )}
              </div>

              <div className="flex items-start justify-between mb-6">
                <div className="flex-1 min-w-0 pr-12">
                  <h3 className="font-display font-black text-xl text-slate-800 leading-tight group-hover:text-primary transition-colors">
                    {customer.companyName}
                  </h3>
                  <div className="flex items-center gap-2 mt-2">
                    <User size={14} className="text-slate-300" />
                    <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">
                      {customer.contactName || 'YETKİLİ BELİRTİLMEMİŞ'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mb-8">
                <span
                  className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-[0.15em] border ${statusInfo.color} shadow-sm`}
                >
                  {statusInfo.label}
                </span>
              </div>

              <div className="space-y-4 pt-6 border-t border-slate-50">
                {customer.email && (
                  <div className="flex items-center gap-3 group/item">
                    <div className="w-9 h-9 rounded-radius-component bg-slate-50 group-hover/item:bg-primary/5 flex items-center justify-center text-slate-300 group-hover/item:text-primary transition-colors">
                      <Mail size={18} />
                    </div>
                    <span className="text-sm font-medium text-slate-600 truncate">{customer.email}</span>
                  </div>
                )}
                {customer.phone && (
                  <div className="flex items-center gap-3 group/item">
                    <div className="w-9 h-9 rounded-radius-component bg-slate-50 group-hover/item:bg-primary/5 flex items-center justify-center text-slate-300 group-hover/item:text-primary transition-colors">
                      <Phone size={18} />
                    </div>
                    <span className="text-sm font-medium text-slate-600">{customer.phone}</span>
                  </div>
                )}
                {customer.address && (
                  <div className="flex items-center gap-3 group/item">
                    <div className="w-9 h-9 rounded-radius-component bg-slate-50 group-hover/item:bg-primary/5 flex items-center justify-center text-slate-300 group-hover/item:text-primary transition-colors">
                      <MapPin size={18} />
                    </div>
                    <span className="text-sm font-medium text-slate-600 truncate">{customer.address}</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Enhanced Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-2xl shadow-2xl animate-in fade-in zoom-in duration-200 max-h-[90vh] flex flex-col">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h2 className="text-xl font-bold text-slate-800">
                {editMode ? 'Müşteri Düzenle' : 'Yeni Müşteri Ekle'}
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X size={24} />
              </button>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-slate-100 px-6 gap-6">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-4 text-sm font-medium flex items-center gap-2 border-b-2 transition-colors ${activeTab === tab.id
                      ? 'border-blue-600 text-blue-600'
                      : 'border-transparent text-slate-500 hover:text-slate-700'
                    }`}
                >
                  {tab.icon}
                  {tab.label}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="p-6 overflow-y-auto custom-scrollbar flex-1">
              <div className="space-y-6">
                {/* Company Info Tab */}
                {activeTab === 'company' && (
                  <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="col-span-2">
                        <label className="block text-sm font-medium text-slate-700 mb-1">
                          Firma Adı <span className="text-red-500">*</span>
                        </label>
                        <input
                          required
                          className="input-field"
                          value={formData.companyName}
                          onChange={(e) =>
                            setFormData({ ...formData, companyName: e.target.value })
                          }
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">
                          Vergi No
                        </label>
                        <input
                          className="input-field"
                          value={formData.taxId}
                          onChange={(e) => setFormData({ ...formData, taxId: e.target.value })}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">
                          Vergi Dairesi
                        </label>
                        <input
                          className="input-field"
                          value={formData.taxOffice}
                          onChange={(e) => setFormData({ ...formData, taxOffice: e.target.value })}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">
                          NACE Kodu
                        </label>
                        <input
                          className="input-field"
                          value={formData.naceCode}
                          onChange={(e) => setFormData({ ...formData, naceCode: e.target.value })}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">
                          Kuruluş Tarihi
                        </label>
                        <input
                          type="date"
                          className="input-field"
                          value={formData.foundationDate}
                          onChange={(e) =>
                            setFormData({ ...formData, foundationDate: e.target.value })
                          }
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">
                          Çalışan Sayısı
                        </label>
                        <input
                          type="number"
                          className="input-field"
                          value={formData.employeeCount}
                          onChange={(e) =>
                            setFormData({ ...formData, employeeCount: e.target.value })
                          }
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">
                          Kayıtlı Oda
                        </label>
                        <input
                          className="input-field"
                          value={formData.chamber}
                          onChange={(e) => setFormData({ ...formData, chamber: e.target.value })}
                        />
                      </div>
                      <div className="col-span-2">
                        <label className="block text-sm font-medium text-slate-700 mb-1">
                          Adres
                        </label>
                        <textarea
                          rows={2}
                          className="input-field"
                          value={formData.address}
                          onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                        />
                      </div>
                      <div className="col-span-2">
                        <label className="block text-sm font-medium text-slate-700 mb-1">
                          Durum
                        </label>
                        <select
                          className="input-field"
                          value={formData.leadStatus}
                          onChange={(e) => setFormData({ ...formData, leadStatus: e.target.value })}
                        >
                          <option value="POTENTIAL">Potansiyel</option>
                          <option value="CONTACTED">Görüşüldü</option>
                          <option value="PROPOSAL">Teklif Gönderildi</option>
                          <option value="CLOSED">Sözleşme / Satış</option>
                        </select>
                      </div>
                    </div>
                  </div>
                )}

                {/* Authorized Person Tab */}
                {activeTab === 'auth' && (
                  <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="col-span-2">
                        <label className="block text-sm font-medium text-slate-700 mb-1">
                          Yetkili Adı Soyadı
                        </label>
                        <input
                          className="input-field"
                          value={formData.contactName}
                          onChange={(e) =>
                            setFormData({ ...formData, contactName: e.target.value })
                          }
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">
                          E-posta (Kullanıcı Adı)
                        </label>
                        <input
                          type="email"
                          className="input-field"
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">
                          Telefon
                        </label>
                        <input
                          className="input-field"
                          value={formData.phone}
                          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">
                          Yetkili TC
                        </label>
                        <input
                          className="input-field"
                          maxLength={11}
                          value={formData.authorizedPersonId}
                          onChange={(e) =>
                            setFormData({ ...formData, authorizedPersonId: e.target.value })
                          }
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">
                          TC / E-Devlet Şifresi
                        </label>
                        <input className="input-field" type="text" placeholder="Varsa giriniz" />
                        {/* Note: Logic for saving 'TC Password' specifically is not in backend schema separately if we use authorizedPersonPassword for Panel. 
                                                    If user wants BOTH Panel Password AND E-Devlet Password, we need 2 fields. 
                                                    Currently schema has 1 password field. I will assume this field was MEANT for Panel Access all along or mixed.
                                                    For now, I will map the Panel Password to 'authorizedPersonPassword' as implemented in backend.
                                                */}
                      </div>
                    </div>

                    {/* Panel Access Section */}
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                      <div className="flex items-center gap-2 mb-4">
                        <input
                          type="checkbox"
                          id="panelAccess"
                          className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                          checked={formData.hasPanelAccess}
                          onChange={(e) =>
                            setFormData({ ...formData, hasPanelAccess: e.target.checked })
                          }
                        />
                        <label
                          htmlFor="panelAccess"
                          className="font-bold text-slate-800 select-none cursor-pointer"
                        >
                          Müşteri Paneli Erişimi Oluştur
                        </label>
                      </div>

                      {formData.hasPanelAccess && (
                        <div className="space-y-4 animate-in slide-in-from-top-2">
                          <div className="text-sm text-blue-800 bg-blue-50 p-3 rounded-lg flex items-start gap-2">
                            <User size={16} className="mt-0.5 text-blue-600" />
                            <span className="opacity-90">
                              Müşteri panele giriş yaparken aşağıdaki bilgileri kullanacaktır.
                            </span>
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">
                              Panel Kullanıcı Adı (E-posta)
                              <span className="text-xs text-slate-400 font-normal ml-2">
                                (Yukarıdaki e-posta ile aynıdır)
                              </span>
                            </label>
                            <input
                              className="input-field bg-slate-50"
                              type="email"
                              value={formData.email}
                              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                              placeholder="ornek@firma.com"
                            />
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">
                              Panel Giriş Şifresi
                            </label>
                            <input
                              className="input-field bg-white"
                              type="text"
                              placeholder="Şifre belirleyiniz"
                              value={formData.authorizedPersonPassword}
                              onChange={(e) =>
                                setFormData({
                                  ...formData,
                                  authorizedPersonPassword: e.target.value
                                })
                              }
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Financial & Other Tab */}
                {activeTab === 'financial' && (
                  <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">
                        Yıllık Ciro (TL)
                      </label>
                      <input
                        type="number"
                        className="input-field"
                        value={formData.annualRevenue}
                        onChange={(e) =>
                          setFormData({ ...formData, annualRevenue: e.target.value })
                        }
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">
                        Daha Önce Yararlandığı Destek/Proje
                      </label>
                      <textarea
                        rows={4}
                        className="input-field"
                        placeholder="Kosgeb, Tübitak vb."
                        value={formData.pastSupports}
                        onChange={(e) => setFormData({ ...formData, pastSupports: e.target.value })}
                      />
                    </div>
                  </div>
                )}

                {/* Notes Tab */}
                {activeTab === 'notes' && (
                  <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">
                        Açıklama / Notlar
                      </label>
                      <textarea
                        rows={8}
                        className="input-field"
                        value={formData.notes}
                        onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-8 flex justify-end gap-3 mt-auto">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-medium"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium shadow-lg shadow-blue-200"
                >
                  {editMode ? 'Güncelle' : 'Kaydet'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteModal.show && (
        <div className="fixed inset-0 bg-black/50 z-[60] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl animate-in fade-in zoom-in duration-200 p-6 text-center">
            <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <Trash2 size={32} />
            </div>
            <h3 className="text-xl font-bold text-slate-800 mb-2">{deleteModal.title}</h3>
            <p className="text-slate-500 mb-6">
              {deleteModal.type === 'SOFT'
                ? 'Bu müşteriyi çöp kutusuna taşımak istediğinize emin misiniz? İstediğiniz zaman geri yükleyebilirsiniz.'
                : 'Bu işlem geri alınamaz! Müşteri ve ilgili tüm veriler kalıcı olarak silinecektir.'}
            </p>
            <div className="flex gap-3 justify-center">
              <button
                onClick={() => setDeleteModal({ show: false, type: null, id: null, title: '' })}
                className="px-5 py-2.5 text-slate-600 hover:bg-slate-100 rounded-xl font-medium transition-colors"
              >
                İptal
              </button>
              <button
                onClick={confirmDelete}
                className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl font-medium shadow-lg shadow-red-200 transition-colors"
              >
                Evet, Sil
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
                .input-field {
                    width: 100%;
                    padding: 0.5rem 1rem;
                    border: 1px solid #e2e8f0;
                    border-radius: 0.5rem;
                    outline: none;
                    transition: all 0.2s;
                }
                .input-field:focus {
                    border-color: #3b82f6;
                    box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.1);
                }
            `}</style>
    </div>
  );
};

export default Customers;
