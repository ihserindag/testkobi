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
        const [projectsRes, customersRes, financeRes, funnelRes, briefingRes, invoicesRes, riskRes] =
          await Promise.all([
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
        const revenueData = financeData?.monthlyStats && financeData.monthlyStats.length > 0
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
          totalIncome: financeData.totalIncome || 0,
          pendingAmount: financeData.pendingAmount || 0,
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
  const renderBriefing = () => {
    if (dismissedBriefing) return null;

    const hasUrgentItems = (briefingData?.summary?.pendingTasksCount || 0) > 0 || (briefingData?.summary?.overdueCount || 0) > 0;

    // Premium Mesh-like gradients
    const bgGradient = hasUrgentItems
      ? "bg-gradient-to-br from-red-600 via-orange-600 to-amber-500 shadow-2xl shadow-orange-500/20"
      : "bg-gradient-to-br from-indigo-700 via-purple-700 to-pink-600 shadow-2xl shadow-indigo-500/20";

    const textColor = "text-white";
    const subTextColor = hasUrgentItems ? "text-red-100" : "text-indigo-100";

    return (
      <div className={`${bgGradient} rounded - [2.5rem] p - 10 relative overflow - hidden mb - 10 border border - white / 10 animate -in fade -in slide -in -from - top - 6 duration - 1000 group`}>
        {/* Advanced Decorative Mesh Elements */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-white/10 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/4 animate-pulse duration-[10s]"></div>
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-black/10 rounded-full blur-[80px] translate-y-1/2 -translate-x-1/4"></div>
        <div className="absolute top-1/2 left-1/2 w-[300px] h-[300px] bg-indigo-400/10 rounded-full blur-[120px] -translate-x-1/2 -translate-y-1/2"></div>

        {/* Glass Reflection Overlay */}
        <div className="absolute inset-0 bg-gradient-to-tr from-white/5 to-transparent pointer-events-none"></div>

        <div className="relative z-10">
          <div className="flex justify-between items-start mb-10">
            <div className="flex items-center gap-5">
              <div className="p-4 bg-white/10 rounded-[1.5rem] backdrop-blur-xl border border-white/20 shadow-inner group-hover:scale-110 transition-transform duration-500">
                <LayoutDashboard className={`${textColor} h - 8 w - 8`} />
              </div>
              <div>
                <h3 className={`${textColor} font - black text - 2xl tracking - tight`}>Günlük Brifing</h3>
                <div className="flex items-center gap-2 mt-1">
                  <div className={`w - 2 h - 2 rounded - full animate - ping ${hasUrgentItems ? 'bg-red-300' : 'bg-emerald-300'} `}></div>
                  <p className={`${subTextColor} text - [10px] font - black uppercase tracking - [0.2em]`}>
                    {hasUrgentItems ? "KRİTİK AKSİYONLAR BEKLENİYOR" : "TÜM SİSTEMLER OPTİMİZE EDİLDİ"}
                  </p>
                </div>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={refreshBriefing}
                className="w-12 h-12 flex items-center justify-center bg-white/10 hover:bg-white/20 border border-white/10 text-white rounded-2xl transition-all backdrop-blur-md shadow-lg"
                title="Yenile"
              >
                <RefreshCw size={22} className={briefingLoading ? 'animate-spin' : ''} />
              </button>
              <button
                onClick={() => setDismissedBriefing(true)}
                className="w-12 h-12 flex items-center justify-center bg-white/10 hover:bg-white/20 border border-white/10 text-white rounded-2xl transition-all backdrop-blur-md shadow-lg"
                title="Kapat"
              >
                <X size={22} />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {briefingLoading ? (
              <div className="col-span-4 flex items-center gap-3 text-white/70 font-bold p-10 bg-white/5 rounded-3xl border border-white/5">
                <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                Zeka motoru verileri harmanlıyor...
              </div>
            ) : briefingData ? (
              <>
                {[
                  { label: "BEKLEYEN İŞLER", value: briefingData.summary?.pendingTasksCount || 0, unit: "Adet", color: "text-white" },
                  { label: "GECİKEN ÖDEME", value: briefingData.summary?.overdueCount || 0, unit: "Fatura", color: hasUrgentItems && briefingData.summary?.overdueCount > 0 ? "text-white" : "text-white" },
                  { label: "AYLIK GELİR", value: `${briefingData.summary?.monthlyRevenue?.toLocaleString('tr-TR')} ₺`, unit: "", color: "text-white" },
                  { label: "SATIŞ HUNİSİ", value: briefingData.summary?.proposalCount || 0, unit: "Teklif", color: "text-white" }
                ].map((item, idx) => (
                  <div key={idx} className="bg-white/5 backdrop-blur-md border border-white/15 rounded-[2rem] p-6 hover:bg-white/15 transition-all duration-300 group/card relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-24 h-24 bg-white/5 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2 group-hover/card:bg-white/10 transition-colors"></div>
                    <span className={`text - [10px] font - black ${subTextColor} uppercase tracking - [0.2em] block mb - 2 opacity - 80`}>
                      {item.label}
                    </span>
                    <div className="flex items-end gap-2">
                      <span className={`text - 3xl font - black ${item.color} leading - none tracking - tighter`}>
                        {item.value}
                      </span>
                      {item.unit && <span className={`text - [10px] font - bold ${subTextColor} mb - 1 opacity - 60`}>{item.unit}</span>}
                    </div>
                    {/* Subtle bottom line for accent */}
                    <div className={`absolute bottom - 0 left - 0 h - 1 bg - white / 20 transition - all duration - 500 group - hover / card: w - full w - 0`}></div>
                  </div>
                ))}
              </>
            ) : (
              <div className="text-white/60 text-sm">Brifing verisi oluşturulamadı.</div>
            )}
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
  const renderRiskReport = () => {
    if (riskLoading) return (
      <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-100 flex items-center justify-center h-48 mb-8">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-4 border-slate-100 border-t-indigo-600 rounded-full animate-spin"></div>
          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">RİSK ANALİZİ YAPILIYOR...</span>
        </div>
      </div>
    );
    if (!riskReport) return null;

    return (
      <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-slate-100 mb-8 overflow-hidden transition-all duration-500">
        <div
          className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 cursor-pointer group"
          onClick={() => setIsRiskExpanded(!isRiskExpanded)}
        >
          <div className="flex items-center gap-4">
            <div className="p-4 bg-indigo-50 rounded-2xl border border-indigo-100 relative group-hover:bg-indigo-100 transition-colors">
              <AlertCircle className="text-indigo-600 h-6 w-6 group-hover:scale-110 transition-transform" />
              <div className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full flex items-center justify-center border-2 border-white">
                <span className="text-[8px] text-white font-black">!</span>
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-slate-800 font-black text-xl tracking-tight">AI Haftalık Risk Raporu</h3>
                {isRiskExpanded ? <ChevronUp size={18} className="text-slate-300" /> : <ChevronDown size={18} className="text-slate-300" />}
              </div>
              <p className="text-slate-400 text-sm font-medium mt-0.5">Operasyonel ve finansal tehlike analizi</p>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div className="flex flex-col items-center justify-center p-3 bg-slate-50 rounded-2xl border border-slate-100 min-w-[100px] group-hover:border-indigo-200 transition-colors">
              <span className="text-[9px] uppercase font-black text-slate-400 tracking-widest mb-0.5">RİSK SKORU</span>
              <div className="flex items-baseline gap-1">
                <span className={`text - 2xl font - black ${riskReport.risk_score > 60 ? 'text-red-500' : riskReport.risk_score > 30 ? 'text-amber-500' : 'text-emerald-500'} `}>
                  {riskReport.risk_score}
                </span>
                <span className="text-[10px] font-bold text-slate-300">/100</span>
              </div>
            </div>
            <button className={`${isRiskExpanded ? 'bg-slate-100 text-slate-500' : 'bg-indigo-600 text-white'} px - 4 py - 2 rounded - xl text - xs font - black uppercase tracking - widest transition - all shadow - lg shadow - indigo - 100`}>
              {isRiskExpanded ? "DARALT" : "DETAYLARI GÖR"}
            </button>
          </div>
        </div>

        {isRiskExpanded && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-10 animate-in fade-in slide-in-from-top-4 duration-500">
            <div className="space-y-6">
              <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">STRATEJİK ÖZET</h4>
                <p className="text-slate-700 font-bold leading-relaxed">{riskReport.summary}</p>
              </div>
              <div>
                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">KRİTİK GECİKMELER & RİSKLER</h4>
                <div className="space-y-3">
                  {riskReport.critical_deadlines?.map((item, idx) => (
                    <div key={idx} className="flex items-start gap-3 p-4 bg-white border border-slate-100 rounded-xl shadow-sm hover:border-indigo-100 transition-colors">
                      <div className={`mt - 1 p - 1.5 rounded - lg ${item.severity === 'KRİTİK' ? 'bg-red-50 text-red-500' : 'bg-amber-50 text-amber-500'} `}>
                        <AlertCircle size={14} />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[9px] font-black uppercase text-slate-400">{item.type}</span>
                          <span className="w-1 h-1 rounded-full bg-slate-200"></span>
                          <span className="text-sm font-black text-slate-800">{item.name}</span>
                        </div>
                        <p className="text-xs text-slate-500 font-medium mt-1">{item.reason}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div className="bg-indigo-600 rounded-2xl p-6 text-white shadow-xl shadow-indigo-100 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2"></div>
                <h4 className="text-[10px] font-black text-indigo-200 uppercase tracking-widest mb-4 relative z-10">🔥 ACİL AKSİYON LİSTESİ</h4>
                <div className="space-y-5 relative z-10">
                  {riskReport.action_items?.map((item, idx) => (
                    <div key={idx} className="flex gap-4">
                      <div className="mt-1 w-6 h-6 flex-shrink-0 bg-white/20 rounded-lg flex items-center justify-center text-[10px] font-black backdrop-blur-sm">
                        {idx + 1}
                      </div>
                      <div>
                        <p className="text-[10px] font-black text-white/60 uppercase tracking-widest">{item.target}</p>
                        <p className="text-sm font-bold mt-1 text-white">{item.action}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-4 p-5 bg-white border border-slate-100 rounded-2x shadow-sm hover:border-emerald-200 transition-colors">
                <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
                  <CheckCircle2 size={24} />
                </div>
                <div>
                  <h4 className="text-[9px] font-black text-slate-400 uppercase tracking-widest">STRATEJİK TAVSİYE</h4>
                  <p className="text-sm text-slate-700 font-bold mt-1 leading-snug">{riskReport.strategy_tip}</p>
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
              <span className="text-sm text-slate-500 font-bold uppercase tracking-wider mt-1">Toplam Tahsilat</span>
            </div>
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col justify-center items-center text-center hover:shadow-md transition-shadow">
              <span className="p-3 mb-3 rounded-xl bg-blue-50 text-blue-600">
                <Briefcase size={24} />
              </span>
              <span className="text-3xl font-black text-slate-800">{stats.projectCount}</span>
              <span className="text-sm text-slate-500 font-bold uppercase tracking-wider mt-1">Toplam Proje</span>
            </div>
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col justify-center items-center text-center hover:shadow-md transition-shadow">
              <span className="p-3 mb-3 rounded-xl bg-violet-50 text-violet-600">
                <Users size={24} />
              </span>
              <span className="text-3xl font-black text-slate-800">{stats.customerCount}</span>
              <span className="text-sm text-slate-500 font-bold uppercase tracking-wider mt-1">Aktif Müşteri</span>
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
                <p className="text-slate-400 text-sm font-medium mt-1">Aylık bazda satış ve tahsilat trendleri</p>
              </div>
              <div className="flex bg-slate-100 rounded-xl p-1.5">
                <button
                  onClick={() => setChartType('bar')}
                  className={`p - 2 rounded - lg transition - all ${chartType === 'bar' ? 'bg-white shadow-sm text-slate-800' : 'text-slate-400 hover:text-slate-600'} `}
                >
                  <BarChart size={18} />
                </button>
                <button
                  onClick={() => setChartType('line')}
                  className={`p - 2 rounded - lg transition - all ${chartType === 'line' ? 'bg-white shadow-sm text-slate-800' : 'text-slate-400 hover:text-slate-600'} `}
                >
                  <LineChart size={18} />
                </button>
              </div>
            </div>

            <div className="w-full h-[350px] mt-4">
              {stats.revenueByMonth && stats.revenueByMonth.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  {chartType === 'bar' ? (
                    <BarChart data={stats.revenueByMonth} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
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
                      <Bar dataKey="sales" fill="#3b82f6" radius={[6, 6, 0, 0]} name="Satış" barSize={32} />
                      <Bar
                        dataKey="collected"
                        fill="#10b981"
                        radius={[6, 6, 0, 0]}
                        name="Tahsilat"
                        barSize={32}
                      />
                    </BarChart>
                  ) : (
                    <LineChart data={stats.revenueByMonth} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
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
                    <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">Analiz Edilecek Veri Bulunamadı</p>
                    <p className="text-slate-300 text-[10px] mt-1">İşlemler gerçekleştikçe grafik burada görünecek.</p>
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
                <p className="text-slate-400 text-sm font-medium mt-1">En son oluşturulan ve ödeme bekleyen faturalar</p>
              </div>
              <button
                onClick={() => window.location.href = '/finance'}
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
                            className={`px - 3 py - 1 rounded - full text - [10px] font - black uppercase tracking - wider ${inv.isPaid ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'} `}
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
                      <td colSpan="4" className="p-12 text-center text-slate-300 font-bold uppercase tracking-widest text-xs">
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
                    formatter={(value) => <span className="text-slate-500 font-bold text-xs uppercase tracking-wider">{value}</span>}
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
