import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  LineChart,
  Line
} from 'recharts';
import { TrendingUp, BarChart as BarChartIcon, LineChart as LineChartIcon } from 'lucide-react';

const RevenueChart = ({ data, chartType, setChartType }) => {
  return (
    <div className="premium-card p-10 min-h-[480px] flex flex-col group">
      <div className="flex justify-between items-start mb-10">
        <div>
          <h3 className="font-display font-black text-slate-800 flex items-center gap-2.5 text-2xl tracking-tighter">
            <div className="p-2 bg-emerald-50 rounded-lg">
              <TrendingUp size={24} className="text-emerald-500" />
            </div>
            Gelir Analizi
          </h3>
          <p className="text-slate-500 text-xs font-black uppercase tracking-[0.1em] mt-2">
            AYLIK SATIŞ VE TAHSİLAT TRENDLERİ
          </p>
        </div>
        <div className="flex bg-slate-50 rounded-radius-component p-1.5 border border-slate-100">
          <button
            onClick={() => setChartType('bar')}
            className={`p-2.5 rounded-lg transition-all ${chartType === 'bar' ? 'bg-white shadow-premium text-primary' : 'text-slate-400 hover:text-slate-600'}`}
            title="Sütun Grafik"
          >
            <BarChartIcon size={20} />
          </button>
          <button
            onClick={() => setChartType('line')}
            className={`p-2.5 rounded-lg transition-all ${chartType === 'line' ? 'bg-white shadow-premium text-primary' : 'text-slate-400 hover:text-slate-600'}`}
            title="Çizgi Grafik"
          >
            <LineChartIcon size={20} />
          </button>
        </div>
      </div>

      <div className="w-full h-[350px] mt-4">
        {data && data.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            {chartType === 'bar' ? (
              <BarChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: '#475569', fontWeight: 500 }}
                  dy={10}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: '#475569', fontWeight: 500 }}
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
              <LineChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: '#475569', fontWeight: 500 }}
                  dy={10}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: '#475569', fontWeight: 500 }}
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
                  dot={{ r: 4, fill: '#3b82f6', strokeWidth: 2, stroke: '#fff' }}
                  activeDot={{ r: 6, strokeWidth: 0 }}
                  name="Satış"
                />
                <Line
                  type="monotone"
                  dataKey="collected"
                  stroke="#10b981"
                  strokeWidth={4}
                  dot={{ r: 4, fill: '#10b981', strokeWidth: 2, stroke: '#fff' }}
                  activeDot={{ r: 6, strokeWidth: 0 }}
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
  );
};

export default RevenueChart;
