import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { toast } from 'sonner';
import {
  Info,
  Calendar,
  Clock,
  CheckSquare,
  FileText,
  ArrowLeft,
  MoreVertical,
  Briefcase,
  LayoutList,
  ListTodo,
  CheckCircle,
  Plus,
  Trash2,
  X,
  File,
  Link as LinkIcon,
  Upload,
  Edit2,
  User,
  MessageSquare,
  Send,
  CreditCard,
  Banknote
} from 'lucide-react';
import PageHeader from '../components/PageHeader';
import TimelineView from '../components/TimelineView';
import ProjectFinanceSummary from '../components/project/ProjectFinanceSummary';
import ProjectOverview from '../components/project/ProjectOverview';
import ProjectTasks from '../components/project/ProjectTasks';
import ProjectExecution from '../components/project/ProjectExecution';
import ProjectDocuments from '../components/project/ProjectDocuments';
import ProjectCommunication from '../components/project/ProjectCommunication';
import ProjectPaymentPlan from '../components/project/ProjectPaymentPlan';
import useAuthStore from '../store/useAuthStore';
import { Skeleton } from '../components/ui/skeleton';

const ProjectDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('overview'); // overview, tasks, execution, docs
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [newTask, setNewTask] = useState({ title: '', dueDate: '', assigneeId: '' });
  const [users, setUsers] = useState([]);
  const { user: currentUser } = useAuthStore();
  const isCustomer = currentUser?.role === 'customer';
  // Documents
  const [showDocModal, setShowDocModal] = useState(false);
  const [uploadType, setUploadType] = useState('FILE'); // FILE or LINK
  const [docFile, setDocFile] = useState(null);
  const [docLink, setDocLink] = useState({ name: '', link: '' });
  // Steps
  const [showStepModal, setShowStepModal] = useState(false);
  const [editingStep, setEditingStep] = useState(null); // null for create, object for edit
  const [stepFormData, setStepFormData] = useState({
    title: '',
    description: '',
    startDate: '',
    endDate: ''
  });

  // Description Editing
  const [isEditingDesc, setIsEditingDesc] = useState(false);
  const [descText, setDescText] = useState('');
  const [isEditingStatus, setIsEditingStatus] = useState(false);

  // Name Editing
  const [isEditingName, setIsEditingName] = useState(false);
  const [nameText, setNameText] = useState('');

  // Financial Editing
  const [isEditingFinance, setIsEditingFinance] = useState(false);
  const [financeData, setFinanceData] = useState({
    contractAmount: 0,
    budget: 0,
    estimatedBenefit: 0
  });
  const [syncFinance, setSyncFinance] = useState(false); // New State for Sync

  // Comments
  const [newComment, setNewComment] = useState('');

  const handleSendComment = async () => {
    if (!newComment.trim()) return;
    try {
      await api.post(`/api/projects/${id}/comments`, { content: newComment });
      setNewComment('');
      fetchProjectDetails();
    } catch (error) {
      console.error(error);
      alert(error.message || 'Yorum gönderilemedi');
    }
  };

  const handleStatusUpdate = async (newStatus) => {
    try {
      await api.patch(`/api/projects/${id}`, { status: newStatus });
      setIsEditingStatus(false);
      fetchProjectDetails();
    } catch (error) {
      console.error(error);
      alert(error.message || 'Durum güncellenemedi');
    }
  };

  const handleCreateQuote = async () => {
    try {
      await api.post(`/api/projects/${id}/create-quote`, {});
      toast.success('Finansal teklif (Taslak Fatura) oluşturuldu.');
      fetchProjectDetails();
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.error || 'Teklif oluşturulamadı');
    }
  };

  const fetchProjectDetails = async () => {
    try {
      const response = await api.get(`/api/projects/${id}`);
      const data = response.data.data || response.data;
      setProject(data);
      setFinanceData({
        contractAmount: data.contractAmount || 0,
        budget: data.budget || 0,
        estimatedBenefit: data.estimatedBenefit || 0
      });
      setDescText(data.description || '');
      setNameText(data.name || '');
      setLoading(false);
    } catch (error) {
      console.error(error);
      setError(error.message || 'Proje yüklenirken hata oluştu');
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await api.get('/api/users');
      setUsers(response.data.data || response.data);
    } catch (error) {
      console.error('Users not loaded', error);
    }
  };

  useEffect(() => {
    fetchProjectDetails();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchUsers();
  }, [id, fetchProjectDetails]);

  const handleUpdateDescription = async () => {
    try {
      await api.patch(`/api/projects/${id}`, { description: descText });
      setIsEditingDesc(false);
      fetchProjectDetails();
    } catch (error) {
      console.error(error);
      alert('Açıklama güncellenemedi');
    }
  };

  const handleUpdateName = async () => {
    if (!nameText.trim()) {
      alert('Proje adı boş olamaz');
      return;
    }
    try {
      await api.patch(`/api/projects/${id}`, { name: nameText });
      setIsEditingName(false);
      fetchProjectDetails();
      toast.success('Proje adı güncellendi');
    } catch (error) {
      console.error(error);
      alert('Proje adı güncellenemedi');
    }
  };

  const handleUpdateFinance = async () => {
    try {
      await api.patch(`/api/projects/${id}`, { ...financeData, syncFinance });
      setIsEditingFinance(false);
      setSyncFinance(false);
      fetchProjectDetails();
      toast.success('Finansal bilgiler güncellendi');
    } catch (error) {
      console.error(error);
      toast.error('Finansal bilgiler güncellenemedi');
    }
  };

  const handleAddPayment = async (amount) => {
    try {
      await api.post(`/api/projects/${id}/payment`, { amount });
      toast.success('Ödeme başarıyla alındı.');
      fetchProjectDetails(); // Refresh to see updated numbers
    } catch (error) {
      console.error(error);
      const errorMsg = error.response?.data?.error || error.message || 'Ödeme alınamadı';
      toast.error(errorMsg);
    }
  };

  const handleStepStatusChange = async (stepId, newStatus) => {
    try {
      await api.patch(`/api/projects/steps/${stepId}`, { status: newStatus });
      fetchProjectDetails(); // Refresh
    } catch (error) {
      console.error(error);
    }
  };

  const handleSaveStep = async (e) => {
    e.preventDefault();
    try {
      if (editingStep) {
        // Update
        await api.patch(`/api/projects/steps/${editingStep.id}`, stepFormData);
      } else {
        // Create
        await api.post(`/api/projects/${id}/steps`, stepFormData);
      }
      setShowStepModal(false);
      setEditingStep(null);
      setStepFormData({ title: '', description: '', startDate: '', endDate: '' });
      fetchProjectDetails();
    } catch (error) {
      console.error(error);
      alert('Aşama kaydedilemedi');
    }
  };

  const handleDeleteStep = async (stepId) => {
    if (!confirm('Bu aşamayı silmek istediğinize emin misiniz?')) return;
    try {
      await api.delete(`/api/projects/steps/${stepId}`);
      fetchProjectDetails();
    } catch (error) {
      console.error(error);
    }
  };

  const openStepModal = (step = null) => {
    if (step) {
      setEditingStep(step);
      setStepFormData({
        title: step.title,
        description: step.description || '',
        startDate: step.startDate ? step.startDate.split('T')[0] : '',
        endDate: step.endDate ? step.endDate.split('T')[0] : ''
      });
    } else {
      setEditingStep(null);
      setStepFormData({ title: '', description: '', startDate: '', endDate: '' });
    }
    setShowStepModal(true);
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/api/projects/${id}/tasks`, newTask);
      setShowTaskModal(false);
      setNewTask({ title: '', dueDate: '', assigneeId: '' });
      fetchProjectDetails();
    } catch (error) {
      console.error(error);
      alert('Görev oluşturulamadı');
    }
  };

  const handleTaskStatusChange = async (taskId, newStatus) => {
    try {
      await api.patch(`/api/projects/tasks/${taskId}`, { status: newStatus });
      fetchProjectDetails();
    } catch (error) {
      console.error(error);
    }
  };

  const handleDeleteTask = async (taskId) => {
    try {
      await api.delete(`/api/projects/tasks/${taskId}`);
      fetchProjectDetails();
    } catch (error) {
      console.error(error);
    }
  };

  const handleUploadDocument = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const data = new FormData();

      if (uploadType === 'FILE' && docFile) {
        data.append('file', docFile);
      } else if (uploadType === 'LINK') {
        data.append('name', docLink.name);
        data.append('link', docLink.link);
      } else {
        return alert('Lütfen dosya seçin veya link girin');
      }

      // Using axios with Content-Type header explicitly for FormData if needed, but axios handles it usually
      // However, for JSON vs Multipart, we need to be careful if it's LINK mode.
      // Our backend handles specific fields. Let's start with FormData for both or JSON for Link.

      if (uploadType === 'LINK') {
        await api.post(`/api/projects/${id}/documents`, { name: docLink.name, link: docLink.link });
      } else {
        await api.post(`/api/projects/${id}/documents`, data);
      }

      setShowDocModal(false);
      setDocFile(null);
      setDocLink({ name: '', link: '' });
      fetchProjectDetails();
    } catch (error) {
      console.error(error);
      alert('Doküman yüklenemedi');
    }
  };

  const handleDeleteDocument = async (docId) => {
    try {
      await api.delete(`/api/projects/documents/${docId}`);
      fetchProjectDetails();
    } catch (error) {
      console.error(error);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col h-full bg-slate-50/50">
        <div className="bg-white border-b border-slate-100 px-10 py-8 shadow-sm">
          <Skeleton className="h-4 w-32 mb-6" />
          <div className="flex justify-between items-end">
            <div className="space-y-4">
              <Skeleton className="h-12 w-[400px]" />
              <div className="flex gap-6">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-4 w-32" />
              </div>
            </div>
            <Skeleton className="h-10 w-48 rounded-full" />
          </div>
          <div className="flex gap-10 mt-10">
            {[1, 2, 3, 4, 5].map((i) => (
              <Skeleton key={i} className="h-4 w-24" />
            ))}
          </div>
        </div>
        <div className="p-8 max-w-7xl mx-auto w-full grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="md:col-span-2 space-y-8">
            <Skeleton className="h-[300px] rounded-[2rem]" />
            <Skeleton className="h-[200px] rounded-[2rem]" />
          </div>
          <div className="space-y-8">
            <Skeleton className="h-[150px] rounded-[2rem]" />
            <Skeleton className="h-[400px] rounded-[2rem]" />
          </div>
        </div>
      </div>
    );
  }
  if (error || !project)
    return (
      <div className="p-8 text-center flex flex-col items-center gap-4">
        <div className="text-red-500 text-lg font-bold">{error || 'Proje bulunamadı'}</div>
        <button onClick={() => navigate('/projects')} className="text-blue-600 hover:underline">
          Listeye Dön
        </button>
      </div>
    );

  const tabs = [
    { id: 'overview', label: 'Genel Bakış', icon: <Info size={18} /> },
    { id: 'payment-plan', label: 'Ödeme Planı', icon: <Banknote size={18} /> },
    { id: 'execution', label: 'Proje Yürütme', icon: <LayoutList size={18} /> },
    { id: 'tasks', label: 'Görevler', icon: <ListTodo size={18} /> },
    { id: 'docs', label: 'Dokümanlar', icon: <FileText size={18} /> },
    ...(!isCustomer
      ? [{ id: 'communication', label: 'İletişim & Log', icon: <MessageSquare size={18} /> }]
      : [])
  ];

  const getStepStatusColor = (status) => {
    switch (status) {
      case 'COMPLETED':
        return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      case 'IN_PROGRESS':
        return 'bg-blue-100 text-blue-700 border-blue-200';
      default:
        return 'bg-slate-100 text-slate-500 border-slate-200';
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-50/50 animate-in fade-in duration-700">
      {/* Header */}
      <div className="bg-white border-b border-slate-100 px-10 py-8 shadow-sm relative z-10">
        <button
          onClick={() => navigate('/projects')}
          className="group flex items-center gap-2 text-slate-400 hover:text-primary mb-6 transition-all font-bold text-xs tracking-widest"
        >
          <ArrowLeft size={16} className="transition-transform group-hover:-translate-x-1" />
          PROJELERE DÖN
        </button>
        <div className="flex justify-between items-end">
          <div>
            <div className="flex items-center gap-4 mb-3">
              {isEditingName && !isCustomer ? (
                <div className="flex items-center gap-3">
                  <input
                    type="text"
                    value={nameText}
                    onChange={(e) => setNameText(e.target.value)}
                    className="text-4xl font-display font-black text-slate-800 border-b-4 border-primary/20 focus:border-primary outline-none bg-transparent py-1 tracking-tighter"
                    autoFocus
                  />
                  <div className="flex gap-1.5">
                    <button
                      onClick={handleUpdateName}
                      className="p-2 bg-primary text-white rounded-lg shadow-primary/20 transition-all hover:scale-110 active:scale-95"
                    >
                      <CheckCircle size={18} />
                    </button>
                    <button
                      onClick={() => {
                        setIsEditingName(false);
                        setNameText(project.name);
                      }}
                      className="p-2 bg-slate-100 text-slate-400 rounded-lg hover:bg-slate-200 transition-all hover:scale-110 active:scale-95"
                    >
                      <X size={18} />
                    </button>
                  </div>
                </div>
              ) : (
                <h1
                  className={`text-4xl font-display font-black text-slate-800 tracking-tighter group flex items-center gap-3 ${!isCustomer ? 'cursor-pointer' : ''}`}
                  onClick={() => !isCustomer && setIsEditingName(true)}
                >
                  {project.name}
                  {!isCustomer && (
                    <Edit2
                      size={18}
                      className="text-slate-300 opacity-0 group-hover:opacity-100 transition-all hover:text-primary"
                    />
                  )}
                </h1>
              )}

              <div className="relative">
                <button
                  onClick={() => !isCustomer && setIsEditingStatus(!isEditingStatus)}
                  className={`px-4 py-1.5 rounded-full text-[10px] font-black tracking-widest flex items-center gap-2.5 transition-all shadow-sm border
                    ${project.status === 'ACTIVE'
                      ? 'bg-blue-50 text-blue-600 border-blue-100 hover:bg-blue-100'
                      : project.status === 'COMPLETED'
                        ? 'bg-emerald-50 text-emerald-600 border-emerald-100 hover:bg-emerald-100'
                        : project.status === 'CANCELLED'
                          ? 'bg-red-50 text-red-600 border-red-100 hover:bg-red-100'
                          : 'bg-slate-50 text-slate-500 border-slate-200 hover:bg-slate-100'
                    }`}
                >
                  <div className={`w-1.5 h-1.5 rounded-full animate-pulse ${project.status === 'ACTIVE' ? 'bg-blue-600' :
                    project.status === 'COMPLETED' ? 'bg-emerald-600' :
                      project.status === 'CANCELLED' ? 'bg-red-600' : 'bg-slate-400'
                    }`} />
                  {project.status === 'ACTIVE'
                    ? 'AKTİF PROJE'
                    : project.status === 'COMPLETED'
                      ? 'TAMAMLANDI'
                      : project.status === 'CANCELLED'
                        ? 'İPTAL EDİLDİ'
                        : project.status === 'PLANNED'
                          ? 'PLANLANAN'
                          : project.status}
                </button>

                {isEditingStatus && !isCustomer && (
                  <div className="absolute top-full left-0 mt-3 w-48 bg-white rounded-2xl shadow-premium border border-slate-100 z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-300">
                    {[
                      { id: 'PLANNED', label: 'Planlanan', color: 'text-slate-600' },
                      { id: 'ACTIVE', label: 'Aktif', color: 'text-blue-600' },
                      { id: 'COMPLETED', label: 'Tamamlandı', color: 'text-emerald-600' },
                      { id: 'CANCELLED', label: 'İptal', color: 'text-red-600' }
                    ].map((s) => (
                      <button
                        key={s.id}
                        onClick={() => handleStatusUpdate(s.id)}
                        className={`w-full text-left px-5 py-3 text-xs font-black uppercase tracking-widest hover:bg-slate-50 transition-colors ${s.color}`}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
            <div className="flex items-center gap-6">
              <p className="text-slate-400 font-bold text-xs tracking-wide flex items-center gap-2">
                <Briefcase size={14} className="text-slate-300" />
                {project.customer.companyName.toUpperCase()}
              </p>
              <div className="w-1 h-1 rounded-full bg-slate-200" />
              <p className="text-slate-400 font-bold text-xs tracking-wide flex items-center gap-2">
                <Calendar size={14} className="text-slate-300" />
                {new Date(project.createdAt).toLocaleDateString('tr-TR')}
              </p>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-10 mt-10 overflow-x-auto no-scrollbar">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`pb-5 flex items-center gap-3 text-[11px] font-black uppercase tracking-[0.2em] relative transition-all whitespace-nowrap
                  ${isActive ? 'text-primary' : 'text-slate-400 hover:text-slate-600'}`}
              >
                <span className={`transition-all duration-300 ${isActive ? 'scale-110' : 'scale-100'}`}>
                  {tab.icon}
                </span>
                {tab.label}
                {isActive && (
                  <div className="absolute bottom-0 left-0 right-0 h-1 bg-primary rounded-full animate-in slide-in-from-left duration-300" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Content Content */}
      <div className="p-8 max-w-7xl mx-auto w-full">
        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <ProjectOverview
            project={project}
            isCustomer={isCustomer}
            isEditingDesc={isEditingDesc}
            setIsEditingDesc={setIsEditingDesc}
            descText={descText}
            setDescText={setDescText}
            handleUpdateDescription={handleUpdateDescription}
            isEditingFinance={isEditingFinance}
            setIsEditingFinance={setIsEditingFinance}
            financeData={financeData}
            setFinanceData={setFinanceData}
            handleUpdateFinance={handleUpdateFinance}
            handleCreateQuote={handleCreateQuote}
            syncFinance={syncFinance}
            setSyncFinance={setSyncFinance}
            handleAddPayment={handleAddPayment}
          />
        )}

        {/* Execution Tab */}
        {activeTab === 'execution' && (
          <ProjectExecution
            project={project}
            isCustomer={isCustomer}
            openStepModal={openStepModal}
            handleStepStatusChange={handleStepStatusChange}
            handleDeleteStep={handleDeleteStep}
            showStepModal={showStepModal}
            setShowStepModal={setShowStepModal}
            editingStep={editingStep}
            stepFormData={stepFormData}
            setStepFormData={setStepFormData}
            handleSaveStep={handleSaveStep}
          />
        )}

        {/* Placeholder for other tabs */}
        {activeTab === 'tasks' && (
          <ProjectTasks
            project={project}
            isCustomer={isCustomer}
            showTaskModal={showTaskModal}
            setShowTaskModal={setShowTaskModal}
            newTask={newTask}
            setNewTask={setNewTask}
            users={users}
            handleCreateTask={handleCreateTask}
            handleTaskStatusChange={handleTaskStatusChange}
            handleDeleteTask={handleDeleteTask}
          />
        )}
        {activeTab === 'docs' && (
          <ProjectDocuments
            project={project}
            isCustomer={isCustomer}
            showDocModal={showDocModal}
            setShowDocModal={setShowDocModal}
            uploadType={uploadType}
            setUploadType={setUploadType}
            docFile={docFile}
            setDocFile={setDocFile}
            docLink={docLink}
            setDocLink={setDocLink}
            handleUploadDocument={handleUploadDocument}
            handleDeleteDocument={handleDeleteDocument}
          />
        )}

        {/* Payment Plan Tab */}
        {activeTab === 'payment-plan' && (
          <ProjectPaymentPlan
            project={project}
            isCustomer={isCustomer}
            onRefresh={fetchProjectDetails}
          />
        )}

        {/* Communication Tab */}
        {activeTab === 'communication' && (
          <ProjectCommunication
            project={project}
            newComment={newComment}
            setNewComment={setNewComment}
            handleSendComment={handleSendComment}
          />
        )}
      </div>
    </div>
  );
};

export default ProjectDetails;
