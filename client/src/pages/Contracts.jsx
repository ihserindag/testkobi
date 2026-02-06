import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import {
  FileText,
  Plus,
  Download,
  Eye,
  Send,
  CheckCircle,
  Clock,
  XCircle,
  X,
  FileDown
} from 'lucide-react';
import PageHeader from '../components/PageHeader';
import ContractTemplateManager from '../components/ContractTemplateManager';
import { jsPDF } from 'jspdf';
import { Skeleton } from '../components/ui/skeleton';

const Contracts = () => {
  const navigate = useNavigate();
  const [contracts, setContracts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showTemplateManager, setShowTemplateManager] = useState(false);
  const [customers, setCustomers] = useState([]);
  const [projects, setProjects] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [formData, setFormData] = useState({
    customerId: '',
    projectId: '',
    templateId: '',
    name: '',
    content: ''
  });

  const [pagination, setPagination] = useState({ page: 1, totalPages: 1 });

  const fetchContracts = async (page = 1) => {
    try {
      setLoading(true);
      const res = await api.get(`/api/contracts?page=${page}&limit=10`);
      const { contracts: data, pagination: pag } = res.data.data || res.data;
      setContracts(data);
      setPagination(pag);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching contracts:', error);
      setLoading(false);
    }
  };

  const fetchFormData = async () => {
    try {
      const [custRes, projRes, tempRes] = await Promise.all([
        api.get('/api/customers?all=true'),
        api.get('/api/projects'),
        api.get('/api/contracts/templates')
      ]);
      setCustomers(custRes.data.data?.customers || custRes.data.customers || custRes.data);
      setProjects(projRes.data.data || projRes.data);
      setTemplates(tempRes.data.data || tempRes.data);
    } catch (error) {
      console.error('Error loading form data:', error);
    }
  };

  useEffect(() => {
    fetchContracts(1);
    fetchFormData();
  }, []);

  const handleCreateContract = async (e) => {
    e.preventDefault();
    try {
      await api.post('/api/contracts', formData);
      setShowCreateModal(false);
      setFormData({
        customerId: '',
        projectId: '',
        templateId: '',
        name: '',
        content: ''
      });
      fetchContracts();
    } catch (error) {
      console.error('Error creating contract:', error);
      alert('Sözleşme oluşturulamadı');
    }
  };

  const handleStatusChange = async (contractId, newStatus) => {
    try {
      await api.patch(`/api/contracts/${contractId}/status`, { status: newStatus });
      fetchContracts();
    } catch (error) {
      console.error('Error updating status:', error);
      alert('Durum güncellenemedi');
    }
  };

  const handleTemplateChange = async (templateId) => {
    if (!templateId) return;
    try {
      const res = await api.get(`/api/contracts/templates/${templateId}`);
      const templateData = res.data.data || res.data;
      setFormData((prev) => ({
        ...prev,
        templateId,
        name: templateData.name + ' - ' + new Date().toLocaleDateString('tr-TR'),
        content: templateData.content
      }));
    } catch (error) {
      console.error('Error loading template:', error);
    }
  };

  const getStatusInfo = (status) => {
    switch (status) {
      case 'DRAFT':
        return {
          label: 'Taslak',
          color: 'bg-slate-100 text-slate-700 border-slate-200',
          icon: <FileText size={16} />
        };
      case 'SENT':
        return {
          label: 'Gönderildi',
          color: 'bg-blue-100 text-blue-700 border-blue-200',
          icon: <Send size={16} />
        };
      case 'SIGNED':
        return {
          label: 'İmzalandı',
          color: 'bg-emerald-100 text-emerald-700 border-emerald-200',
          icon: <CheckCircle size={16} />
        };
      case 'REJECTED':
        return {
          label: 'Reddedildi',
          color: 'bg-red-100 text-red-700 border-red-200',
          icon: <XCircle size={16} />
        };
      default:
        return {
          label: status,
          color: 'bg-slate-100 text-slate-700 border-slate-200',
          icon: <Clock size={16} />
        };
    }
  };

  const handleDownloadPDF = async (contract) => {
    try {
      const doc = new jsPDF();

      doc.setFontSize(12);
      doc.setFont('helvetica', 'normal');

      const pageWidth = doc.internal.pageSize.getWidth();
      const margin = 20;
      const contentWidth = pageWidth - margin * 2;

      let y = 20;

      doc.setFontSize(20);
      doc.setFont('helvetica', 'bold');
      doc.text(contract.name, margin, y);
      y += 20;

      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.text(`Müşteri: ${contract.customer?.companyName || 'Belirtilmedi'}`, margin, y);
      y += 10;

      if (contract.project?.name) {
        doc.text(`Proje: ${contract.project.name}`, margin, y);
        y += 10;
      }

      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      doc.text('Sözleşme İçeriği:', margin, y);
      y += 10;

      doc.setFont('helvetica', 'normal');
      const contentLines = doc.splitTextToSize(contract.content || '', contentWidth, 7);
      contentLines.forEach((line) => {
        doc.text(line, margin, y);
        y += 7;
      });

      y += 10;
      doc.setFont('helvetica', 'bold');
      doc.text('Durum:', margin, y);
      y += 10;
      doc.setFont('helvetica', 'normal');
      const statusInfo = getStatusInfo(contract.status);
      doc.text(statusInfo.label, margin, y);
      y += 10;

      if (contract.signedAt) {
        doc.setFont('helvetica', 'bold');
        doc.text('İmzalanma Tarihi:', margin, y);
        y += 10;
        doc.setFont('helvetica', 'normal');
        doc.text(formatDate(contract.signedAt), margin, y);
      }

      const fileName = `${contract.name.replace(/\s+/g, '_')}.pdf`;
      doc.save(fileName);
    } catch (error) {
      console.error('PDF indirme hatası:', error);
      alert('PDF indirilemedi');
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('tr-TR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  const filteredProjects = formData.customerId
    ? projects.filter((p) => p.customerId === parseInt(formData.customerId))
    : [];

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-12 w-64 mb-10" />
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-32 w-full rounded-[2rem]" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Sözleşmeler"
        icon={FileText}
        actions={
          <div className="flex items-center gap-4">
            <button
              onClick={() => setShowTemplateManager(true)}
              className="premium-button-secondary py-2.5 text-xs border-slate-200"
            >
              <FileText size={18} /> ŞABLONLAR
            </button>
            <button
              onClick={() => setShowCreateModal(true)}
              className="premium-button-primary shadow-primary/20"
            >
              <Plus size={20} /> YENİ SÖZLEŞME
            </button>
          </div>
        }
      />

      {/* Contracts List */}
      <div className="space-y-4">
        {contracts.length === 0 ? (
          <div className="premium-card p-16 text-center border-2 border-dashed border-slate-200/50 bg-slate-50/30">
            <div className="w-20 h-20 bg-white rounded-radius-component shadow-premium flex items-center justify-center mx-auto mb-6 text-slate-200">
              <FileText size={40} />
            </div>
            <h3 className="text-xl font-display font-black text-slate-800 mb-2 tracking-tighter">Henüz sözleşme yok</h3>
            <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mb-8">İlk sözleşmenizi oluşturarak başlayın</p>
            <button
              onClick={() => setShowCreateModal(true)}
              className="premium-button-primary px-8"
            >
              <Plus size={18} /> SÖZLEŞME OLUŞTUR
            </button>
          </div>
        ) : (
          contracts.map((contract) => {
            const statusInfo = getStatusInfo(contract.status);
            return (
              <div
                key={contract.id}
                className="premium-card p-8 group relative"
              >
                <div className="flex items-start justify-between mb-8">
                  <div className="flex items-center gap-4">
                    <div className="p-4 bg-primary/5 rounded-radius-component border border-primary/10 text-primary transition-all duration-300 group-hover:scale-110">
                      <FileText size={24} />
                    </div>
                    <div>
                      <h3 className="text-xl font-display font-black text-slate-800 tracking-tighter group-hover:text-primary transition-colors leading-tight">
                        {contract.name}
                      </h3>
                      <div className="flex items-center gap-2 mt-2">
                        <span className="text-slate-500 text-[10px] font-black uppercase tracking-widest bg-slate-100 px-2 py-0.5 rounded">
                          {contract.customer?.companyName}
                        </span>
                        {contract.project?.name && (
                          <>
                            <span className="text-slate-300 text-xs">/</span>
                            <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">
                              {contract.project.name}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-all translate-x-2 group-hover:translate-x-0">
                    <button
                      onClick={() => navigate(`/contracts/${contract.id}`)}
                      className="p-2.5 text-slate-400 hover:text-primary hover:bg-primary/5 rounded-lg transition-colors bg-white shadow-sm border border-slate-100"
                      title="Detayları görüntüle"
                    >
                      <Eye size={18} />
                    </button>
                    <button
                      onClick={() => handleDownloadPDF(contract)}
                      className="p-2.5 text-slate-400 hover:text-primary hover:bg-primary/5 rounded-lg transition-colors bg-white shadow-sm border border-slate-100"
                      title="PDF indir"
                    >
                      <FileDown size={18} />
                    </button>
                    <button
                      onClick={() => handleStatusChange(contract.id, 'SIGNED')}
                      className="p-2.5 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors bg-white shadow-sm border border-slate-100"
                      title="İmzalandı olarak işaretle"
                    >
                      <CheckCircle size={18} />
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-6 pt-6 border-t border-slate-50 mt-4">
                  <span
                    className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-[0.15em] border ${statusInfo.color} shadow-sm flex items-center gap-2`}
                  >
                    {statusInfo.icon}
                    {statusInfo.label}
                  </span>
                  <div className="flex flex-col">
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.1em]">OLUŞTURULDU</span>
                    <span className="text-xs text-slate-600 font-bold">{formatDate(contract.createdAt)}</span>
                  </div>
                  {contract.signedAt && (
                    <div className="flex flex-col">
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.1em]">İMZALANDI</span>
                      <span className="text-xs text-emerald-600 font-bold">{formatDate(contract.signedAt)}</span>
                    </div>
                  )}
                  {contract.validUntil && (
                    <div className="flex flex-col">
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.1em]">GEÇERLİLİK</span>
                      <span className="text-xs text-slate-600 font-bold">{formatDate(contract.validUntil)}</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Pagination UI */}
      {!loading && pagination.totalPages > 1 && (
        <div className="flex justify-center items-center gap-4 pt-8">
          <button
            disabled={pagination.page === 1}
            onClick={() => fetchContracts(pagination.page - 1)}
            className="px-4 py-2 bg-white border border-slate-200 rounded-xl font-bold text-slate-600 disabled:opacity-50 hover:bg-slate-50 transition-all"
          >
            Geri
          </button>
          <span className="text-sm font-black text-slate-400 uppercase tracking-widest">
            Sayfa {pagination.page} / {pagination.totalPages}
          </span>
          <button
            disabled={pagination.page === pagination.totalPages}
            onClick={() => fetchContracts(pagination.page + 1)}
            className="px-4 py-2 bg-white border border-slate-200 rounded-xl font-bold text-slate-600 disabled:opacity-50 hover:bg-slate-50 transition-all"
          >
            İleri
          </button>
        </div>
      )}

      {/* Create Contract Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-200 flex flex-col">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <div>
                <h2 className="text-xl font-bold text-slate-800">Yeni Sözleşme</h2>
                <p className="text-sm text-slate-500">Müşteri için sözleşme belgesi oluşturun</p>
              </div>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleCreateContract} className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Customer Selection */}
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Müşteri</label>
                <select
                  required
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  value={formData.customerId}
                  onChange={(e) => {
                    setFormData({
                      ...formData,
                      customerId: e.target.value,
                      projectId: ''
                    });
                  }}
                >
                  <option value="">Müşteri seçin...</option>
                  {customers.map((customer) => (
                    <option key={customer.id} value={customer.id}>
                      {customer.companyName} ({customer.contactName || '-'})
                    </option>
                  ))}
                </select>
              </div>

              {/* Project Selection */}
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">
                  İlişkili Proje (Opsiyonel)
                </label>
                <select
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 bg-white disabled:bg-slate-50"
                  value={formData.projectId}
                  onChange={(e) => setFormData({ ...formData, projectId: e.target.value })}
                  disabled={!formData.customerId}
                >
                  <option value="">Proje seçin...</option>
                  {filteredProjects.map((project) => (
                    <option key={project.id} value={project.id}>
                      {project.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Template Selection */}
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Şablon Seçin</label>
                <select
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  value={formData.templateId}
                  onChange={(e) => handleTemplateChange(e.target.value)}
                >
                  <option value="">Şablon seçin...</option>
                  {templates.map((template) => (
                    <option key={template.id} value={template.id}>
                      {template.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Contract Name */}
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Sözleşme Adı</label>
                <input
                  required
                  type="text"
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Örn: Web Sitesi Geliştirme Sözleşmesi"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>

              {/* Contract Content */}
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">
                  Sözleşme İçeriği
                </label>
                <textarea
                  required
                  rows={12}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm resize-none"
                  placeholder="Sözleşme metnini buraya girin..."
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-6 py-2.5 text-slate-600 hover:bg-slate-100 rounded-lg font-medium transition-colors"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
                >
                  Sözleşme Oluştur
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Template Manager Modal */}
      {showTemplateManager && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-4xl h-[80vh] shadow-2xl animate-in fade-in zoom-in duration-200 flex flex-col">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <div>
                <h2 className="text-xl font-bold text-slate-800">Sözleşme Şablonları</h2>
                <p className="text-sm text-slate-500">Şablonları yönetin</p>
              </div>
              <button
                onClick={() => setShowTemplateManager(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X size={24} />
              </button>
            </div>
            <div className="flex-1 overflow-hidden">
              <ContractTemplateManager />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Contracts;
