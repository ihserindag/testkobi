import React, { useState, useEffect } from 'react';
import axios from '../api/axios';
import {
    ChevronLeft,
    ChevronRight,
    Calendar as CalendarIcon,
    Clock,
    DollarSign,
    Briefcase,
    Search,
    CheckCircle2,
    AlertCircle,
    Filter
} from 'lucide-react';
import PageHeader from '../components/PageHeader';

const Calendar = () => {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('ALL'); // ALL, PROJECT, INVOICE, TASK
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        fetchEvents();
    }, []);

    const fetchEvents = async () => {
        try {
            const res = await axios.get('/api/dashboard/calendar-events');
            if (res.data.success) {
                setEvents(res.data.data);
            }
        } catch (error) {
            console.error('Events fetching failed', error);
        } finally {
            setLoading(false);
        }
    };

    const getDaysInMonth = (year, month) => new Date(year, month + 1, 0).getDate();
    const getFirstDayOfMonth = (year, month) => new Date(year, month, 1).getDay();

    const prevMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1));
    const nextMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1));

    const daysInMonth = getDaysInMonth(currentDate.getFullYear(), currentDate.getMonth());
    const firstDayOfMonth = getFirstDayOfMonth(currentDate.getFullYear(), currentDate.getMonth());

    const monthNames = [
        "Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran",
        "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"
    ];

    const filteredEvents = events.filter(event => {
        const matchesFilter = filter === 'ALL' || event.type === filter;
        const matchesSearch = event.title.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesFilter && matchesSearch;
    });

    const getEventsForDay = (day) => {
        return filteredEvents.filter(event => {
            const eventDate = new Date(event.start);
            return eventDate.getDate() === day &&
                eventDate.getMonth() === currentDate.getMonth() &&
                eventDate.getFullYear() === currentDate.getFullYear();
        });
    };

    const renderDays = () => {
        const days = [];
        const totalSlots = Math.ceil((firstDayOfMonth + daysInMonth) / 7) * 7;

        // Adjust for Monday start if needed, but using standard Sunday start index for simplicity
        for (let i = 0; i < totalSlots; i++) {
            const day = i - firstDayOfMonth + 1;
            const isCurrentMonth = day > 0 && day <= daysInMonth;
            const isToday = isCurrentMonth &&
                day === new Date().getDate() &&
                currentDate.getMonth() === new Date().getMonth() &&
                currentDate.getFullYear() === new Date().getFullYear();

            const dayEvents = isCurrentMonth ? getEventsForDay(day) : [];

            days.push(
                <div
                    key={i}
                    className={`min-h-[120px] p-2 bg-white border border-slate-100 transition-all ${!isCurrentMonth ? 'bg-slate-50/50' : 'hover:bg-slate-50/50'}`}
                >
                    {isCurrentMonth && (
                        <div className="flex flex-col h-full">
                            <span className={`text-sm font-bold mb-1 w-7 h-7 flex items-center justify-center rounded-full ${isToday ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-500'}`}>
                                {day}
                            </span>
                            <div className="flex-1 space-y-1 overflow-y-auto max-h-[80px] scrollbar-hide">
                                {dayEvents.slice(0, 3).map((event, idx) => (
                                    <div
                                        key={idx}
                                        className="text-[10px] p-1.5 rounded-lg border flex items-center gap-1 font-bold truncate transition-transform hover:scale-[1.02]"
                                        style={{
                                            backgroundColor: `${event.color}15`,
                                            borderColor: `${event.color}30`,
                                            color: event.color
                                        }}
                                    >
                                        {event.type === 'INVOICE' ? <DollarSign size={10} /> : event.type === 'PROJECT' ? <Briefcase size={10} /> : <CheckCircle2 size={10} />}
                                        {event.title}
                                    </div>
                                ))}
                                {dayEvents.length > 3 && (
                                    <div className="text-[9px] text-slate-400 font-bold pl-1">
                                        + {dayEvents.length - 3} daha...
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            );
        }
        return days;
    };

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
                <PageHeader
                    title="Akıllı Takvim"
                    subtitle="Tüm projeler, faturalar ve görevler tek bir görünümde."
                />
                <div className="flex items-center gap-2 bg-white p-1 rounded-xl shadow-sm border border-slate-200">
                    <button
                        onClick={() => setFilter('ALL')}
                        className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${filter === 'ALL' ? 'bg-slate-900 text-white' : 'text-slate-500 hover:bg-slate-50'}`}
                    >
                        HEPSİ
                    </button>
                    <button
                        onClick={() => setFilter('PROJECT')}
                        className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${filter === 'PROJECT' ? 'bg-blue-600 text-white' : 'text-slate-500 hover:bg-slate-50'}`}
                    >
                        PROJELER
                    </button>
                    <button
                        onClick={() => setFilter('INVOICE')}
                        className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${filter === 'INVOICE' ? 'bg-red-600 text-white' : 'text-slate-500 hover:bg-slate-50'}`}
                    >
                        FATURALAR
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                {/* Main Calendar Card */}
                <div className="lg:col-span-3 bg-white rounded-[2rem] shadow-sm border border-slate-100 overflow-hidden flex flex-col">
                    {/* Calendar Controls */}
                    <div className="p-6 border-b border-slate-50 flex items-center justify-between">
                        <h2 className="text-xl font-black text-slate-800 tracking-tight">
                            {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
                        </h2>
                        <div className="flex items-center gap-4">
                            <div className="relative group">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 size-4 group-focus-within:text-blue-500 transition-colors" />
                                <input
                                    type="text"
                                    placeholder="Ara..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="pl-9 pr-4 py-2 bg-slate-100/50 border-transparent focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 rounded-xl text-sm font-medium transition-all w-48"
                                />
                            </div>
                            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
                                <button onClick={prevMonth} className="p-2 hover:bg-white rounded-lg transition-all text-slate-600 hover:text-blue-600">
                                    <ChevronLeft size={20} />
                                </button>
                                <button onClick={() => setCurrentDate(new Date())} className="px-3 py-1 text-xs font-bold text-slate-600 hover:text-blue-600">
                                    Bugün
                                </button>
                                <button onClick={nextMonth} className="p-2 hover:bg-white rounded-lg transition-all text-slate-600 hover:text-blue-600">
                                    <ChevronRight size={20} />
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Weekdays Header */}
                    <div className="grid grid-cols-7 border-b border-slate-50 bg-slate-50/30">
                        {["Paz", "Pzt", "Sal", "Çar", "Per", "Cum", "Cmt"].map((day, idx) => (
                            <div key={idx} className="p-4 text-center text-[10px] font-black text-slate-400 uppercase tracking-widest">
                                {day}
                            </div>
                        ))}
                    </div>

                    {/* Days Grid */}
                    <div className="grid grid-cols-7 flex-1">
                        {loading ? (
                            <div className="col-span-7 h-[600px] flex items-center justify-center">
                                <div className="animate-spin rounded-full h-12 w-12 border-4 border-slate-100 border-t-blue-600"></div>
                            </div>
                        ) : renderDays()}
                    </div>
                </div>

                {/* Sidebar Info */}
                <div className="space-y-6">
                    <div className="bg-slate-900 rounded-[2rem] p-6 text-white shadow-xl relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2"></div>
                        <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                            <CalendarIcon size={20} className="text-blue-400" />
                            Takvim Özeti
                        </h3>
                        <div className="space-y-4 relative z-10">
                            <div className="flex justify-between items-center bg-white/5 p-3 rounded-2xl">
                                <span className="text-sm text-slate-400">Bu Ayki Projeler</span>
                                <span className="font-bold text-blue-400">{events.filter(e => e.type === 'PROJECT').length}</span>
                            </div>
                            <div className="flex justify-between items-center bg-white/5 p-3 rounded-2xl">
                                <span className="text-sm text-slate-400">Bekleyen Tahsilatlar</span>
                                <span className="font-bold text-red-400">{events.filter(e => e.type === 'INVOICE').length}</span>
                            </div>
                            <div className="flex justify-between items-center bg-white/5 p-3 rounded-2xl">
                                <span className="text-sm text-slate-400">Açık Görevler</span>
                                <span className="font-bold text-emerald-400">{events.filter(e => e.type === 'TASK').length}</span>
                            </div>
                        </div>
                        <p className="mt-6 text-[11px] text-slate-500 leading-relaxed font-medium">
                            Takvimdeki etkinliklerin üzerine tıklayarak (yakında) detaylı bilgiye ulaşabilirsiniz.
                        </p>
                    </div>

                    <div className="bg-white rounded-[2rem] p-6 border border-slate-100 shadow-sm">
                        <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                            <AlertCircle size={20} className="text-amber-500" />
                            Önemli Notlar
                        </h3>
                        <div className="space-y-4">
                            <div className="flex gap-3">
                                <div className="mt-1 w-2 h-2 rounded-full bg-red-500 flex-shrink-0 animate-pulse"></div>
                                <div>
                                    <p className="text-xs font-bold text-slate-800">Faturalar (Kırmızı)</p>
                                    <p className="text-[10px] text-slate-400">Vade tarihine göre sıralanır.</p>
                                </div>
                            </div>
                            <div className="flex gap-3">
                                <div className="mt-1 w-2 h-2 rounded-full bg-blue-500 flex-shrink-0"></div>
                                <div>
                                    <p className="text-xs font-bold text-slate-800">Projeler (Mavi)</p>
                                    <p className="text-[10px] text-slate-400">Başlangıç tarihini temsil eder.</p>
                                </div>
                            </div>
                            <div className="flex gap-3">
                                <div className="mt-1 w-2 h-2 rounded-full bg-emerald-500 flex-shrink-0"></div>
                                <div>
                                    <p className="text-xs font-bold text-slate-800">Görevler (Yeşil)</p>
                                    <p className="text-[10px] text-slate-400">Bitiş tarihini temsil eder.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Calendar;
