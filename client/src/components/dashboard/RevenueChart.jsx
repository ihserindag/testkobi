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
        <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-slate-100 min-h-[450px] flex flex-col hover:shadow-md transition-shadow">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h3 className="font-black text-slate-800 flex items-center gap-2 text-xl tracking-tight">
                        <TrendingUp size={24} className="text-emerald-500" />
                        Gelir Analizi & Performans
                    </h3>
                    <p className="text-slate-400 text-sm font-medium mt-1">
                        Aylık bazda satış ve tahsilat trendleri
                    </p>
                </div>
                <div className="flex bg-slate-100/50 rounded-xl p-1 border border-slate-200/50">
                    <button
                        onClick={() => setChartType('bar')}
                        className={`p-2 rounded-lg transition-all ${chartType === 'bar' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-400 hover:text-slate-600'}`}
                        title="Sütun Grafik"
                    >
                        <BarChartIcon size={18} />
                    </button>
                    <button
                        onClick={() => setChartType('line')}
                        className={`p-2 rounded-lg transition-all ${chartType === 'line' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-400 hover:text-slate-600'}`}
                        title="Çizgi Grafik"
                    >
                        <LineChartIcon size={18} />
                    </button>
                </div>
            </div>

            <div className="w-full h-[350px] mt-4">
                {data && data.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                        {chartType === 'bar' ? (
                            <BarChart
                                data={data}
                                margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                            >
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                <XAxis
                                    dataKey="name"
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fontSize: 11, fill: '#94a3b8', fontWeight: 600 }}
                                    dy={10}
                                />
                                <YAxis
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fontSize: 11, fill: '#94a3b8', fontWeight: 600 }}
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
                                data={data}
                                margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                            >
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                <XAxis
                                    dataKey="name"
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fontSize: 11, fill: '#94a3b8', fontWeight: 600 }}
                                    dy={10}
                                />
                                <YAxis
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fontSize: 11, fill: '#94a3b8', fontWeight: 600 }}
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
