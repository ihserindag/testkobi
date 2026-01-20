import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import {
  Briefcase,
  Calendar,
  CheckCircle2,
  CircleDashed,
  Clock,
  LayoutTemplate,
  CalendarDays,
  Grid,
  ChevronLeft,
  ChevronRight,
  Trash2
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import TemplateManager from '../components/TemplateManager';
import PageHeader from '../components/PageHeader';
import FeatureInfo from '../components/FeatureInfo';
import EmptyState from '../components/EmptyState';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';
import useAuthStore from '../store/useAuthStore';

const Projects = () => {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showTemplateManager, setShowTemplateManager] = useState(false);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [view, setView] = useState('grid');
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [deleteModal, setDeleteModal] = useState({ show: false, projectId: null, projectName: '' });

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    status: 'PLANNED',
    budget: '',
    contractAmount: '',
    estimatedBenefit: '',
    startDate: '',
    endDate: '',
    customer: { connect: { id: '' } },
    templateId: ''
  });
  const [customers, setCustomers] = useState([]);
  const [templates, setTemplates] = useState([]);

  useEffect(() => {
    fetchProjects();
    // Only fetch customers list if user is NOT a customer (admin/staff)
    // Customers do not have permission to list all customers (403 Forbidden)
    if (user?.role !== 'customer') {
      fetchCustomers();
    }
  }, [user?.role]); // eslint-disable-line react-hooks/exhaustive-deps

  const fetchProjects = async (page = 1) => {
    try {
      const res = await api.get(`/api/projects?page=${page}&limit=${pagination.limit}`);

      // Support both structure: { projects: [], pagination: {} } OR direct array
      const responseData = res.data.data || res.data;
      const projectList = responseData.projects || responseData;

      if (Array.isArray(projectList)) {
        setProjects(projectList);
        setPagination((prev) => ({
          ...prev,
          page: responseData.pagination?.page || 1,
          total: responseData.pagination?.total || projectList.length,
          totalPages: responseData.pagination?.totalPages || 1
        }));
      } else {
        setProjects([]);
      }
      setLoading(false);
    } catch (error) {
      console.error(error);
      const errorMsg = error.response?.data?.message || error.message || 'Projeler yüklenirken hata oluştu';
      toast.error(errorMsg);
      setLoading(false);
    }
  };

  const fetchCustomers = async () => {
    try {
      const res = await api.get('/api/customers');
      const data = res.data.data || res.data;
      if (data && Array.isArray(data.customers)) {
        setCustomers(data.customers);
      } else if (Array.isArray(data)) {
        setCustomers(data);
      } else {
        setCustomers([]);
      }
    } catch (error) {
      console.error(error);
      toast.error('Müşteriler alınamadı');
    }
  };

  const fetchTemplates = async () => {
    try {
      const res = await api.get('/api/templates');
      setTemplates(res.data.data || res.data);
    } catch (error) {
      console.error('Şablonlar yüklenemedi', error);
    }
  };

  useEffect(() => {
    fetchProjects();
    fetchCustomers();
    fetchTemplates();
  }, []);

  const handleCreateProject = async (e) => {
    e.preventDefault();
    try {
      const dataToSend = {
        ...formData,
        customerId: formData.customer.connect.id
      };
      delete dataToSend.customer;

      await api.post('/api/projects', dataToSend);
      setShowModal(false);
      setFormData({
        name: '',
        description: '',
        status: 'PLANNED',
        budget: '',
        startDate: '',
        endDate: '',
        customer: { connect: { id: '' } },
        templateId: ''
      });
      fetchProjects();
      toast.success('Proje başarıyla oluşturuldu');
    } catch (error) {
      console.error(error);
      toast.error('Proje oluşturulamadı');
    }
  };

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= pagination.totalPages) {
      fetchProjects(newPage);
    }
  };

  const handleActivateProject = async (id) => {
    try {
      await api.post(`/api/projects/${id}/activate`);
      toast.success('Proje başarıyla başlatıldı!');
      fetchProjects();
    } catch (error) {
      toast.error('Proje başlatılamadı');
    }
  };

  const filteredProjects = projects.filter((project) => {
    if (filterStatus === 'ALL') return true;
    return project.status === filterStatus;
  });

  if (loading) {
    return (
      <div className="space-y-4 p-8">
        <Skeleton className="h-12 w-[250px]" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-[200px] rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center gap-3 mb-8">
        <PageHeader title="Projeler" subtitle="Tüm projelerinizi buradan yönetin ve takip edin." />
        <FeatureInfo
          title="Proje Yönetimi"
          description="Projelerinizin durumunu, görevlerini ve dokümanlarını buradan organize edebilirsiniz."
          steps={[
            "Yeni proje oluşturmak için 'Yeni Proje' butonunu kullanın.",
            'Durum filtrelerini (Aktif, Planlanan) kullanarak listenizi sadeleştirin.',
            'Proje kartına tıklayarak detaylı timeline ve görevlere ulaşın.'
          ]}
        />
      </div>

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8 bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
        <div className="flex gap-2 p-1 bg-slate-100 rounded-xl">
          <button
            onClick={() => setFilterStatus('ALL')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${filterStatus === 'ALL' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            Tümü
          </button>
          <button
            onClick={() => setFilterStatus('ACTIVE')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${filterStatus === 'ACTIVE' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            Aktif
          </button>
          <button
            onClick={() => setFilterStatus('PLANNED')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${filterStatus === 'PLANNED' ? 'bg-white text-amber-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            Planlanan
          </button>
          <button
            onClick={() => setFilterStatus('PASSIVE')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${filterStatus === 'PASSIVE' ? 'bg-white text-slate-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            Pasif
          </button>
          <button
            onClick={() => setFilterStatus('COMPLETED')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${filterStatus === 'COMPLETED' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            Tamamlanan
          </button>
        </div>

        <div className="flex items-center gap-3">
          <div className="bg-slate-100 p-1 rounded-lg flex items-center">
            <button
              onClick={() => setView('grid')}
              className={`p-2 rounded-md transition-all ${view === 'grid' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}
              title="Liste Görünümü"
            >
              <Grid size={18} />
            </button>
            <button
              onClick={() => setView('calendar')}
              className={`p-2 rounded-md transition-all ${view === 'calendar' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}
              title="Takvim Görünümü"
            >
              <CalendarDays size={18} />
            </button>
          </div>
          <button
            onClick={() => setShowTemplateManager(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-white border-2 border-slate-200 text-slate-700 rounded-xl hover:border-slate-300 hover:bg-slate-50 transition-all font-bold text-sm"
          >
            <LayoutTemplate size={18} /> Şablonlar
          </button>
          {user?.role !== 'customer' && (
            <button
              onClick={() => setShowModal(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-blue-100 transition-all"
            >
              <Briefcase size={18} /> Yeni Proje
            </button>
          )}
        </div>
      </div>

      {view === 'grid' ? (
        filteredProjects.length > 0 ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              {filteredProjects.map((project) => (
                <div
                  key={project.id}
                  className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group relative"
                >
                  {/* Action Buttons */}
                  <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity z-50">
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setDeleteModal({ show: true, projectId: project.id, projectName: project.name });
                      }}
                      className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors bg-white shadow-sm border border-slate-100"
                      title="Sil"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>

                  <div
                    onClick={(e) => {
                      if (e.target.closest('button')) return;
                      navigate(`/projects/${project.id}`);
                    }}
                    className="cursor-pointer"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div
                        className={`p-3 rounded-2xl ${project.status === 'COMPLETED' ? 'bg-emerald-100 text-emerald-600' :
                          project.status === 'ACTIVE' ? 'bg-blue-100 text-blue-600' :
                            project.status === 'PASSIVE' ? 'bg-slate-100 text-slate-400' :
                              'bg-amber-100 text-amber-600'
                          }`}
                      >
                        {project.status === 'COMPLETED' ? <CheckCircle2 size={24} /> :
                          project.status === 'ACTIVE' ? <Clock size={24} /> :
                            <CircleDashed size={24} />}
                      </div>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold tracking-wide ${project.status === 'COMPLETED' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' :
                          project.status === 'ACTIVE' ? 'bg-blue-50 text-blue-700 border border-blue-100' :
                            project.status === 'PASSIVE' ? 'bg-slate-50 text-slate-500 border border-slate-200' :
                              'bg-amber-50 text-amber-700 border border-amber-100'
                          }`}
                      >
                        {project.status === 'COMPLETED' ? 'TAMAMLANDI' :
                          project.status === 'ACTIVE' ? 'DEVAM EDİYOR' :
                            project.status === 'PASSIVE' ? 'PASİF' : 'PLANLANIYOR'}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-slate-800 mb-2 group-hover:text-blue-600 transition-colors line-clamp-1">
                      {project.name}
                    </h3>
                    <p className="text-slate-500 text-sm mb-6 line-clamp-2 h-10">
                      {project.description || 'Açıklama girilmemiş.'}
                    </p>

                    <div className="space-y-3 pt-4 border-t border-slate-50">
                      <div className="flex items-center text-sm text-slate-600">
                        <Briefcase size={16} className="mr-2 text-slate-400" />
                        <span className="font-medium line-clamp-1">
                          {project.customer?.companyName || 'Müşteri Belirtilmemiş'}
                        </span>
                      </div>
                      <div className="flex items-center text-sm text-slate-600">
                        <Calendar size={16} className="mr-2 text-slate-400" />
                        <span className="font-medium">
                          {project.startDate ? new Date(project.startDate).toLocaleDateString('tr-TR') : '-'}
                        </span>
                      </div>
                    </div>

                    {project.status === 'PASSIVE' && user?.role !== 'customer' && (
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          handleActivateProject(project.id);
                        }}
                        className="mt-6 w-full py-3 bg-emerald-600 text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-100"
                      >
                        <Plus size={18} /> Projeyi Başlat
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8 flex items-center justify-between bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
              <div className="text-sm text-slate-500 font-medium">
                Toplam <span className="text-slate-900 font-bold">{pagination.total}</span> projeden gösteriliyor
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handlePageChange(pagination.page - 1)}
                  disabled={pagination.page === 1}
                  className="p-2 rounded-xl hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed text-slate-600 transition-colors border border-transparent hover:border-slate-200"
                >
                  <ChevronLeft size={20} />
                </button>
                <button
                  onClick={() => handlePageChange(pagination.page + 1)}
                  disabled={pagination.page === pagination.totalPages}
                  className="p-2 rounded-xl hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed text-slate-600 transition-colors border border-transparent hover:border-slate-200"
                >
                  <ChevronRight size={20} />
                </button>
              </div>
            </div>
          </>
        ) : (
          <EmptyState
            title="Proje Bulunamadı"
            description="Henüz oluşturulmuş bir proje yok veya filtre kriterlerine uygun proje bulunamadı."
            actionLabel="Yeni Proje Oluştur"
            onAction={() => setShowModal(true)}
          />
        )
      ) : (
        <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
              <CalendarDays className="text-blue-600" />
              Proje Takvimi
            </h3>
          </div>
          <div className="h-[600px] flex items-center justify-center border-2 border-dashed border-slate-200 rounded-2xl bg-slate-50">
            <p className="text-slate-400">Takvim görünümü geliştirme aşamasındadır.</p>
          </div>
        </div>
      )}

      {/* New Project Modal */}
      {
        showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white rounded-[2.5rem] w-full max-w-2xl overflow-hidden shadow-2xl animate-in zoom-in duration-300">
              <div className="p-8 border-b border-slate-100 bg-slate-50/50">
                <h2 className="text-2xl font-black text-slate-800">Yeni Proje Oluştur</h2>
                <p className="text-slate-500 text-sm mt-1">
                  Lütfen proje detaylarını eksiksiz doldurun.
                </p>
              </div>
              <form
                onSubmit={handleCreateProject}
                className="p-8 space-y-6 max-h-[70vh] overflow-y-auto"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">
                      Proje Türü (DNA)
                    </label>
                    <select
                      required
                      className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-6 py-4 outline-none focus:ring-2 focus:ring-blue-600 transition-all font-medium appearance-none"
                      value={formData.type}
                      onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                    >
                      <option value="">Tür Seçiniz...</option>
                      <option value="HIBE">Hibe / Teşvik</option>
                      <option value="CONSULTANCY">Danışmanlık</option>
                      <option value="SOFTWARE">Yazılım / Teknoloji</option>
                      <option value="OTHER">Diğer</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">
                      Proje Şablonu (Opsiyonel)
                    </label>
                    <select
                      className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-6 py-4 outline-none focus:ring-2 focus:ring-blue-600 transition-all font-medium appearance-none"
                      value={formData.templateId}
                      onChange={(e) => setFormData({ ...formData, templateId: e.target.value })}
                    >
                      <option value="">Şablon Seçiniz...</option>
                      {templates.map((t) => (
                        <option key={t.id} value={t.id}>{t.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">
                      Proje Adı
                    </label>
                    <input
                      type="text"
                      required
                      className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-6 py-4 outline-none focus:ring-2 focus:ring-blue-600 transition-all font-bold text-slate-800"
                      placeholder="Örn: E-Ticaret Sitesi Yenileme"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">
                      Müşteri Seçimi
                    </label>
                    <select
                      required
                      className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-6 py-4 outline-none focus:ring-2 focus:ring-blue-600 transition-all font-medium appearance-none"
                      value={formData.customer.connect.id}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          customer: { connect: { id: parseInt(e.target.value) } }
                        })
                      }
                    >
                      <option value="">Seçiniz</option>
                      {customers.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.companyName || c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">
                    Proje Açıklaması
                  </label>
                  <textarea
                    required
                    rows="3"
                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-6 py-4 outline-none focus:ring-2 focus:ring-blue-600 transition-all resize-none font-medium text-slate-600"
                    placeholder="Proje kapsamı ve detayları..."
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">
                      Yazım Ücreti (Peşin)
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-6 py-4 outline-none focus:ring-2 focus:ring-blue-600 transition-all font-mono font-bold"
                        placeholder="0.00"
                        value={formData.contractAmount}
                        onChange={(e) => setFormData({ ...formData, contractAmount: e.target.value })}
                      />
                      <span className="absolute right-4 top-4 text-slate-400 font-bold">₺</span>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">
                      Yürütme Hizmet Bedeli
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        required
                        className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-6 py-4 outline-none focus:ring-2 focus:ring-blue-600 transition-all font-mono font-bold"
                        placeholder="0.00"
                        value={formData.budget}
                        onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                      />
                      <span className="absolute right-4 top-4 text-slate-400 font-bold">₺</span>
                    </div>
                  </div>
                </div>

                <div className="mt-6">
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">
                    Tahmini Yarar / Hibe (Müşteri İçin)
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-6 py-4 outline-none focus:ring-2 focus:ring-blue-600 transition-all font-mono font-bold"
                      placeholder="0.00"
                      value={formData.estimatedBenefit}
                      onChange={(e) => setFormData({ ...formData, estimatedBenefit: e.target.value })}
                    />
                    <span className="absolute right-4 top-4 text-slate-400 font-bold">₺</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">
                      Başlangıç Tarihi
                    </label>
                    <input
                      type="date"
                      required
                      className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-6 py-4 outline-none focus:ring-2 focus:ring-blue-600 transition-all font-medium text-slate-600"
                      value={formData.startDate}
                      onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">
                      Bitiş Tarihi
                    </label>
                    <input
                      type="date"
                      required
                      className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-6 py-4 outline-none focus:ring-2 focus:ring-blue-600 transition-all font-medium text-slate-600"
                      value={formData.endDate}
                      onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                    />
                  </div>
                </div>

                <div className="flex gap-4 pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 py-4 rounded-2xl font-bold transition-all"
                  >
                    İptal
                  </button>
                  <button
                    type="submit"
                    className="flex-[2] bg-blue-600 hover:bg-blue-700 text-white py-4 rounded-2xl font-bold shadow-lg shadow-blue-200 transition-all active:scale-[0.98]"
                  >
                    Projeyi Oluştur
                  </button>
                </div>
              </form>
            </div>
          </div>
        )
      }

      {showTemplateManager && <TemplateManager onClose={() => setShowTemplateManager(false)} />}

      {/* Delete Confirmation Modal */}
      {
        deleteModal.show && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white rounded-[2rem] w-full max-w-md overflow-hidden shadow-2xl animate-in zoom-in duration-300">
              <div className="p-8">
                <h3 className="text-xl font-bold text-slate-800 mb-2">Projeyi Sil?</h3>
                <p className="text-slate-600 mb-6">
                  <span className="font-bold text-slate-800">{deleteModal.projectName}</span> projesini ve tüm ilişkili verilerini silmek istediğinize emin misiniz? Bu işlem geri alınamaz!
                </p>
                <div className="flex gap-3">
                  <button
                    onClick={() => setDeleteModal({ show: false, projectId: null, projectName: '' })}
                    className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 py-3 rounded-xl font-bold transition-all"
                  >
                    İptal
                  </button>
                  <button
                    onClick={async () => {
                      try {
                        await api.delete(`/api/projects/${deleteModal.projectId}`);
                        toast.success('Proje başarıyla silindi');
                        setDeleteModal({ show: false, projectId: null, projectName: '' });
                        fetchProjects();
                      } catch (error) {
                        console.error(error);
                        toast.error('Proje silinemedi');
                      }
                    }}
                    className="flex-1 bg-red-600 hover:bg-red-700 text-white py-3 rounded-xl font-bold shadow-lg shadow-red-200 transition-all active:scale-[0.98]"
                  >
                    Sil
                  </button>
                </div>
              </div>
            </div>
          </div>
        )
      }
    </div >
  );
};

export default Projects;
