import React, { useEffect, useState } from 'react';
import { X, Sun, AlertCircle, CheckCircle2, TrendingUp, Calendar, ArrowRight } from 'lucide-react';
import api from '../api/axios';

const DailyBriefingModal = ({ onClose, userName }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);

  const fetchBriefing = React.useCallback(async (attempt = 1) => {
    setLoading(true);
    setError(null);

    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(() => reject(new Error('Timeout')), 10000);
    });

    const apiPromise = api.get('/api/dashboard/briefing');

    try {
      const res = await Promise.race([apiPromise, timeoutPromise]);
      setData(res.data.data || res.data); // Support both wrapped and unwrapped data
      setRetryCount(0);
    } catch (error) {
      console.error('Brifing yüklenemedi DETAY:', error); // Log full error object
      if (error.response) {
        console.error('Sunucu Yanıtı:', error.response.status, error.response.data);
      }

      if (attempt < 3 && error.code !== 'ECONNABORTED') {
        setRetryCount(attempt);
        setTimeout(() => fetchBriefing(attempt + 1), 2000);
      } else {
        if (error.message === 'Timeout') {
          setError('Sunucu yanıt vermedi. Lütfen internet bağlantınızı kontrol edin.');
        } else if (error.response?.status === 401) {
          setError('Oturum süresi doldu. Lütfen tekrar giriş yapın.');
        } else {
          setError('Veriler alınırken bir sorun oluştu. Tekrar deneyin.');
        }
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBriefing();
  }, [fetchBriefing]);

  if (!data && !loading && !error) return null;

  if (data && !data.summary) {
    console.error('Invalid briefing data structure:', data);
    return null;
  } // Should not happen ideally

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(amount);
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[9999] flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-300">
      <div className="bg-white rounded-3xl w-full max-w-4xl max-h-[90vh] shadow-2xl overflow-hidden border border-slate-100 animate-in zoom-in-95 duration-300 flex flex-col">
        {/* Header Section */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-8 text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <Sun size={120} />
          </div>

          <div className="relative z-10">
            <div className="flex justify-between items-start mb-4">
              <div className="bg-white/20 backdrop-blur-md p-2 rounded-xl inline-flex">
                <Sun className="text-yellow-300" size={24} />
              </div>
              <button
                onClick={onClose}
                className="text-white/70 hover:text-white hover:bg-white/20 p-2 rounded-full transition-all"
              >
                <X size={24} />
              </button>
            </div>

            <h2 className="text-3xl font-bold mb-2">
              Günaydın, {(data?.user || userName || 'Kullanıcı').split(' ')[0]}!
            </h2>
            <p className="text-blue-100 text-lg">İşte bugünün özeti ve dikkat etmen gerekenler.</p>
          </div>
        </div>

        {loading ? (
          <div className="p-8 space-y-8">
            <div className="flex gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex-1 bg-slate-50 rounded-2xl p-5 animate-pulse">
                  <div className="h-6 w-6 bg-slate-200 rounded mb-3"></div>
                  <div className="h-8 w-24 bg-slate-200 rounded mb-2"></div>
                  <div className="h-4 w-16 bg-slate-200 rounded"></div>
                </div>
              ))}
            </div>
            <div className="space-y-4">
              <div className="h-4 w-32 bg-slate-100 rounded"></div>
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="flex items-center justify-between p-4 bg-slate-50 rounded-xl"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-2 h-2 bg-slate-200 rounded-full"></div>
                    <div>
                      <div className="h-4 w-40 bg-slate-200 rounded mb-2"></div>
                      <div className="h-3 w-24 bg-slate-200 rounded"></div>
                    </div>
                  </div>
                  <div className="h-4 w-20 bg-slate-200 rounded"></div>
                </div>
              ))}
            </div>
          </div>
        ) : error ? (
          <div className="p-12 text-center text-red-500">
            <AlertCircle size={48} className="mx-auto mb-4 opacity-50" />
            <p className="font-medium mb-4">{error}</p>
            {retryCount > 0 && retryCount < 3 && (
              <p className="text-sm text-slate-500 mb-4">
                Otomatik olarak yeniden deneniyor... ({retryCount}/3)
              </p>
            )}
            <button
              onClick={() => fetchBriefing(1)}
              disabled={retryCount > 0 && retryCount < 3}
              className="px-4 py-2 bg-red-100 hover:bg-red-200 text-red-700 rounded-lg text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {retryCount > 0 && retryCount < 3 ? 'Yükleniyor...' : 'Tekrar Dene'}
            </button>
          </div>
        ) : (
          <div className="p-6 sm:p-8 space-y-8 overflow-y-auto flex-1">
            {/* 1. Critical Actions (Overdue) */}
            <div className="flex gap-6">
              <div className="flex-1 bg-red-50 border border-red-100 rounded-2xl p-5 hover:shadow-lg transition-shadow">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 bg-red-100 text-red-600 rounded-lg">
                    <AlertCircle size={20} />
                  </div>
                  <span className="font-bold text-red-900">Geciken Ödemeler</span>
                </div>
                <div className="mb-2">
                  <span className="text-3xl font-black text-slate-800">
                    {data?.summary.overdueCount || 0}
                  </span>
                  <span className="text-sm text-slate-500 ml-2">adet fatura</span>
                </div>
                <p className="text-sm font-medium text-red-600">
                  Toplam: {formatCurrency(data?.summary.overdueTotal || 0)}
                </p>
              </div>

              <div className="flex-1 bg-amber-50 border border-amber-100 rounded-2xl p-5 hover:shadow-lg transition-shadow">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 bg-amber-100 text-amber-600 rounded-lg">
                    <Calendar size={20} />
                  </div>
                  <span className="font-bold text-amber-900">Bekleyen İşler</span>
                </div>
                <div className="mb-2">
                  <span className="text-3xl font-black text-slate-800">
                    {data?.summary.pendingTasksCount || 0}
                  </span>
                  <span className="text-sm text-slate-500 ml-2">görev</span>
                </div>
                <p className="text-sm text-amber-700">Bugün ilgilenmen gerekiyor.</p>
              </div>

              {!data?.isCustomer && (
                <div className="flex-1 bg-emerald-50 border border-emerald-100 rounded-2xl p-5 hover:shadow-lg transition-shadow">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="p-2 bg-emerald-100 text-emerald-600 rounded-lg">
                      <TrendingUp size={20} />
                    </div>
                    <span className="font-bold text-emerald-900">Bu Ay Satış</span>
                  </div>
                  <div className="mb-2">
                    <p className="text-2xl font-black text-slate-800">
                      {formatCurrency(data?.summary.monthlyRevenue || 0)}
                    </p>
                  </div>
                  <p className="text-sm text-emerald-700">Harika gidiyorsun! 🚀</p>
                </div>
              )}
            </div>

            {/* 2. Detailed Action Items */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider">
                Aksiyon Alman Gerekenler
              </h3>

              {data?.details.overdueInvoices.length > 0 && (
                <div className="space-y-2">
                  {data.details.overdueInvoices.map((inv) => (
                    <div
                      key={inv.id}
                      className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-2 h-2 rounded-full bg-red-500"></div>
                        <div>
                          <p className="font-bold text-slate-800">{inv.customer.companyName}</p>
                          <p className="text-xs text-slate-500">
                            Vade: {new Date(inv.dueDate).toLocaleDateString('tr-TR')}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-slate-800">{formatCurrency(inv.amount)}</p>
                        <button className="text-xs text-blue-600 hover:text-blue-800 font-medium">
                          Hatırlat
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {data?.details.pendingTasks.length > 0 ? (
                <div className="space-y-2">
                  {data.details.pendingTasks.map((task) => (
                    <div
                      key={task.id}
                      className="flex items-center gap-4 p-4 bg-white border border-slate-100 rounded-xl hover:border-slate-300 transition-colors cursor-pointer group"
                    >
                      <div className="p-1 rounded border border-slate-300 group-hover:border-blue-500 text-white group-hover:text-blue-500 transition-colors">
                        <CheckCircle2 size={16} />
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-slate-700 group-hover:text-slate-900 transition-colors">
                          {task.title}
                        </p>
                        <p className="text-xs text-slate-400">{task.project.name}</p>
                      </div>
                      <ArrowRight
                        size={16}
                        className="text-slate-300 group-hover:text-blue-500 transition-colors"
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                  <CheckCircle2 size={32} className="mx-auto mb-2 opacity-50" />
                  <p>Süper! Bekleyen acil bir görev yok.</p>
                </div>
              )}
            </div>
          </div>
        )}

        <div className="p-4 sm:p-6 bg-slate-50 border-t border-slate-100 flex justify-end shrink-0">
          <button
            onClick={onClose}
            className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-medium rounded-xl transition-colors shadow-lg shadow-slate-200"
          >
            Panele Git
          </button>
        </div>
      </div>
    </div>
  );
};

export default DailyBriefingModal;
