import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import {
  Info,
  Calendar,
  Clock,
  CheckCircle2,
  FileText,
  ArrowLeft,
  Briefcase,
  LayoutList,
  ListTodo,
  Download,
  ExternalLink,
  MessageSquare,
  AlertCircle,
  TrendingUp
} from 'lucide-react';
import TimelineView from '../../components/TimelineView';

const CustomerProjectDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('overview'); // overview, timeline, documents

  const fetchProjectDetails = async () => {
    try {
      const res = await api.get(`/api/projects/${id}`);
      setProject(res.data.data);
      setLoading(false);
    } catch (error) {
      console.error(error);
      setError(error.message || 'Proje yüklenirken bir hata oluştu');
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchProjectDetails();
  }, [id]);

  if (loading)
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-slate-500 font-medium">Proje detayları hazırlanıyor...</p>
        </div>
      </div>
    );

  if (error || !project)
    return (
      <div className="p-8 text-center flex flex-col items-center gap-4 bg-white rounded-3xl border border-slate-100 shadow-sm mx-auto max-w-2xl mt-12">
        <div className="w-16 h-16 bg-red-50 text-red-500 rounded-2xl flex items-center justify-center mb-2">
          <AlertCircle size={32} />
        </div>
        <h2 className="text-2xl font-bold text-slate-800">{error || 'Proje bulunamadı'}</h2>
        <p className="text-slate-500">
          Görüntülemeye çalıştığınız proje bulunamadı veya yetkiniz yok.
        </p>
        <button
          onClick={() => navigate('/projects')}
          className="bg-slate-900 text-white px-6 py-3 rounded-xl font-medium hover:bg-slate-800 transition-all flex items-center gap-2"
        >
          <ArrowLeft size={18} /> Projelerime Dön
        </button>
      </div>
    );

  return (
    <div className="max-w-6xl mx-auto animate-in fade-in duration-700">
      {/* Header / Banner Area */}
      <div className="bg-gradient-to-br from-slate-900 to-indigo-900 rounded-[2.5rem] p-8 md:p-12 mb-8 text-white relative overflow-hidden shadow-2xl shadow-indigo-200">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32 blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-blue-500/20 rounded-full -ml-24 -mb-24 blur-3xl"></div>

        <div className="relative z-10">
          <button
            onClick={() => navigate('/projects')}
            className="flex items-center gap-2 text-indigo-200 hover:text-white mb-8 transition-colors text-sm font-medium"
          >
            <ArrowLeft size={18} /> Projelerime Dön
          </button>

          <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <span className="bg-blue-500/30 text-blue-200 px-3 py-1 rounded-full text-xs font-bold backdrop-blur-md border border-white/10 uppercase tracking-wider">
                  {project.status === 'ACTIVE'
                    ? 'Aktif Proje'
                    : project.status === 'COMPLETED'
                      ? 'Tamamlandı'
                      : project.status === 'PLANNED'
                        ? 'Planlanan'
                        : project.status}
                </span>
                <span className="text-slate-400 text-sm flex items-center gap-1">
                  <Clock size={14} /> Son Güncelleme:{' '}
                  {new Date(project.updatedAt).toLocaleDateString('tr-TR')}
                </span>
              </div>
              <h1 className="text-4xl md:text-5xl font-black mb-4 tracking-tight leading-tight">
                {project.name}
              </h1>
              <div className="flex items-center gap-3 text-slate-300">
                <Briefcase size={18} className="text-blue-400" />
                <span className="font-medium text-lg">{project.customer?.companyName}</span>
              </div>
            </div>

            <div className="bg-white/10 backdrop-blur-xl rounded-3xl p-6 border border-white/10 flex flex-col items-center">
              <div className="text-blue-300 text-xs font-bold mb-1 uppercase tracking-widest">
                Tamamlanma Oranı
              </div>
              <div className="text-4xl font-extrabold text-white">{project.progress || 0}%</div>
              <div className="w-32 h-2 bg-white/10 rounded-full mt-3 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-blue-400 to-emerald-400 transition-all duration-1000"
                  style={{ width: `${project.progress || 0}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Tabs */}
      <div className="flex gap-2 p-1 bg-white rounded-2xl shadow-sm border border-slate-100 mb-8 w-fit mx-auto md:mx-0">
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-6 py-3 rounded-xl text-sm font-bold transition-all flex items-center gap-2 ${activeTab === 'overview' ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-500 hover:bg-slate-50'}`}
        >
          <Info size={18} /> Genel Bakış
        </button>
        <button
          onClick={() => setActiveTab('timeline')}
          className={`px-6 py-3 rounded-xl text-sm font-bold transition-all flex items-center gap-2 ${activeTab === 'timeline' ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-500 hover:bg-slate-50'}`}
        >
          <TrendingUp size={18} /> Süreç Takibi
        </button>
        <button
          onClick={() => setActiveTab('documents')}
          className={`px-6 py-3 rounded-xl text-sm font-bold transition-all flex items-center gap-2 ${activeTab === 'documents' ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-500 hover:bg-slate-50'}`}
        >
          <FileText size={18} /> Belgeler
        </button>
      </div>

      {/* Tab Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
        {/* Left Content Area (2/3) */}
        <div className="lg:col-span-2 space-y-8">
          {activeTab === 'overview' && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100">
                <h3 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
                  <LayoutList className="text-blue-600" size={22} />
                  Proje Tanımı
                </h3>
                <p className="text-slate-600 leading-relaxed text-lg whitespace-pre-wrap">
                  {project.description || 'Bu proje için henüz bir açıklama girilmemiş.'}
                </p>
              </div>

              <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100">
                <h3 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
                  <ListTodo className="text-blue-600" size={22} />
                  Bekleyen Görevler ({project.tasks?.filter((t) => !t.isCompleted).length || 0})
                </h3>
                <div className="space-y-4">
                  {project.tasks?.length > 0 ? (
                    project.tasks
                      .filter((t) => !t.isCompleted)
                      .slice(0, 5)
                      .map((task) => (
                        <div
                          key={task.id}
                          className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100 group hover:border-blue-200 transition-all"
                        >
                          <div className="flex items-center gap-4">
                            <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-slate-400 group-hover:text-blue-500 transition-colors">
                              <Clock size={18} />
                            </div>
                            <div>
                              <p className="font-bold text-slate-700">{task.title}</p>
                              <p className="text-xs text-slate-400">
                                Vade: {new Date(task.dueDate).toLocaleDateString('tr-TR')}
                              </p>
                            </div>
                          </div>
                          <span className="bg-amber-100 text-amber-700 px-3 py-1 rounded-full text-[10px] font-bold">
                            DEVAM EDİYOR
                          </span>
                        </div>
                      ))
                  ) : (
                    <div className="text-center py-8 text-slate-400">
                      Henüz bir görev atanmamış.
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'timeline' && (
            <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <h3 className="text-xl font-bold text-slate-800 mb-10 flex items-center gap-2">
                <TrendingUp className="text-blue-600" size={22} />
                Proje Yol Haritası
              </h3>
              <div className="px-4">
                <TimelineView steps={project.steps} />
              </div>

              <div className="mt-16 space-y-6">
                <h4 className="font-bold text-slate-800 text-lg border-b border-slate-50 pb-4">
                  Detaylı Süreç Adımları
                </h4>
                {project.steps?.map((step, index) => (
                  <div
                    key={step.id}
                    className={`p-6 rounded-2xl border transition-all ${step.status === 'COMPLETED' ? 'bg-emerald-50/30 border-emerald-100' : step.status === 'IN_PROGRESS' ? 'bg-blue-50/30 border-blue-100' : 'bg-slate-50 border-slate-100'}`}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${step.status === 'COMPLETED' ? 'bg-emerald-500 text-white' : 'bg-slate-200 text-slate-500'}`}
                        >
                          {index + 1}
                        </div>
                        <h5
                          className={`font-bold text-lg ${step.status === 'COMPLETED' ? 'text-emerald-800' : 'text-slate-800'}`}
                        >
                          {step.title}
                        </h5>
                      </div>
                      <span
                        className={`px-3 py-1 rounded-full text-[10px] font-bold ${
                          step.status === 'COMPLETED'
                            ? 'bg-emerald-100 text-emerald-700'
                            : step.status === 'IN_PROGRESS'
                              ? 'bg-blue-100 text-blue-700'
                              : 'bg-slate-200 text-slate-600'
                        }`}
                      >
                        {step.status === 'COMPLETED'
                          ? 'TAMAMLANDI'
                          : step.status === 'IN_PROGRESS'
                            ? 'SÜRÜYOR'
                            : 'BEKLENİYOR'}
                      </span>
                    </div>
                    <p className="text-slate-500 text-sm ml-11">{step.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'documents' && (
            <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <h3 className="text-xl font-bold text-slate-800 mb-8 flex items-center gap-2">
                <FileText className="text-blue-600" size={22} />
                Proje Dokümanları
              </h3>
              {project.documents?.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {project.documents.map((doc) => (
                    <div
                      key={doc.id}
                      className="p-5 bg-slate-50 rounded-3xl border border-slate-100 flex items-center justify-between group hover:border-blue-200 hover:bg-white transition-all shadow-hover hover:shadow-xl hover:shadow-blue-50"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-blue-600 shadow-sm border border-slate-100">
                          {doc.type === 'LINK' ? (
                            <ExternalLink size={20} />
                          ) : (
                            <FileText size={20} />
                          )}
                        </div>
                        <div>
                          <p className="font-bold text-slate-700 truncate max-w-[150px]">
                            {doc.name}
                          </p>
                          <p className="text-[10px] text-slate-400 uppercase tracking-tighter">
                            {new Date(doc.createdAt).toLocaleDateString('tr-TR')}
                          </p>
                        </div>
                      </div>
                      <a
                        href={doc.url || doc.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-3 bg-white text-slate-400 hover:text-blue-600 hover:shadow-md rounded-xl transition-all border border-slate-100"
                      >
                        <Download size={18} />
                      </a>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-16">
                  <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300">
                    <FileText size={32} />
                  </div>
                  <p className="text-slate-400">Henüz bir doküman paylaşılmamış.</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Sidebar Area (1/3) */}
        <div className="space-y-8">
          {/* Time Info Card */}
          <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100">
            <h4 className="font-bold text-slate-800 mb-6 border-b border-slate-50 pb-4">
              Proje Takvimi
            </h4>
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center">
                  <Calendar size={22} />
                </div>
                <div>
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">
                    Başlangıç Tarihi
                  </p>
                  <p className="text-lg font-bold text-slate-800">
                    {project.startDate
                      ? new Date(project.startDate).toLocaleDateString('tr-TR')
                      : '-'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center">
                  <CheckCircle2 size={22} />
                </div>
                <div>
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">
                    Hedeflenen Bitiş
                  </p>
                  <p className="text-lg font-bold text-slate-800">
                    {project.endDate ? new Date(project.endDate).toLocaleDateString('tr-TR') : '-'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Support Quick Action */}
          <div className="bg-indigo-600 rounded-[2rem] p-8 text-white shadow-xl shadow-indigo-100 flex flex-col gap-6 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-2xl group-hover:scale-150 transition-transform duration-1000"></div>
            <h4 className="text-xl font-bold relative z-10 leading-tight">
              Yardıma mı ihtiyacınız var?
            </h4>
            <p className="text-indigo-100 text-sm relative z-10 opacity-90 leading-relaxed">
              Projenizle ilgili her türlü soru ve talebiniz için destek ekibimize hemen mesaj
              atabilirsiniz.
            </p>
            <button
              onClick={() => navigate('/messages')}
              className="bg-white text-indigo-600 px-6 py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-slate-50 transition-all shadow-lg text-sm relative z-10 active:scale-95"
            >
              <MessageSquare size={18} /> Destek Talebi Aç
            </button>
          </div>

          {/* Team Info if available */}
          <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100">
            <h4 className="font-bold text-slate-800 mb-6 border-b border-slate-50 pb-4">
              Proje Ekibi
            </h4>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center text-slate-400 font-bold">
                PW
              </div>
              <div>
                <p className="font-bold text-slate-700">Proje Yöneticisi</p>
                <p className="text-xs text-slate-400">İpekyolu SmartWays Team</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomerProjectDetails;
