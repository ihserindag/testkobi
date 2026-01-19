import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import {
    FileText, Plus, FileCheck, FileX, Clock,
    Building2, User as UserIcon, DollarSign, ArrowRight
} from 'lucide-react';
import useAuthStore from '../store/useAuthStore';
import { toast } from 'sonner';
import PageHeader from '../components/PageHeader';

const Proposals = () => {
    const [proposals, setProposals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const { user } = useAuthStore();
    const isAdmin = user?.role === 'admin' || user?.role === 'staff';

    const [formData, setFormData] = useState({
        customerId: '',
        amount: '',
        content: ''
    });
    const [customers, setCustomers] = useState([]);

    useEffect(() => {
        fetchProposals();
        if (isAdmin) fetchCustomers();
    }, [isAdmin]);

    const fetchProposals = async () => {
        try {
            const res = await api.get('/api/proposals');
            setProposals(res.data.data || res.data);
            setLoading(false);
        } catch (error) {
            toast.error('Teklifler yüklenemedi');
            setLoading(false);
        }
    };

    const fetchCustomers = async () => {
        try {
            const res = await api.get('/api/customers');
            setCustomers(res.data.data?.customers || res.data.customers || res.data);
        } catch (error) {
            console.error(error);
        }
    };

    const handleCreateProposal = async (e) => {
        e.preventDefault();
        try {
            await api.post('/api/proposals', formData);
            toast.success('Teklif taslağı oluşturuldu');
            setShowModal(false);
            setFormData({ customerId: '', amount: '', content: '' });
            fetchProposals();
        } catch (error) {
            toast.error('Teklif oluşturulamadı');
        }
    };

    const handleApprove = async (id) => {
        try {
            await api.post(`/api/proposals/${id}/approve`);
            toast.success('Teklif onaylandı ve proje oluşturuldu!');
            fetchProposals();
        } catch (error) {
            toast.error('Onaylama işlemi başarısız');
        }
    };

    const handleReject = async (id) => {
        try {
            await api.post(`/api/proposals/${id}/reject`);
            toast.success('Teklif reddedildi');
            fetchProposals();
        } catch (error) {
            toast.error('İşlem başarısız');
        }
    };

    const getStatusStyle = (status) => {
        switch (status) {
            case 'APPROVED': return 'bg-emerald-100 text-emerald-700 border-emerald-200';
            case 'REJECTED': return 'bg-rose-100 text-rose-700 border-rose-200';
            case 'SENT': return 'bg-blue-100 text-blue-700 border-blue-200';
            default: return 'bg-slate-100 text-slate-700 border-slate-200';
        }
    };

    return (
        <div className="space-y-6">
            <PageHeader
                title="Teklif Yönetimi"
                subtitle="DNA: Teklif onaylanırsa otomatik PASİF proje oluşturulur."
                actions={
                    isAdmin && (
                        <button
                            onClick={() => setShowModal(true)}
                            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-all font-medium"
                        >
                            <Plus size={20} />
                            Yeni Teklif Taslağı
                        </button>
                    )
                }
            />

            {loading ? (
                <div className="flex justify-center py-12">
                    <div className="animate-spin rounded-full h-12 w-12 border-4 border-slate-200 border-t-blue-600"></div>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {proposals.map((proposal) => (
                        <div key={proposal.id} className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 hover:shadow-md transition-all group">
                            <div className="flex justify-between items-start mb-4">
                                <div className="p-3 bg-blue-50 rounded-xl text-blue-600">
                                    <FileText size={24} />
                                </div>
                                <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getStatusStyle(proposal.status)}`}>
                                    {proposal.status === 'DRAFT' ? 'TASLAK' :
                                        proposal.status === 'APPROVED' ? 'ONAYLANDI' :
                                            proposal.status === 'REJECTED' ? 'REDDEDİLDİ' : 'GÖNDERİLDİ'}
                                </span>
                            </div>

                            <div className="space-y-4">
                                <div>
                                    <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                                        Teklif #{proposal.id} <span className="text-xs text-slate-400">v{proposal.vNo}</span>
                                    </h3>
                                    <p className="text-sm text-slate-500 font-medium flex items-center gap-1">
                                        <Building2 size={14} /> {proposal.customer?.companyName}
                                    </p>
                                </div>

                                <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                                    <div className="flex items-center gap-2 text-slate-600">
                                        <DollarSign size={16} />
                                        <span className="font-bold">{proposal.amount?.toLocaleString()} ₺</span>
                                    </div>
                                    <div className="flex items-center gap-1 text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                                        <Clock size={12} />
                                        {new Date(proposal.createdAt).toLocaleDateString('tr-TR')}
                                    </div>
                                </div>

                                {proposal.status === 'DRAFT' && !isAdmin && (
                                    <div className="grid grid-cols-2 gap-3 pt-2">
                                        <button
                                            onClick={() => handleApprove(proposal.id)}
                                            className="flex items-center justify-center gap-2 py-2 bg-emerald-600 text-white rounded-lg font-bold text-sm hover:bg-emerald-700 transition-all"
                                        >
                                            <FileCheck size={18} /> Onayla
                                        </button>
                                        <button
                                            onClick={() => handleReject(proposal.id)}
                                            className="flex items-center justify-center gap-2 py-2 bg-slate-200 text-slate-700 rounded-lg font-bold text-sm hover:bg-slate-300 transition-all"
                                        >
                                            <FileX size={18} /> Reddet
                                        </button>
                                    </div>
                                )}

                                {proposal.project && (
                                    <div className="pt-4 border-t border-slate-50 flex items-center justify-between text-xs font-medium text-slate-500">
                                        <span>Oluşturulan Proje:</span>
                                        <span className="text-blue-600 font-bold flex items-center gap-1">
                                            {proposal.project.name} <ArrowRight size={12} />
                                        </span>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}

                    {proposals.length === 0 && (
                        <div className="col-span-full bg-white p-12 rounded-3xl text-center border-2 border-dashed border-slate-200">
                            <FileText size={48} className="mx-auto text-slate-300 mb-4" />
                            <p className="text-lg font-bold text-slate-400">Henüz teklif bulunmuyor.</p>
                            {isAdmin && <p className="text-sm text-slate-400">Yeni bir teklif taslağı oluşturarak başlayabilirsiniz.</p>}
                        </div>
                    )}
                </div>
            )}

            {/* Create Proposal Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-[2rem] w-full max-w-lg shadow-2xl animate-in zoom-in slide-in-from-bottom-4 duration-300 overflow-hidden">
                        <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                            <div>
                                <h2 className="text-2xl font-black text-slate-800 tracking-tight">Yeni Teklif Taslağı 📑</h2>
                                <p className="text-sm text-slate-500 font-medium">Satışı başlatmak için ilk adımı atın.</p>
                            </div>
                            <button onClick={() => setShowModal(false)} className="p-2 hover:bg-white rounded-xl text-slate-400 hover:text-slate-600 transition-all">
                                <Plus size={28} className="rotate-45" />
                            </button>
                        </div>

                        <form onSubmit={handleCreateProposal} className="p-8 space-y-6">
                            <div className="space-y-4">
                                <div className="relative group">
                                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1 mb-2 block group-focus-within:text-blue-600 transition-colors">Müşteri Seçimi</label>
                                    <div className="relative">
                                        <UserIcon size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                                        <select
                                            required
                                            value={formData.customerId}
                                            onChange={(e) => setFormData({ ...formData, customerId: e.target.value })}
                                            className="w-full pl-12 pr-4 py-3 bg-slate-50 border-2 border-transparent focus:bg-white focus:border-blue-600 rounded-2xl outline-none font-bold text-slate-600 transition-all appearance-none"
                                        >
                                            <option value="">Müşteri Seçin...</option>
                                            {customers.map(c => (
                                                <option key={c.id} value={c.id}>{c.companyName}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                <div className="relative group">
                                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1 mb-2 block group-focus-within:text-emerald-600 transition-colors">Teklif Tutarı (Peşin)</label>
                                    <div className="relative">
                                        <DollarSign size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                                        <input
                                            type="number"
                                            required
                                            value={formData.amount}
                                            onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                                            className="w-full pl-12 pr-4 py-3 bg-slate-50 border-2 border-transparent focus:bg-white focus:border-emerald-600 rounded-2xl outline-none font-bold text-slate-600 transition-all"
                                            placeholder="0.00"
                                        />
                                    </div>
                                </div>

                                <div className="relative group">
                                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1 mb-2 block group-focus-within:text-indigo-600 transition-colors">Teklif Detayı / Notlar</label>
                                    <textarea
                                        rows="3"
                                        value={formData.content}
                                        onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                                        className="w-full p-4 bg-slate-50 border-2 border-transparent focus:bg-white focus:border-indigo-600 rounded-2xl outline-none font-medium text-slate-600 transition-all resize-none"
                                        placeholder="Teklif içeriği veya özel notlar..."
                                    />
                                </div>
                            </div>

                            <div className="flex gap-4 pt-4">
                                <button
                                    type="submit"
                                    className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-4 rounded-2xl font-black text-sm uppercase tracking-widest hover:shadow-xl hover:shadow-blue-500/20 active:scale-95 transition-all"
                                >
                                    Taslağı Oluştur
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Proposals;
