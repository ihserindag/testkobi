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
import ProjectTasks from '../components/project/ProjectTasks';
import ProjectExecution from '../components/project/ProjectExecution';
import ProjectDocuments from '../components/project/ProjectDocuments';
import ProjectCommunication from '../components/project/ProjectCommunication';
import useAuthStore from '../store/useAuthStore';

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

  // Comments
  const [newComment, setNewComment] = useState('');

  const handleSendComment = async () => {
    if (!newComment.trim()) return;
    try {
      const token = localStorage.getItem('token');
      await api.post(
        `/api/projects/${id}/comments`,
        { content: newComment }
      );
      setNewComment('');
      fetchProjectDetails();
    } catch (error) {
      console.error(error);
      alert(error.message || 'Yorum gönderilemedi');
    }
  };

  const handleStatusUpdate = async (newStatus) => {
    try {
      const token = localStorage.getItem('token');
      await api.patch(
        `/api/projects/${id}`,
        { status: newStatus }
      );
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

  useEffect(() => {
    fetchProjectDetails();
    fetchUsers();
  }, [id]);

  const fetchUsers = async () => {
    try {
      const response = await api.get('/api/users');
      setUsers(response.data.data || response.data);
    } catch (error) {
      console.error('Users not loaded', error);
    }
  };

  useEffect(() => {
    if (project) setDescText(project.description || '');
  }, [project]);

  useEffect(() => {
    if (project) setNameText(project.name || '');
  }, [project]);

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
      await api.patch(`/api/projects/${id}`, financeData);
      setIsEditingFinance(false);
      fetchProjectDetails();
      toast.success('Finansal bilgiler güncellendi');
    } catch (error) {
      console.error(error);
      toast.error('Finansal bilgiler güncellenemedi');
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
      setLoading(false);
    } catch (error) {
      console.error(error);
      setError(error.message || 'Proje yüklenirken hata oluştu');
      setLoading(false);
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
        await api.post(
          `/api/projects/${id}/documents`,
          { name: docLink.name, link: docLink.link }
        );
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

  if (loading) return <div className="p-8 text-center text-slate-500">Yükleniyor...</div>;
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
    <div className="flex flex-col h-full bg-slate-50">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 px-8 py-6">
        <button
          onClick={() => navigate('/projects')}
          className="flex items-center gap-2 text-slate-500 hover:text-slate-800 mb-4 transition-colors"
        >
          <ArrowLeft size={18} /> Projelere Dön
        </button>
        <div className="flex justify-between items-start">
          <div>
            <div className="flex items-center gap-3 mb-2">
              {isEditingName && !isCustomer ? (
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={nameText}
                    onChange={(e) => setNameText(e.target.value)}
                    className="text-3xl font-bold text-slate-800 border-b-2 border-blue-500 outline-none bg-transparent"
                    autoFocus
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleUpdateName();
                      if (e.key === 'Escape') {
                        setIsEditingName(false);
                        setNameText(project.name);
                      }
                    }}
                  />
                  <button
                    onClick={handleUpdateName}
                    className="p-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    title="Kaydet"
                  >
                    <CheckCircle size={18} />
                  </button>
                  <button
                    onClick={() => {
                      setIsEditingName(false);
                      setNameText(project.name);
                    }}
                    className="p-1.5 bg-slate-200 text-slate-600 rounded-lg hover:bg-slate-300 transition-colors"
                    title="İptal"
                  >
                    <X size={18} />
                  </button>
                </div>
              ) : (
                <h1
                  className={`text-3xl font-bold text-slate-800 ${!isCustomer ? 'cursor-pointer hover:text-blue-600 transition-colors' : ''}`}
                  onClick={() => !isCustomer && setIsEditingName(true)}
                  title={!isCustomer ? "Düzenlemek için tıklayın" : ""}
                >
                  {project.name}
                  {!isCustomer && <Edit2 size={16} className="inline-block ml-2 opacity-0 group-hover:opacity-50" />}
                </h1>
              )}
              <div className="relative group">
                <span
                  className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-2 cursor-pointer
                                    ${project.status === 'ACTIVE'
                      ? 'bg-blue-100 text-blue-700'
                      : project.status === 'COMPLETED'
                        ? 'bg-emerald-100 text-emerald-700'
                        : project.status === 'CANCELLED'
                          ? 'bg-red-100 text-red-700'
                          : 'bg-slate-100 text-slate-600'
                    }`}
                  onClick={() => setIsEditingStatus(!isEditingStatus)}
                >
                  {project.status === 'ACTIVE'
                    ? 'AKTİF'
                    : project.status === 'COMPLETED'
                      ? 'TAMAMLANDI'
                      : project.status === 'CANCELLED'
                        ? 'İPTAL'
                        : project.status === 'PLANNED'
                          ? 'PLANLANAN'
                          : project.status}
                  <Edit2
                    size={12}
                    className="opacity-50 group-hover:opacity-100 transition-opacity"
                  />
                </span>

                {isEditingStatus && !isCustomer && (
                  <div className="absolute top-full left-0 mt-2 w-40 bg-white rounded-xl shadow-xl border border-slate-100 z-50 overflow-hidden animate-in fade-in zoom-in duration-200">
                    <button
                      onClick={() => handleStatusUpdate('PLANNED')}
                      className="w-full text-left px-4 py-2 text-sm text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                    >
                      Planlanan
                    </button>
                    <button
                      onClick={() => handleStatusUpdate('ACTIVE')}
                      className="w-full text-left px-4 py-2 text-sm text-blue-600 hover:bg-blue-50"
                    >
                      Aktif
                    </button>
                    <button
                      onClick={() => handleStatusUpdate('COMPLETED')}
                      className="w-full text-left px-4 py-2 text-sm text-emerald-600 hover:bg-emerald-50"
                    >
                      Tamamlandı
                    </button>
                    <button
                      onClick={() => handleStatusUpdate('CANCELLED')}
                      className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                    >
                      İptal
                    </button>
                  </div>
                )}
              </div>
            </div>
            <p className="text-slate-500 flex items-center gap-2">
              <Briefcase size={16} />
              {project.customer.companyName}
            </p>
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

      {/* Content Content */}
      <div className="p-8 max-w-7xl mx-auto w-full">
        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-slate-800">Proje Açıklaması</h3>
                {!isEditingDesc ? (
                  !isCustomer && (
                    <button
                      onClick={() => setIsEditingDesc(true)}
                      className="text-blue-600 hover:text-blue-700 text-sm font-medium hover:underline"
                    >
                      Düzenle
                    </button>
                  )
                ) : (
                  <div className="flex gap-2">
                    <button
                      onClick={() => setIsEditingDesc(false)}
                      className="text-slate-500 hover:text-slate-700 text-sm font-medium"
                    >
                      İptal
                    </button>
                    <button
                      onClick={handleUpdateDescription}
                      className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                    >
                      Kaydet
                    </button>
                  </div>
                )}
              </div>

              {isEditingDesc ? (
                <textarea
                  className="w-full p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all min-h-[120px] text-slate-700"
                  value={descText}
                  onChange={(e) => setDescText(e.target.value)}
                  placeholder="Proje açıklamasını buraya giriniz..."
                />
              ) : (
                <p className="text-slate-600 leading-relaxed whitespace-pre-wrap">
                  {project.description || 'Açıklama bulunmuyor.'}
                </p>
              )}
            </div>
            <div className="space-y-6">
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                <h3 className="font-bold text-slate-800 mb-4">Zaman Çizelgesi</h3>
                <div className="space-y-4">
                  <div className="flex items-center gap-3 text-sm">
                    <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600">
                      <Calendar size={18} />
                    </div>
                    <div>
                      <p className="text-slate-400 text-xs">Başlangıç</p>
                      <p className="font-medium text-slate-700">
                        {project.startDate
                          ? new Date(project.startDate).toLocaleDateString('tr-TR')
                          : '-'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <div className="w-10 h-10 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600">
                      <Clock size={18} />
                    </div>
                    <div>
                      <p className="text-slate-400 text-xs">Bitiş Hedefi</p>
                      <p className="font-medium text-slate-700">
                        {project.endDate
                          ? new Date(project.endDate).toLocaleDateString('tr-TR')
                          : '-'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <ProjectFinanceSummary
                project={project}
                isCustomer={isCustomer}
                isEditingFinance={isEditingFinance}
                setIsEditingFinance={setIsEditingFinance}
                financeData={financeData}
                setFinanceData={setFinanceData}
                handleUpdateFinance={handleUpdateFinance}
                handleCreateQuote={handleCreateQuote}
              />
            </div>
          </div>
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
