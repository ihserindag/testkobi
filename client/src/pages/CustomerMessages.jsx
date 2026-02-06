import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import {
  MessageSquare,
  Send,
  Clock,
  User,
  CheckCircle2,
  Plus,
  AlertCircle,
  ChevronRight,
  MessageCircle,
  X
} from 'lucide-react';
import FeatureInfo from '../components/FeatureInfo';
import useAuthStore from '../store/useAuthStore';
import { Skeleton } from '../components/ui/skeleton';

const CustomerMessages = () => {
  const { user } = useAuthStore();
  const [tickets, setTickets] = useState([]);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showNewModal, setShowNewModal] = useState(false);
  const [newMessage, setNewMessage] = useState('');
  const [formData, setFormData] = useState({
    subject: '',
    priority: 'MEDIUM',
    initialMessage: '',
    customerId: ''
  });
  const [customers, setCustomers] = useState([]);

  const fetchCustomers = async () => {
    try {
      const res = await api.get('/api/customers');
      // Backend returns { success: true, data: { customers: [...], total: ... } }
      setCustomers(res.data.data.customers || res.data.data || []);
    } catch (error) {
      console.error('Müşteriler yüklenemedi:', error);
    }
  };

  const fetchTickets = async () => {
    try {
      const res = await api.get('/api/messages');
      setTickets(res.data.data || []);
      setLoading(false);
    } catch (error) {
      console.error(error);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
    if (user?.role !== 'customer') {
      fetchCustomers();
    }
  }, []);

  const fetchTicketDetails = async (id) => {
    try {
      const res = await api.get(`/api/messages/${id}`);
      setSelectedTicket(res.data.data);
    } catch (error) {
      console.error(error);
    }
  };

  const handleCreateTicket = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...formData };
      if (user.role === 'customer') {
        delete payload.customerId;
      } else if (!payload.customerId) {
        alert('Lütfen bir müşteri seçin');
        return;
      }

      await api.post('/api/messages', payload);
      setShowNewModal(false);
      setFormData({ subject: '', priority: 'MEDIUM', initialMessage: '', customerId: '' });
      fetchTickets();
    } catch (error) {
      alert('Talep oluşturulamadı');
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedTicket) return;
    try {
      await api.post(`/api/messages/${selectedTicket.id}/messages`, { content: newMessage });
      setNewMessage('');
      fetchTicketDetails(selectedTicket.id);
    } catch (error) {
      alert('Mesaj gönderilemedi');
    }
  };

  const handleUpdateStatus = async (id, status) => {
    try {
      await api.patch(`/api/messages/${id}/status`, { status });
      fetchTicketDetails(id);
      fetchTickets();
    } catch (error) {
      alert('Durum güncellenemedi');
    }
  };

  const handleUpdatePriority = async (id, priority) => {
    try {
      await api.patch(`/api/messages/${id}/priority`, { priority });
      fetchTicketDetails(id);
      fetchTickets();
    } catch (error) {
      alert('Öncelik güncellenemedi');
    }
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto space-y-6">
        <Skeleton className="h-32 w-full rounded-[2rem]" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 h-[600px]">
          <Skeleton className="h-full rounded-[2rem]" />
          <div className="lg:col-span-2">
            <Skeleton className="h-full rounded-[2rem]" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-in fade-in duration-500">
      {/* Header */}
      <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-slate-100 flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="flex flex-col">
          <div className="flex items-center gap-3">
            <h2 className="text-3xl font-black text-slate-800 tracking-tight">Destek Merkezi</h2>
            <FeatureInfo
              title="Destek Talebi Rehberi"
              description="Taleplerinizi hızlıca iletin ve uzman ekibimizden yanıt bekleyin."
              steps={[
                "'Yeni Talep Oluştur' butonuna basarak süreci başlatın.",
                'Konu ve öncelik belirleyerek mesajınızı yazın.',
                "Gönderilen talepler 'Taleplerim' listesinde görünecektir."
              ]}
            />
          </div>
          <p className="text-slate-500 font-medium">
            Uzman ekibimizle iletişime geçin ve taleplerinizi iletin.
          </p>
        </div>
        <button
          onClick={() => setShowNewModal(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-4 rounded-2xl font-bold flex items-center gap-2 shadow-lg shadow-blue-100 transition-all active:scale-95"
        >
          <Plus size={20} /> Yeni Talep Oluştur
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 h-[600px]">
        {/* Tickets Sidebar */}
        <div className="bg-white rounded-[2rem] shadow-sm border border-slate-100 overflow-hidden flex flex-col">
          <div className="p-6 border-b border-slate-100 bg-slate-50/50">
            <h3 className="font-bold text-slate-800">Taleplerim</h3>
          </div>
          <div className="flex-1 overflow-y-auto divide-y divide-slate-50">
            {tickets.length > 0 ? (
              tickets.map((ticket) => (
                <button
                  key={ticket.id}
                  onClick={() => fetchTicketDetails(ticket.id)}
                  className={`w-full p-6 text-left hover:bg-slate-50 transition-all flex flex-col gap-2 ${selectedTicket?.id === ticket.id ? 'bg-blue-50/50 border-r-4 border-blue-600' : ''}`}
                >
                  <div className="flex justify-between items-start">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-black tracking-widest uppercase ${ticket.status === 'OPEN'
                        ? 'bg-emerald-100 text-emerald-700'
                        : ticket.status === 'CLOSED'
                          ? 'bg-slate-200 text-slate-600'
                          : 'bg-blue-100 text-blue-700'
                        }`}
                    >
                      {ticket.status}
                    </span>
                    <span className="text-[10px] text-slate-400 font-medium">#{ticket.id}</span>
                  </div>
                  <h4 className="font-bold text-slate-800 line-clamp-1">{ticket.subject}</h4>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <Clock size={12} />
                    {new Date(ticket.updatedAt).toLocaleDateString('tr-TR')}
                  </div>
                </button>
              ))
            ) : (
              <div className="p-12 text-center text-slate-400">
                <MessageSquare size={32} className="mx-auto mb-4 opacity-20" />
                <p className="text-sm">Henüz bir talebiniz bulunmuyor.</p>
              </div>
            )}
          </div>
        </div>

        {/* Message Content */}
        <div className="lg:col-span-2 bg-white rounded-[2rem] shadow-sm border border-slate-100 overflow-hidden flex flex-col relative">
          {selectedTicket ? (
            <>
              {/* Chat Header */}
              <div className="p-6 bg-slate-50 border-b border-slate-100 flex justify-between items-center">
                <div>
                  <h3 className="font-bold text-slate-800">{selectedTicket.subject}</h3>
                  <p className="text-xs text-slate-500">
                    Durum: <span className="text-blue-600 font-bold">{selectedTicket.status}</span>
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  {user?.role !== 'customer' ? (
                    <div className="flex items-center gap-2 bg-white p-1 rounded-xl border border-slate-200 shadow-sm">
                      <select
                        className="text-[10px] font-bold uppercase tracking-wider bg-transparent border-none focus:ring-0 cursor-pointer text-slate-600"
                        value={selectedTicket.status}
                        onChange={(e) => handleUpdateStatus(selectedTicket.id, e.target.value)}
                      >
                        <option value="OPEN">Açık</option>
                        <option value="PENDING">Beklemede</option>
                        <option value="CLOSED">Kapalı</option>
                      </select>
                      <div className="w-px h-4 bg-slate-100" />
                      <select
                        className="text-[10px] font-bold uppercase tracking-wider bg-transparent border-none focus:ring-0 cursor-pointer text-slate-600"
                        value={selectedTicket.priority}
                        onChange={(e) => handleUpdatePriority(selectedTicket.id, e.target.value)}
                      >
                        <option value="LOW">Düşük</option>
                        <option value="MEDIUM">Orta</option>
                        <option value="HIGH">Yüksek</option>
                        <option value="URGENT">Acil</option>
                      </select>
                    </div>
                  ) : (
                    <div
                      className={`px-3 py-1 rounded-full text-[10px] font-bold ${selectedTicket.priority === 'HIGH' || selectedTicket.priority === 'URGENT'
                        ? 'bg-red-100 text-red-700'
                        : 'bg-blue-100 text-blue-700'
                        }`}
                    >
                      ÖNCELİK: {selectedTicket.priority}
                    </div>
                  )}
                </div>
              </div>

              {/* Messages Container */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/30">
                {selectedTicket.messages.map((msg) => {
                  const isMe = msg.senderId === user?.id;
                  return (
                    <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                      <div
                        className={`max-w-[80%] p-4 rounded-3xl ${isMe
                          ? 'bg-slate-900 text-white rounded-tr-none'
                          : 'bg-white text-slate-800 rounded-tl-none border border-slate-100 shadow-sm'
                          }`}
                      >
                        <div className="flex items-center gap-2 mb-1">
                          {msg.sender.avatar ? (
                            <img src={msg.sender.avatar} alt={msg.sender.name} className="w-5 h-5 rounded-full object-cover border border-slate-100" />
                          ) : (
                            <div className="w-5 h-5 rounded-full bg-slate-200 flex items-center justify-center text-[8px] font-black text-slate-500">
                              {msg.sender.name?.charAt(0)}
                            </div>
                          )}
                          <span className="text-[10px] font-bold opacity-70">
                            {msg.sender.name}
                          </span>
                        </div>
                        <p className="text-sm leading-relaxed">{msg.content}</p>
                        <p
                          className={`text-[10px] mt-2 opacity-50 ${isMe ? 'text-right' : 'text-left'}`}
                        >
                          {new Date(msg.createdAt).toLocaleTimeString('tr-TR', {
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Message Input */}
              <div className="p-6 bg-white border-t border-slate-100">
                {selectedTicket.status !== 'CLOSED' ? (
                  <form onSubmit={handleSendMessage} className="flex gap-4">
                    <input
                      type="text"
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      placeholder="Mesajınızı buraya yazın..."
                      className="flex-1 bg-slate-50 border border-slate-100 rounded-2xl px-6 py-4 outline-none focus:ring-2 focus:ring-blue-600 transition-all text-sm"
                    />
                    <button className="bg-slate-900 hover:bg-slate-800 text-white p-4 rounded-2xl shadow-lg transition-all active:scale-95">
                      <Send size={24} />
                    </button>
                  </form>
                ) : (
                  <div className="text-center p-4 bg-slate-100 rounded-2xl text-slate-500 text-sm font-medium">
                    Bu talep kapatılmıştır. Yeni bir mesaj gönderilemez.
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-slate-400 p-12">
              <MessageCircle size={64} className="mb-6 opacity-10" />
              <h3 className="text-xl font-bold text-slate-800 mb-2">Sohbet Seçin</h3>
              <p className="text-center max-w-xs text-sm">
                Mevcut taleplerinizden birini seçerek iletişime başlayın veya yeni bir talep
                oluşturun.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* New Ticket Modal */}
      {showNewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-[2.5rem] w-full max-w-lg overflow-hidden shadow-2xl animate-in zoom-in duration-300">
            <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h3 className="text-2xl font-black text-slate-800">Yeni Destek Talebi</h3>
              <button
                onClick={() => setShowNewModal(false)}
                className="p-2 hover:bg-white rounded-full transition-colors"
              >
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleCreateTicket} className="p-8 space-y-6">
              {user?.role !== 'customer' && (
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">
                    Müşteri Seçin
                  </label>
                  <select
                    required
                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-6 py-4 outline-none focus:ring-2 focus:ring-blue-600 transition-all font-medium"
                    value={formData.customerId}
                    onChange={(e) => setFormData({ ...formData, customerId: e.target.value })}
                  >
                    <option value="">Müşteri Seçin...</option>
                    {customers.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.companyName}
                      </option>
                    ))}
                  </select>
                </div>
              )}
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">
                  Konu Başlığı
                </label>
                <input
                  required
                  type="text"
                  className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-6 py-4 outline-none focus:ring-2 focus:ring-blue-600 transition-all"
                  placeholder="Örn: Fatura Hakkında Soru"
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">
                  Öncelik Durumu
                </label>
                <select
                  className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-6 py-4 outline-none focus:ring-2 focus:ring-blue-600 transition-all font-medium"
                  value={formData.priority}
                  onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                >
                  <option value="LOW">Düşük</option>
                  <option value="MEDIUM">Orta</option>
                  <option value="HIGH">Yüksek</option>
                  <option value="URGENT">Acil</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">
                  Mesajınız
                </label>
                <textarea
                  required
                  rows="4"
                  className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-6 py-4 outline-none focus:ring-2 focus:ring-blue-600 transition-all resize-none"
                  placeholder="Sorununuzu veya talebinizi detaylandırın..."
                  value={formData.initialMessage}
                  onChange={(e) => setFormData({ ...formData, initialMessage: e.target.value })}
                />
              </div>
              <button
                type="submit"
                className="w-full bg-slate-900 hover:bg-slate-800 text-white py-5 rounded-2xl font-bold flex items-center justify-center gap-2 shadow-xl transition-all active:scale-[0.98]"
              >
                <Send size={20} /> Talebi Gönder
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomerMessages;
