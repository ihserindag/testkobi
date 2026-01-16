import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from '../api/axios';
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
import autoTable from 'jspdf-autotable';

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

  useEffect(() => {
    fetchContracts();
    fetchFormData();
  }, []);

  const fetchContracts = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('/api/contracts', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setContracts(res.data.data || res.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching contracts:', error);
      setLoading(false);
    }
  };

  const fetchFormData = async () => {
    try {
      const token = localStorage.getItem('token');
      const [custRes, projRes, tempRes] = await Promise.all([
        axios.get('/api/customers', { headers: { Authorization: `Bearer ${token}` } }),
        axios.get('/api/projects', { headers: { Authorization: `Bearer ${token}` } }),
        axios.get('/api/contracts/templates', { headers: { Authorization: `Bearer ${token}` } })
      ]);
      setCustomers(custRes.data.data || custRes.data);
      setProjects(projRes.data.data || projRes.data);
      setTemplates(tempRes.data.data || tempRes.data);
    } catch (error) {
      console.error('Error loading form data:', error);
    }
  };

  const handleCreateContract = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      await axios.post('/api/contracts', formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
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
      const token = localStorage.getItem('token');
      await axios.patch(
        `/api/contracts/${contractId}/status`,
        { status: newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchContracts();
    } catch (error) {
      console.error('Error updating status:', error);
      alert('Durum güncellenemedi');
    }
  };

  const handleTemplateChange = async (templateId) => {
    if (!templateId) return;
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`/api/contracts/templates/${templateId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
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

  if (loading) return <div className="p-8 text-center text-slate-500">Yükleniyor...</div>;

  return (
    <div>
      <PageHeader
        title="Sözleşmeler"
        description="Tüm müşteri sözleşmelerini yönetin"
        icon={FileText}
        actions={
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowTemplateManager(true)}
              className="bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2"
            >
              <FileText size={20} />
              <span className="hidden md:inline">Şablonlar</span>
            </button>
            <button
              onClick={() => setShowCreateModal(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2"
            >
              <Plus size={20} />
              Yeni Sözleşme
            </button>
          </div>
        }
      />

      {/* Contracts List */}
      <div className="space-y-4">
        {contracts.length === 0 ? (
          <div className="bg-white border-2 border-dashed border-slate-200 rounded-xl p-12 text-center">
            <FileText size={48} className="mx-auto mb-4 text-slate-300" />
            <h3 className="text-lg font-semibold text-slate-800 mb-2">Henüz sözleşme yok</h3>
            <p className="text-slate-500 mb-4">İlk sözleşmenizi oluşturarak başlayın</p>
            <button
              onClick={() => setShowCreateModal(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-lg font-medium transition-colors inline-flex items-center gap-2"
            >
              <Plus size={18} />
              Sözleşme Oluştur
            </button>
          </div>
        ) : (
          contracts.map((contract) => {
            const statusInfo = getStatusInfo(contract.status);
            return (
              <div
                key={contract.id}
                className="bg-white border border-slate-200 rounded-xl p-6 hover:shadow-md transition-all"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                      <FileText size={20} />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-slate-800">{contract.name}</h3>
                      <p className="text-sm text-slate-500">
                        {contract.customer?.companyName} ·{' '}
                        {contract.project?.name || 'Proje belirtilmedi'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => navigate(`/contracts/${contract.id}`)}
                      className="text-slate-400 hover:text-blue-600 p-2 transition-colors"
                      title="Detayları görüntüle"
                    >
                      <Eye size={18} />
                    </button>
                    <button
                      onClick={() => handleDownloadPDF(contract)}
                      className="text-slate-400 hover:text-blue-600 p-2 transition-colors"
                      title="PDF indir"
                    >
                      <FileDown size={18} />
                    </button>
                    <button
                      onClick={() => handleStatusChange(contract.id, 'SIGNED')}
                      className="text-slate-400 hover:text-emerald-600 p-2 transition-colors"
                      title="İmzalanmış olarak işaretle"
                    >
                      <CheckCircle size={18} />
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-4 pt-4 border-t border-slate-100">
                  <span
                    className={`px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-2 border ${statusInfo.color}`}
                  >
                    {statusInfo.icon}
                    {statusInfo.label}
                  </span>
                  <span className="text-xs text-slate-400">
                    Oluşturuldu: {formatDate(contract.createdAt)}
                  </span>
                  {contract.signedAt && (
                    <span className="text-xs text-slate-400">
                      İmzalandı: {formatDate(contract.signedAt)}
                    </span>
                  )}
                  {contract.validUntil && (
                    <span className="text-xs text-slate-400">
                      Geçerlilik: {formatDate(contract.validUntil)}
                    </span>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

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
