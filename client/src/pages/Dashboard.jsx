import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend
} from 'recharts';
import {
  Plus,
  Briefcase,
  Users,
  LayoutDashboard,
  TrendingUp,
  AlertCircle,
  Clock,
  CheckCircle2,
  DollarSign,
  Calendar,
  ChevronRight,
  Filter,
  X,
  RefreshCw,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import FeatureInfo from '../components/FeatureInfo';
import AiButton from '../components/AiButton';
import AiAssistantModal from '../components/AiAssistantModal';
import VisualFunnel from '../components/VisualFunnel';
import PageHeader from '../components/PageHeader';

/**
 * Kobi CRM Ana Paneli (Dashboard)
 *
 * Bu bileşen uygulamanın "Zeka Merkezi"dir. Finansal özetler, proje durumları,
 * satış hunisi ve AI destekli günlük brifing/risk analizlerini tek bir ekranda sunar.
 *
 * Mimari Yaklaşım:
 * - Data Aggregation: Birden fazla API'den gelen veriyi Promise.all ile paralel çeker.
 * - Dynamic UX: Sistem sağlığına göre (hasUrgentItems) renk değiştiren akıllı UI katmanı.
 * - AI Entegrasyonu: Kullanıcı talebiyle veya otomatik (weekly) analizler üretir.
 */
const Dashboard = () => {
  const [stats, setStats] = useState({
    projectCount: 0,
    customerCount: 0,
    totalIncome: 0, // Collected
    pendingAmount: 0,
    projectsByStatus: [],
    revenueByMonth: [],
    recentInvoices: []
  });
  const [riskReport, setRiskReport] = useState(null);
  const [riskLoading, setRiskLoading] = useState(true);
  const [funnelData, setFunnelData] = useState({
    POTENTIAL: { items: [], totalValue: 0 },
    CONTACTED: { items: [], totalValue: 0 },
    PROPOSAL: { items: [], totalValue: 0 },
    CLOSED: { items: [], totalValue: 0 }
  });
  const [loading, setLoading] = useState(true);
  const [chartType, setChartType] = useState('bar');
  const [briefingData, setBriefingData] = useState(null);
  const [briefingLoading, setBriefingLoading] = useState(true);
  const [showBriefingDetail, setShowBriefingDetail] = useState(false);
  const [dismissedBriefing, setDismissedBriefing] = useState(false);

  // AI Assistant States
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  const [aiAnalysisData, setAiAnalysisData] = useState(null);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [isRiskExpanded, setIsRiskExpanded] = useState(true);

  /**
   * Sayfa ilk yüklendiğinde tüm kritik verileri paralel olarak çeker.
   * Promise.all kullanımı, ardışık (waterfall) isteklerin yaratacağı
   * loading süresi kaybını önleyerek performansı optimize eder.
   */
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [
          projectsRes,
          customersRes,
          financeRes,
          funnelRes,
          briefingRes,
          invoicesRes,
          riskRes
        ] = await Promise.all([
          api.get('/api/projects'),
          api.get('/api/customers'),
          api.get('/api/finance/stats'),
          api.get('/api/funnel').catch(() => ({ data: { data: null } })),
          api.get('/api/dashboard/briefing').catch(() => ({ data: { data: null } })),
          api.get('/api/finance/invoices').catch(() => ({ data: { data: [] } })),
          api.get('/api/dashboard/risk-report').catch(() => ({ data: { data: null } }))
        ]);

        const projectsDataRaw = projectsRes.data.data || projectsRes.data;
        const customersDataRaw = customersRes.data.data || customersRes.data;
        const financeData = financeRes.data.data || financeRes.data;
        const funnelDataResult = funnelRes.data.data || funnelRes.data;
        const briefingDataResult = briefingRes.data.data || briefingRes.data;
        const recentInvoices = invoicesRes.data.data || invoicesRes.data || [];
        const riskReportData = riskRes.data.data || riskRes.data;

        const projectsData = Array.isArray(projectsDataRaw)
          ? projectsDataRaw
          : projectsDataRaw?.projects || [];
        const customersData = Array.isArray(customersDataRaw)
          ? customersDataRaw
          : customersDataRaw?.customers || [];

        // Process Projects for Pie Chart
        const statusCounts = {};
        projectsData.forEach((p) => {
          statusCounts[p.status] = (statusCounts[p.status] || 0) + 1;
        });
        const pieData = Object.keys(statusCounts).map((key) => ({
          name: key,
          value: statusCounts[key],
          color:
            key === 'ACTIVE'
              ? '#3b82f6'
              : key === 'COMPLETED'
                ? '#10b981'
                : key === 'CANCELLED'
                  ? '#ef4444'
                  : '#94a3b8'
        }));

        // Process Revenue Data for Chart
        const revenueData =
          financeData?.monthlyStats && financeData.monthlyStats.length > 0
            ? financeData.monthlyStats.map((m) => ({
                name: m.name,
                sales: m.sales || 0,
                collected: m.collected || 0
              }))
            : [
                { name: 'Oca', sales: 0, collected: 0 },
                { name: 'Şub', sales: 0, collected: 0 },
                { name: 'Mar', sales: 0, collected: 0 },
                { name: 'Nis', sales: 0, collected: 0 },
                { name: 'May', sales: 0, collected: 0 },
                { name: 'Haz', sales: 0, collected: 0 }
              ];

        setStats({
          projectCount: projectsData.length,
          customerCount: customersData.length,
          totalIncome: financeData.totalRevenue || 0,
          pendingAmount: financeData.pendingCollection || 0,
          projectsByStatus: pieData,
          revenueByMonth: revenueData,
          recentInvoices: recentInvoices.slice(0, 5) // Last 5 invoices
        });
        setFunnelData(
          funnelDataResult || {
            POTENTIAL: { items: [], totalValue: 0 },
            CONTACTED: { items: [], totalValue: 0 },
            PROPOSAL: { items: [], totalValue: 0 },
            CLOSED: { items: [], totalValue: 0 }
          }
        );
        if (briefingDataResult && briefingDataResult.summary) {
          setBriefingData(briefingDataResult);
        }
        if (riskReportData) {
          setRiskReport(riskReportData);
        }

        setLoading(false);
        setBriefingLoading(false);
        setRiskLoading(false);
      } catch (error) {
        console.error('Dashboard data load failed', error);
        setLoading(false);
        setBriefingLoading(false);
        setRiskLoading(false);
      }
    };

    fetchData();
  }, []);

  /**
   * Satış Hunisi (Funnel) verilerini AI motoruna göndererek
   * tıkanıklıkları (bottlenecks) ve fırsatları analiz eder.
   */
  const handleAiAnalysis = async () => {
    setIsAiModalOpen(true);
    setIsAiLoading(true);
    setAiAnalysisData(null);

    try {
      // Collect context for AI
      const contextData = {
        funnel: funnelData,
        stats: {
          projectCount: stats.projectCount,
          customerCount: stats.customerCount,
          pendingRevenue: stats.pendingAmount
        },
        date: new Date().toLocaleDateString('tr-TR')
      };

      const res = await api.post('/api/ai/analyze-funnel', contextData);
      if (res.data.success) {
        setAiAnalysisData(res.data.data);
      }
    } catch (error) {
      console.error('AI Analysis Failed:', error);
    } finally {
      setIsAiLoading(false);
    }
  };

  const refreshBriefing = async () => {
    setBriefingLoading(true);
    try {
      const res = await api.get('/api/dashboard/briefing');
      setBriefingData(res.data.data);
    } catch (error) {
      console.error(error);
    } finally {
      setBriefingLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="bg-white p-4 rounded-full shadow-xl mb-4 inline-block">
            <LayoutDashboard className="h-8 w-8 text-blue-600 animate-pulse" />
          </div>
          <h2 className="text-lg font-bold text-slate-800">Panel Yükleniyor...</h2>
        </div>
      </div>
    );
  }

  // Briefing Section
  /**
   * Günlük Brifing Alanı
   *
   * @description Kullanıcının güne başlarken dikkat etmesi gereken
   * kritik değerleri (borçlar, görevler) bir bakışta sunar.
   *
   * @styles Premium Mesh-Gradient ve Glassmorphism teknikleri kullanılmıştır.
   * Arka plan rengi 'hasUrgentItems' durumuna bağlı olarak reaktif değişir.
   */
  /* Compact Daily Briefing Widget */
  const renderBriefing = () => {
    if (dismissedBriefing) return null;

    const hasUrgentItems =
      (briefingData?.summary?.pendingTasksCount || 0) > 0 ||
      (briefingData?.summary?.overdueCount || 0) > 0;

    const bgGradient = hasUrgentItems
      ? 'bg-gradient-to-r from-red-600 to-orange-500 shadow-lg shadow-orange-500/20'
      : 'bg-gradient-to-r from-indigo-600 to-purple-600 shadow-lg shadow-indigo-500/20';

    return (
      <div
        className={`${bgGradient} rounded-2xl p-5 relative overflow-hidden mb-6 animate-in fade-in slide-in-from-top-4 duration-500`}
      >
        <div className="absolute inset-0 bg-white/5 pointer-events-none"></div>

        <div className="relative z-10 flex flex-col xl:flex-row items-center justify-between gap-6">
          {/* Header */}
          <div className="flex items-center gap-4 min-w-[220px]">
            <div className="p-2.5 bg-white/10 rounded-xl backdrop-blur-sm border border-white/10 shadow-inner">
              <LayoutDashboard className="text-white h-5 w-5" />
            </div>
            <div>
              <h3 className="text-white font-bold text-base leading-tight">Günlük Brifing</h3>
              <div className="flex items-center gap-1.5 mt-1">
                <div
                  className={`w-1.5 h-1.5 rounded-full ${hasUrgentItems ? 'bg-red-200 animate-pulse' : 'bg-emerald-300'} `}
                ></div>
                <p className="text-white/70 text-[10px] font-bold uppercase tracking-wider">
                  {hasUrgentItems ? 'Kritik Aksiyonlar' : 'Sistem Optimal'}
                </p>
              </div>
            </div>
          </div>

          {/* Metrics Bar */}
          <div className="flex-1 w-full grid grid-cols-2 md:grid-cols-4 gap-3">
            {briefingLoading ? (
              <div className="col-span-4 text-center text-white/70 text-xs font-medium py-3 flex items-center justify-center gap-2">
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                Veriler güncelleniyor...
              </div>
            ) : briefingData ? (
              [
                { label: 'Bekleyen İş', value: briefingData.summary?.pendingTasksCount || 0 },
                {
                  label: 'Geciken Ödeme',
                  value: briefingData.summary?.overdueCount || 0,
                  isAlert: (briefingData.summary?.overdueCount || 0) > 0
                },
                {
                  label: 'Aylık Gelir',
                  value: `${(briefingData.summary?.monthlyRevenue || 0).toLocaleString('tr-TR')} ₺`
                },
                { label: 'Teklif Hacmi', value: briefingData.summary?.proposalCount || 0 }
              ].map((item, idx) => (
                <div
                  key={idx}
                  className={`relative overflow-hidden rounded-xl p-3 flex flex-col items-center justify-center border transition-all duration-300 group ${item.isAlert ? 'bg-red-500/20 border-red-500/30' : 'bg-white/10 border-white/5 hover:bg-white/15'}`}
                >
                  <span
                    className={`text-[9px] font-bold uppercase tracking-wider mb-0.5 ${item.isAlert ? 'text-red-100' : 'text-white/60'}`}
                  >
                    {item.label}
                  </span>
                  <span className="text-lg font-black text-white leading-none">{item.value}</span>
                </div>
              ))
            ) : (
              <div className="col-span-4 text-center text-white/50 text-xs">
                Veri görüntülenemiyor
              </div>
            )}
          </div>

          {/* Controls */}
          <div className="flex gap-2 pl-0 xl:pl-4 xl:border-l border-white/10">
            <button
              onClick={refreshBriefing}
              className="p-2.5 text-white/70 hover:text-white hover:bg-white/10 rounded-xl transition-colors bg-white/5"
              title="Verileri Yenile"
            >
              <RefreshCw size={18} className={briefingLoading ? 'animate-spin' : ''} />
            </button>
            <button
              onClick={() => setDismissedBriefing(true)}
              className="p-2.5 text-white/70 hover:text-white hover:bg-white/10 rounded-xl transition-colors bg-white/5"
              title="Paneli Gizle"
            >
              <X size={18} />
            </button>
          </div>
        </div>
      </div>
    );
  };

  /**
   * AI Haftalık Risk Raporu Paneli
   *
   * @description Veritabanındaki vadesi yaklaşan ödemeleri ve kritik teslimat
   * tarihlerini AI servisine (DeepSeek/Gemini) göndererek bir "Tehlike Analizi" yapar.
   * Kullanıcının odağını en önemli işine (ACİL AKSİYON) yönlendirmeyi amaçlar.
   */
  /* Compact AI Risk Report Widget */
  const renderRiskReport = () => {
    if (riskLoading)
      return (
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-center h-20 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-5 h-5 border-2 border-slate-100 border-t-indigo-600 rounded-full animate-spin"></div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
              Risk Analizi...
            </span>
          </div>
        </div>
      );
    if (!riskReport) return null;

    return (
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 mb-6 overflow-hidden transition-all duration-500">
        <div
          className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 cursor-pointer group"
          onClick={() => setIsRiskExpanded(!isRiskExpanded)}
        >
          <div className="flex items-center gap-3">
            <div
              className={`p-2.5 rounded-xl border relative transition-colors ${riskReport.risk_score > 60 ? 'bg-red-50 border-red-100' : 'bg-indigo-50 border-indigo-100'}`}
            >
              <AlertCircle
                className={`${riskReport.risk_score > 60 ? 'text-red-500' : 'text-indigo-600'} h-5 w-5`}
              />
              {riskReport.risk_score > 60 && (
                <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full flex items-center justify-center border-2 border-white">
                  <span className="text-[6px] text-white font-black">!</span>
                </div>
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-slate-800 font-bold text-lg tracking-tight">
                  Haftalık Risk Raporu
                </h3>
                <span
                  className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider ${riskReport.risk_score > 60 ? 'bg-red-100 text-red-600' : 'bg-slate-100 text-slate-500'}`}
                >
                  Skor: {riskReport.risk_score}/100
                </span>
              </div>
              <p className="text-slate-400 text-xs font-medium mt-0.5">
                Operasyonel ve finansal tehlike analizi
              </p>
            </div>
          </div>

          <button
            className={`w-full md:w-auto ${isRiskExpanded ? 'bg-slate-100 text-slate-500' : 'bg-indigo-50 text-indigo-600 hover:bg-indigo-100'} px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2`}
          >
            {isRiskExpanded ? (
              <>
                Daralt <ChevronUp size={14} />
              </>
            ) : (
              <>
                Detaylar <ChevronDown size={14} />
              </>
            )}
          </button>
        </div>

        {isRiskExpanded && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6 animate-in fade-in slide-in-from-top-2 duration-300">
            {/* Left Column: Summary & Risks */}
            <div className="space-y-4">
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                <h4 className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2">
                  Stratejik Özet
                </h4>
                <p className="text-slate-700 text-sm font-medium leading-relaxed">
                  {riskReport.summary}
                </p>
              </div>

              {riskReport.critical_deadlines?.length > 0 && (
                <div>
                  <h4 className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-3">
                    Kritik Riskler
                  </h4>
                  <div className="space-y-2">
                    {riskReport.critical_deadlines.map((item, idx) => (
                      <div
                        key={idx}
                        className="flex items-start gap-3 p-3 bg-white border border-slate-100 rounded-lg hover:border-red-100 transition-colors"
                      >
                        <div
                          className={`mt-0.5 w-1.5 h-1.5 rounded-full flex-shrink-0 ${item.severity === 'KRİTİK' ? 'bg-red-500' : 'bg-amber-500'}`}
                        ></div>
                        <div>
                          <span className="text-xs font-bold text-slate-800 block">
                            {item.name}
                          </span>
                          <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">
                            {item.type}
                          </span>
                          <p className="text-xs text-slate-500 mt-1 leading-snug">{item.reason}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right Column: Actions */}
            <div className="space-y-4">
              <div className="bg-indigo-600 rounded-xl p-5 text-white shadow-lg shadow-indigo-200 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2"></div>
                <h4 className="text-[9px] font-black text-indigo-200 uppercase tracking-widest mb-3 relative z-10">
                  Acil Aksiyon Planı
                </h4>
                <div className="space-y-3 relative z-10">
                  {riskReport.action_items?.map((item, idx) => (
                    <div key={idx} className="flex gap-3 items-start">
                      <span className="w-5 h-5 flex-shrink-0 bg-white/20 rounded flex items-center justify-center text-[10px] font-bold">
                        {idx + 1}
                      </span>
                      <div>
                        <p className="text-[9px] font-bold text-white/50 uppercase tracking-wider mb-0.5">
                          {item.target}
                        </p>
                        <p className="text-sm font-bold text-white leading-tight">{item.action}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-3 p-4 bg-emerald-50/50 border border-emerald-100 rounded-xl">
                <div className="p-2 bg-white text-emerald-600 rounded-lg shadow-sm">
                  <CheckCircle2 size={18} />
                </div>
                <div>
                  <h4 className="text-[9px] font-black text-emerald-600/70 uppercase tracking-widest">
                    Tavsiye
                  </h4>
                  <p className="text-xs text-emerald-900 font-bold mt-0.5 leading-snug">
                    {riskReport.strategy_tip}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      {/* Daily Briefing */}
      {renderBriefing()}

      {/* AI Risk Report */}
      {renderRiskReport()}

      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="flex items-center gap-3">
          <PageHeader
            title="Sisteme Genel Bakış"
            subtitle="İşletmenizin performansını ve önemli metrikleri takip edin."
          />
          <FeatureInfo
            title="Dashboard Rehberi"
            description="Panelinizdeki verilerin ne anlama geldiğini öğrenin."
            steps={[
              'Üst kısımdaki kartlar temel metrikleri gösterir.',
              'Gelir grafiği aylık tahsilat performansını yansıtır.',
              'Proje Durumları pastası iş yükünüzü analiz eder.',
              'Günlük brifing ile güne hazır başlayın.'
            ]}
          />
        </div>

        <div className="flex items-center gap-3">
          {/* AI BUTTON */}
          <AiButton
            onClick={handleAiAnalysis}
            label="AI Analizi Başlat"
            className="shadow-xl shadow-indigo-200/50"
          />

          <button className="bg-white text-slate-600 px-4 py-2.5 rounded-xl font-bold flex items-center gap-2 border border-slate-200 hover:bg-slate-50 transition-all">
            <Filter size={18} />
            <span className="hidden sm:inline">Filtrele</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column (Stats & Charts) */}
        <div className="lg:col-span-2 space-y-8">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col justify-center items-center text-center hover:shadow-md transition-shadow">
              <span className="p-3 mb-3 rounded-xl bg-emerald-50 text-emerald-600">
                <DollarSign size={24} />
              </span>
              <span className="text-3xl font-black text-slate-800">
                {stats.totalIncome.toLocaleString('tr-TR')} ₺
              </span>
              <span className="text-sm text-slate-500 font-bold uppercase tracking-wider mt-1">
                Toplam Tahsilat
              </span>
            </div>
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col justify-center items-center text-center hover:shadow-md transition-shadow">
              <span className="p-3 mb-3 rounded-xl bg-blue-50 text-blue-600">
                <Briefcase size={24} />
              </span>
              <span className="text-3xl font-black text-slate-800">{stats.projectCount}</span>
              <span className="text-sm text-slate-500 font-bold uppercase tracking-wider mt-1">
                Toplam Proje
              </span>
            </div>
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col justify-center items-center text-center hover:shadow-md transition-shadow">
              <span className="p-3 mb-3 rounded-xl bg-violet-50 text-violet-600">
                <Users size={24} />
              </span>
              <span className="text-3xl font-black text-slate-800">{stats.customerCount}</span>
              <span className="text-sm text-slate-500 font-bold uppercase tracking-wider mt-1">
                Aktif Müşteri
              </span>
            </div>
          </div>

          {/* Revenue Chart - Moved to Left (Wide Column) */}
          <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-slate-100 min-h-[450px] flex flex-col">
            <div className="flex justify-between items-center mb-8">
              <div>
                <h3 className="font-black text-slate-800 flex items-center gap-2 text-xl">
                  <TrendingUp size={24} className="text-emerald-500" />
                  Gelir Analizi & Performans
                </h3>
                <p className="text-slate-400 text-sm font-medium mt-1">
                  Aylık bazda satış ve tahsilat trendleri
                </p>
              </div>
              <div className="flex bg-slate-100 rounded-xl p-1.5">
                <button
                  onClick={() => setChartType('bar')}
                  className={`p-2 rounded-lg transition-all ${chartType === 'bar' ? 'bg-white shadow-sm text-slate-800' : 'text-slate-400 hover:text-slate-600'}`}
                >
                  <BarChart size={18} />
                </button>
                <button
                  onClick={() => setChartType('line')}
                  className={`p-2 rounded-lg transition-all ${chartType === 'line' ? 'bg-white shadow-sm text-slate-800' : 'text-slate-400 hover:text-slate-600'}`}
                >
                  <LineChart size={18} />
                </button>
              </div>
            </div>

            <div className="w-full h-[350px] mt-4">
              {stats.revenueByMonth && stats.revenueByMonth.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  {chartType === 'bar' ? (
                    <BarChart
                      data={stats.revenueByMonth}
                      margin={{ top: 20, right: 30, left: 20, bottom: 20 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis
                        dataKey="name"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fontSize: 12, fill: '#94a3b8', fontWeight: 600 }}
                        dy={10}
                      />
                      <YAxis
                        axisLine={false}
                        tickLine={false}
                        tick={{ fontSize: 12, fill: '#94a3b8', fontWeight: 600 }}
                      />
                      <Tooltip
                        cursor={{ fill: '#f8fafc' }}
                        contentStyle={{
                          borderRadius: '16px',
                          border: 'none',
                          boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                          padding: '12px'
                        }}
                      />
                      <Bar
                        dataKey="sales"
                        fill="#3b82f6"
                        radius={[6, 6, 0, 0]}
                        name="Satış"
                        barSize={32}
                      />
                      <Bar
                        dataKey="collected"
                        fill="#10b981"
                        radius={[6, 6, 0, 0]}
                        name="Tahsilat"
                        barSize={32}
                      />
                    </BarChart>
                  ) : (
                    <LineChart
                      data={stats.revenueByMonth}
                      margin={{ top: 20, right: 30, left: 20, bottom: 20 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis
                        dataKey="name"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fontSize: 12, fill: '#94a3b8', fontWeight: 600 }}
                        dy={10}
                      />
                      <YAxis
                        axisLine={false}
                        tickLine={false}
                        tick={{ fontSize: 12, fill: '#94a3b8', fontWeight: 600 }}
                      />
                      <Tooltip
                        contentStyle={{
                          borderRadius: '16px',
                          border: 'none',
                          boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                          padding: '12px'
                        }}
                      />
                      <Line
                        type="monotone"
                        dataKey="sales"
                        stroke="#3b82f6"
                        strokeWidth={4}
                        dot={{ r: 6, fill: '#3b82f6', strokeWidth: 2, stroke: '#fff' }}
                        activeDot={{ r: 8, strokeWidth: 0 }}
                        name="Satış"
                      />
                      <Line
                        type="monotone"
                        dataKey="collected"
                        stroke="#10b981"
                        strokeWidth={4}
                        dot={{ r: 6, fill: '#10b981', strokeWidth: 2, stroke: '#fff' }}
                        activeDot={{ r: 8, strokeWidth: 0 }}
                        name="Tahsilat"
                      />
                    </LineChart>
                  )}
                </ResponsiveContainer>
              ) : (
                <div className="h-full w-full flex items-center justify-center border-2 border-dashed border-slate-100 rounded-2xl bg-slate-50/50">
                  <div className="text-center">
                    <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">
                      Analiz Edilecek Veri Bulunamadı
                    </p>
                    <p className="text-slate-300 text-[10px] mt-1">
                      İşlemler gerçekleştikçe grafik burada görünecek.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* RECENT INVOICES TABLE - Also in Left Column */}
          <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-slate-100">
            <div className="flex justify-between items-center mb-8">
              <div>
                <h3 className="font-black text-slate-800 flex items-center gap-2 text-xl">
                  <Clock size={24} className="text-violet-500" />
                  Son İşlemler
                </h3>
                <p className="text-slate-400 text-sm font-medium mt-1">
                  En son oluşturulan ve ödeme bekleyen faturalar
                </p>
              </div>
              <button
                onClick={() => (window.location.href = '/finance')}
                className="px-4 py-2 bg-slate-50 text-slate-600 rounded-xl font-bold text-xs hover:bg-slate-100 transition-colors uppercase tracking-wider"
              >
                Tümünü Gör
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50/50 text-slate-400 font-black uppercase tracking-widest text-[10px]">
                  <tr>
                    <th className="p-4 rounded-l-2xl">Müşteri</th>
                    <th className="p-4">Tutar</th>
                    <th className="p-4">Durum</th>
                    <th className="p-4 rounded-r-2xl text-right">Vade Tarihi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {stats.recentInvoices && stats.recentInvoices.length > 0 ? (
                    stats.recentInvoices.map((inv) => (
                      <tr key={inv.id} className="hover:bg-slate-50/80 transition-colors group">
                        <td className="p-4 font-bold text-slate-700">
                          {inv.customer?.companyName || 'Bilinmiyor'}
                        </td>
                        <td className="p-4 font-black text-slate-900 text-lg">
                          {inv.amount?.toLocaleString('tr-TR')} ₺
                        </td>
                        <td className="p-4">
                          <span
                            className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${inv.isPaid ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}
                          >
                            {inv.isPaid ? 'Ödendi' : 'Bekliyor'}
                          </span>
                        </td>
                        <td className="p-4 text-slate-400 text-right font-bold">
                          {new Date(inv.dueDate).toLocaleDateString('tr-TR')}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan="4"
                        className="p-12 text-center text-slate-300 font-bold uppercase tracking-widest text-xs"
                      >
                        İşlem bulunamadı.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Column (Funnel & Finance) */}
        <div className="space-y-8">
          {/* Visual Funnel */}
          <VisualFunnel data={funnelData} mode="compact" />

          {/* Pie Chart - Moved to Sidebar */}
          <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-slate-100 flex flex-col items-center">
            <h3 className="font-black text-slate-400 mb-6 text-center uppercase tracking-[0.2em] text-[10px]">
              PROJE DURUM DAĞILIMI
            </h3>
            <div className="h-64 w-full flex items-center justify-center -ml-4">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats.projectsByStatus}
                    innerRadius={55}
                    outerRadius={75}
                    paddingAngle={8}
                    dataKey="value"
                    stroke="none"
                  >
                    {stats.projectsByStatus.map((entry, index) => (
                      <Cell key={`cell - ${index} `} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      borderRadius: '16px',
                      border: 'none',
                      boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                      fontSize: '12px',
                      fontWeight: 'bold'
                    }}
                  />
                  <Legend
                    verticalAlign="bottom"
                    height={36}
                    iconType="circle"
                    formatter={(value) => (
                      <span className="text-slate-500 font-bold text-xs uppercase tracking-wider">
                        {value}
                      </span>
                    )}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      <AiAssistantModal
        isOpen={isAiModalOpen}
        onClose={() => setIsAiModalOpen(false)}
        analysis={aiAnalysisData}
        isLoading={isAiLoading}
      />
    </div>
  );
};

export default Dashboard;
