import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { LayoutDashboard, Filter } from 'lucide-react';

// Components
import FeatureInfo from '../components/FeatureInfo';
import AiButton from '../components/AiButton';
import AiAssistantModal from '../components/AiAssistantModal';
import VisualFunnel from '../components/VisualFunnel';
import PageHeader from '../components/PageHeader';
import { Skeleton } from '../components/ui/skeleton';

// Dashboard Modular Widgets
import DashboardStats from '../components/dashboard/DashboardStats';
import RevenueChart from '../components/dashboard/RevenueChart';
import BriefingWidget from '../components/dashboard/BriefingWidget';
import RiskReportWidget from '../components/dashboard/RiskReportWidget';
import RecentInvoices from '../components/dashboard/RecentInvoices';
import SmartAlerts from '../components/dashboard/SmartAlerts';

/**
 * Kobi CRM Ana Paneli (Dashboard) - Refactored Version
 *
 * Bu bileşen uygulamanın "Zeka Merkezi"dir. Modüler bir yapıya kavuşturulmuş,
 * performansı ve UX standartları iyileştirilmiştir.
 */
const Dashboard = () => {
  const [stats, setStats] = useState({
    projectCount: 0,
    customerCount: 0,
    totalIncome: 0,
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
  const [dismissedBriefing, setDismissedBriefing] = useState(false);

  // AI Assistant States
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  const [aiAnalysisData, setAiAnalysisData] = useState(null);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [isRiskExpanded, setIsRiskExpanded] = useState(true);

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

        // UI Logic: Process Projects for Pie Chart
        const statusCounts = {};
        projectsData.forEach((p) => {
          statusCounts[p.status] = (statusCounts[p.status] || 0) + 1;
        });
        const pieData = Object.keys(statusCounts).map((key) => ({
          name:
            key === 'ACTIVE'
              ? 'Aktif'
              : key === 'COMPLETED'
                ? 'Tamamlandı'
                : key === 'CANCELLED'
                  ? 'İptal'
                  : 'Planlanan',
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

        // UI Logic: Process Revenue Data for Chart
        const revenueData =
          financeData?.monthlyStats?.length > 0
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
          recentInvoices: recentInvoices.slice(0, 5)
        });

        setFunnelData(
          funnelDataResult || {
            POTENTIAL: { items: [], totalValue: 0 },
            CONTACTED: { items: [], totalValue: 0 },
            PROPOSAL: { items: [], totalValue: 0 },
            CLOSED: { items: [], totalValue: 0 }
          }
        );

        if (briefingDataResult?.summary) setBriefingData(briefingDataResult);
        if (riskReportData) setRiskReport(riskReportData);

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

  const handleAiAnalysis = async () => {
    setIsAiModalOpen(true);
    setIsAiLoading(true);
    setAiAnalysisData(null);

    try {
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
      <div className="space-y-8 p-1">
        <Skeleton className="h-[120px] w-full rounded-[2rem]" />
        <Skeleton className="h-[100px] w-full rounded-[2rem]" />
        <div className="flex justify-between items-center mb-6">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-10 w-48 rounded-[1rem]" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className="h-32 rounded-[2rem]" />
              ))}
            </div>
            <Skeleton className="h-[400px] rounded-[2rem]" />
            <Skeleton className="h-[300px] rounded-[2rem]" />
          </div>
          <div className="space-y-8">
            <Skeleton className="h-[500px] rounded-[2rem]" />
            <Skeleton className="h-[300px] rounded-[2rem]" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      {/* 1. Widgets (Briefing & Risk) */}
      <BriefingWidget
        data={briefingData}
        loading={briefingLoading}
        dismissed={dismissedBriefing}
        onDismiss={() => setDismissedBriefing(true)}
        onRefresh={refreshBriefing}
      />

      <RiskReportWidget
        report={riskReport}
        loading={riskLoading}
        isExpanded={isRiskExpanded}
        onToggleExpand={() => setIsRiskExpanded(!isRiskExpanded)}
      />

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="flex items-center gap-3">
          <PageHeader
            title="Sisteme Genel Bakış"
            subtitle="İşletmenizin performansını ve önemli metrikleri takip edin."
          />
        </div>

        <div className="flex items-center gap-3">
          <AiButton
            onClick={handleAiAnalysis}
            label="AI Analizi Başlat"
            className="shadow-xl shadow-indigo-200/50 rounded-radius-component"
          />
        </div>
      </div>

      <SmartAlerts stats={stats} loading={loading} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column (Stats & Charts) */}
        <div className="lg:col-span-2 space-y-8">
          <DashboardStats stats={stats} loading={loading} />

          <RevenueChart
            data={stats.revenueByMonth}
            chartType={chartType}
            setChartType={setChartType}
          />

          <RecentInvoices invoices={stats.recentInvoices} loading={loading} />
        </div>

        {/* Right Column (Funnel & Pie Chart) */}
        <div className="space-y-8">
          <VisualFunnel data={funnelData} mode="compact" />

          {/* Project Status Pie Chart */}
          <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-slate-100 flex flex-col items-center hover:shadow-md transition-shadow">
            <h3 className="font-bold text-slate-600 mb-6 text-center uppercase tracking-[0.2em] text-xs">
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
                      <span className="text-slate-600 font-bold text-xs uppercase tracking-wider">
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
