import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import {
  LayoutDashboard,
  Briefcase,
  DollarSign,
  FileText,
  Bell,
  AlertCircle,
  CheckCircle2,
  ChevronRight,
  Calendar,
  TrendingUp,
  Users,
  RefreshCw
} from 'lucide-react';
import TimelineView from '../components/TimelineView';

const CustomerDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchDashboard = async () => {
    try {
      const res = await api.get('/api/dashboard/customer');
      setData(res.data.data || res.data);
      setLoading(false);
    } catch (err) {
      console.error('Dashboard error:', err);
      setError('Veriler yüklenirken hata oluştu');
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-3xl p-8 h-64 animate-pulse"></div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="bg-white p-6 rounded-2xl shadow-sm h-40 animate-pulse"></div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white p-12 rounded-2xl text-center">
        <AlertCircle size={48} className="mx-auto mb-4 text-red-500" />
        <h2 className="text-xl font-bold text-slate-800 mb-2">Hata</h2>
        <p className="text-slate-600 mb-4">{error}</p>
        <button
          onClick={fetchDashboard}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium"
        >
          Yeniden Dene
        </button>
      </div>
    );
  }

  const { summary, projects, invoices, recentUpdates, customer, proposals } = data;

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(amount);
  };

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-3xl p-6 sm:p-8 text-white shadow-lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-white/20 backdrop-blur-sm rounded-xl">
                <LayoutDashboard size={24} />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold">Hoş Geldiniz!</h1>
                <p className="text-white/80 text-sm">{customer?.companyName}</p>
              </div>
            </div>
            <p className="text-white/90 mt-3 max-w-2xl">
              Projelerinizin durumunu, faturalarınızı ve güncellemeleri buradan takip edebilirsiniz.
            </p>
          </div>
          <button
            onClick={fetchDashboard}
            className="px-4 py-2 bg-white/20 hover:bg-white/30 backdrop-blur-sm text-white font-medium rounded-xl transition-all flex items-center gap-2"
          >
            <RefreshCw size={16} className="hover:rotate-180 transition-transform" />
            Yenile
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          label="Aktif Projeler"
          value={summary?.activeProjects || 0}
          icon={<Briefcase size={24} className="text-blue-600" />}
          color="blue"
          description="Şu an yürütmekteyiz"
        />
        <StatCard
          label="Ödenmemiş Borç"
          value={formatCurrency(summary?.unpaidBalance || 0)}
          icon={<DollarSign size={24} className="text-red-600" />}
          color="red"
          description={
            summary?.upcomingInvoices > 0
              ? `${summary.upcomingInvoices} fatura ödeme bekliyor`
              : 'Beklemede'
          }
        />
        <StatCard
          label="Toplam Ödeme"
          value={formatCurrency(summary?.totalPaid || 0)}
          icon={<TrendingUp size={24} className="text-emerald-600" />}
          color="emerald"
          description="Bugüne kadar"
        />
        <StatCard
          label="Onay Bekleyen"
          value={summary?.pendingProposals || 0}
          icon={<FileText size={24} className="text-indigo-600" />}
          color="indigo"
          description="Yeni teklifleriniz var"
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Projects Column */}
        <div className="lg:col-span-2 space-y-6">
          {proposals?.length > 0 && (
            <>
              <SectionHeader
                title="Onay Bekleyen Teklifler"
                description="Hemen onaylayarak projeye dönüştürebilirsiniz"
                icon={<FileText size={20} />}
              />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {proposals.map((proposal) => (
                  <div
                    key={proposal.id}
                    className="bg-indigo-50 border border-indigo-100 rounded-2xl p-5 hover:shadow-md transition-all"
                  >
                    <div className="flex justify-between items-start mb-3">
                      <div className="font-bold text-indigo-900 text-lg">Teklif #{proposal.id}</div>
                      <div className="text-indigo-600 font-black">
                        {formatCurrency(proposal.amount)}
                      </div>
                    </div>
                    <p className="text-indigo-700/70 text-sm mb-4 line-clamp-2">
                      Yeni proje hazırlığı için teklifiniz hazır.
                    </p>
                    <button
                      onClick={() => (window.location.href = '/proposals')}
                      className="w-full bg-indigo-600 text-white py-2 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-indigo-700 transition-all"
                    >
                      İncele ve Onayla <ChevronRight size={16} />
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}

          <SectionHeader
            title="Aktif Projeler"
            description="Mevcut projelerinizin durumu"
            icon={<Briefcase size={20} />}
          />

          <div className="space-y-4">
            {projects?.length === 0 ? (
              <EmptyState
                icon={<Briefcase size={48} />}
                title="Aktif Proje Yok"
                description="Henüz bir projeniz bulunmamaktadır."
              />
            ) : (
              projects.map((project) => <ProjectCard key={project.id} project={project} />)
            )}
          </div>
        </div>

        {/* Right Column - Invoices & Updates */}
        <div className="space-y-6">
          {/* Upcoming Invoices */}
          <SectionHeader
            title="Ödeme Bekleyen Faturalar"
            description="Yaklaşan ödemeleriniz"
            icon={<FileText size={20} />}
          />

          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
            {invoices?.length === 0 ? (
              <div className="p-8 text-center text-slate-400">
                <CheckCircle2 size={32} className="mx-auto mb-2 opacity-50" />
                <p className="text-sm">Bekleyen fatura yok</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {invoices.map((invoice) => (
                  <InvoiceItem key={invoice.id} invoice={invoice} />
                ))}
              </div>
            )}
          </div>

          {/* Recent Updates */}
          <SectionHeader
            title="Son Güncellemeler"
            description="Proje aktiviteleri"
            icon={<Bell size={20} />}
          />

          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
            {recentUpdates?.length === 0 ? (
              <div className="p-8 text-center text-slate-400">
                <p className="text-sm">Henüz güncelleme yok</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {recentUpdates.map((update) => (
                  <UpdateItem key={update.id} update={update} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ label, value, icon, color, description }) => (
  <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
    <div className="flex justify-between items-start mb-4">
      <div className={`p-3 rounded-xl bg-${color}-50`}>{icon}</div>
    </div>
    <div>
      <p className="text-slate-500 text-sm font-medium">{label}</p>
      <h3 className="text-2xl font-bold text-slate-900 mt-1 mb-1">{value}</h3>
      <p className="text-xs text-slate-400">{description}</p>
    </div>
  </div>
);

const SectionHeader = ({ title, description, icon }) => (
  <div className="flex items-center gap-3">
    <div className="p-2 bg-blue-100 text-blue-600 rounded-lg">{icon}</div>
    <div>
      <h2 className="text-lg font-bold text-slate-800">{title}</h2>
      <p className="text-sm text-slate-500">{description}</p>
    </div>
  </div>
);

const ProjectCard = ({ project }) => {
  const completedTasks = project.tasks.filter((t) => !t.isCompleted).length;
  const pendingTasks = project.tasks.length;

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 hover:shadow-md transition-all cursor-pointer group">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="font-bold text-slate-800 text-lg group-hover:text-blue-600 transition-colors">
            {project.name}
          </h3>
          <p className="text-sm text-slate-500 mt-1">
            {completedTasks} görev bekleniyor • İlerleme %{project.progress || 0}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span
            className={`px-3 py-1 rounded-full text-xs font-bold ${
              project.status === 'ACTIVE'
                ? 'bg-blue-100 text-blue-700'
                : project.status === 'IN_PROGRESS'
                  ? 'bg-emerald-100 text-emerald-700'
                  : 'bg-slate-100 text-slate-700'
            }`}
          >
            {project.status === 'ACTIVE'
              ? 'Aktif'
              : project.status === 'IN_PROGRESS'
                ? 'Devam Ediyor'
                : 'Beklemede'}
          </span>
          <ChevronRight
            size={20}
            className="text-slate-400 group-hover:text-blue-600 transition-colors"
          />
        </div>
      </div>

      {/* Timeline View */}
      <div className="mb-6 mt-4">
        <TimelineView steps={project.steps} />
      </div>

      {/* Next Task Preview */}
      {pendingTasks > 0 && project.tasks.length > 0 && (
        <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
          <div className="flex items-center gap-2 text-sm">
            <Calendar size={14} className="text-amber-600" />
            <span className="text-slate-600">Sonraki görev:</span>
            <span className="font-medium text-slate-800">{project.tasks[0]?.title}</span>
          </div>
        </div>
      )}
    </div>
  );
};

const InvoiceItem = ({ invoice }) => {
  const isOverdue = new Date(invoice.dueDate) < new Date();
  // eslint-disable-next-line react-hooks/purity
  const isNearDue = new Date(invoice.dueDate) <= new Date(Date.now() + 3 * 24 * 60 * 60 * 1000);

  return (
    <div className={`p-4 hover:bg-slate-50 transition-colors ${isOverdue ? 'bg-red-50' : ''}`}>
      <div className="flex justify-between items-start mb-2">
        <div>
          <p className="font-medium text-slate-800">
            {invoice.invoiceNumber || `Fatura #${invoice.id}`}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Vade: {new Date(invoice.dueDate).toLocaleDateString('tr-TR')}
          </p>
        </div>
        <div className="text-right">
          <p className="font-bold text-slate-800">
            {new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(
              invoice.amount
            )}
          </p>
          <span
            className={`inline-block px-2 py-0.5 rounded text-xs font-bold mt-1 ${
              isOverdue
                ? 'bg-red-100 text-red-700'
                : isNearDue
                  ? 'bg-amber-100 text-amber-700'
                  : 'bg-slate-100 text-slate-700'
            }`}
          >
            {isOverdue ? 'Gecikmiş' : isNearDue ? 'Yaklaşan' : 'Beklemede'}
          </span>
        </div>
      </div>
    </div>
  );
};

const UpdateItem = ({ update }) => {
  const daysAgo = Math.floor((new Date() - new Date(update.updatedAt)) / (1000 * 60 * 60 * 24));

  return (
    <div className="p-4 hover:bg-slate-50 transition-colors cursor-pointer">
      <div className="flex justify-between items-start">
        <div className="flex-1">
          <p className="font-medium text-slate-800 text-sm">{update.name}</p>
          <div className="flex items-center gap-2 mt-1">
            <span
              className={`text-xs px-2 py-0.5 rounded ${
                update.status === 'ACTIVE'
                  ? 'bg-blue-100 text-blue-700'
                  : update.status === 'IN_PROGRESS'
                    ? 'bg-emerald-100 text-emerald-700'
                    : update.status === 'COMPLETED'
                      ? 'bg-gray-100 text-gray-700'
                      : 'bg-slate-100 text-slate-700'
              }`}
            >
              {update.status === 'ACTIVE'
                ? 'Aktif'
                : update.status === 'IN_PROGRESS'
                  ? 'Devam Ediyor'
                  : update.status === 'COMPLETED'
                    ? 'Tamamlandı'
                    : 'Beklemede'}
            </span>
            <span className="text-xs text-slate-500">%{update.progress || 0} tamamlanan</span>
          </div>
        </div>
        <span className="text-xs text-slate-400">
          {daysAgo === 0 ? 'Bugün' : daysAgo === 1 ? 'Dün' : `${daysAgo} gün önce`}
        </span>
      </div>
    </div>
  );
};

const EmptyState = ({ icon, title, description }) => (
  <div className="text-center py-12 bg-white rounded-2xl border border-slate-100">
    <div className="text-slate-300 mb-4">{icon}</div>
    <h3 className="text-lg font-bold text-slate-800 mb-2">{title}</h3>
    <p className="text-sm text-slate-500">{description}</p>
  </div>
);

export default CustomerDashboard;
