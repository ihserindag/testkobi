import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  ArrowLeft,
  FileText,
  User,
  Building2,
  Calendar,
  CheckCircle,
  Send,
  Clock,
  XCircle,
  Download,
  Edit2,
  FileDown,
  Info,
  Upload,
  History,
  File,
  Trash2
} from 'lucide-react';
import PageHeader from '../components/PageHeader';
import { jsPDF } from 'jspdf';

const ContractDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [contract, setContract] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editedContent, setEditedContent] = useState('');
  const [activeTab, setActiveTab] = useState('overview');
  const [documents, setDocuments] = useState([]);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [contractHistory, setContractHistory] = useState([]);
  const [history, setHistory] = useState([]);

  useEffect(() => {
    fetchContractDetails();
    fetchDocuments();
    fetchContractHistory();
  }, [id]);

  const fetchContractDetails = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`/api/contracts/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const contractData = res.data.data || res.data;
      setContract(contractData);
      setEditedContent(contractData.content);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching contract:', error);
      setError('Sözleşme bulunamadı');
      setLoading(false);
    }
  };

  const fetchDocuments = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`/api/contract-documents/${id}/documents`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setDocuments(res.data.data || res.data);
    } catch (error) {
      console.error('Error fetching documents:', error);
    }
  };

  const fetchContractHistory = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`/api/contract-documents/${id}/history`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const historyData = res.data.data || res.data;
      setHistory(historyData);
      setContractHistory(historyData);
    } catch (error) {
      console.error('Error fetching history:', error);
    }
  };

  const handleUpdateStatus = async (newStatus) => {
    try {
      const token = localStorage.getItem('token');
      await axios.patch(
        `/api/contracts/${id}/status`,
        { status: newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchContractDetails();
    } catch (error) {
      console.error('Error updating status:', error);
      alert('Durum güncellenemedi');
    }
  };

  const handleSaveContent = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.patch(
        `/api/contracts/${id}`,
        { content: editedContent },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setIsEditing(false);
      fetchContractDetails();
    } catch (error) {
      console.error('Error saving content:', error);
      alert('İçerik kaydedilemedi');
    }
  };

  const handleUploadDocument = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    const fileInput = document.getElementById('contract-file');
    if (fileInput.files.length === 0) {
      alert('Dosya seçin');
      return;
    }
    formData.append('file', fileInput.files[0]);
    formData.append('name', fileInput.files[0].name);
    formData.append('type', 'PDF');

    try {
      const token = localStorage.getItem('token');
      await axios.post(`/api/contract-documents/${id}/documents`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });
      setShowUploadModal(false);
      fetchDocuments();
    } catch (error) {
      console.error('Upload error:', error);
      alert('Dosya yüklenemedi');
    }
  };

  const handleDeleteDocument = async (documentId) => {
    if (!window.confirm('Bu dosyayı silmek istediğinize emin misiniz?')) return;
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`/api/contract-documents/documents/${documentId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchDocuments();
    } catch (error) {
      console.error('Delete error:', error);
      alert('Dosya silinemedi');
    }
  };

  const handleCreateRevision = async (reason) => {
    if (
      !window.confirm(
        `Yeni revizyon oluşturmak istediğiniz için emin misiniz?\n\nSebep: ${reason || 'Belirtilmedi'}`
      )
    )
      return;
    try {
      const token = localStorage.getItem('token');
      await axios.post(
        `/api/contract-documents/${id}/revision`,
        { reason },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      fetchContractHistory();
      setShowHistoryModal(false);
    } catch (error) {
      console.error('Revision error:', error);
      alert('Revizyon oluşturulamadı');
    }
  };

  const handleDownloadPDF = async () => {
    alert('PDF indirme özelliği yakında eklenecek.');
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

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('tr-TR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) return <div className="p-8 text-center text-slate-500">Yükleniyor...</div>;

  if (error || !contract) {
    return (
      <div className="p-8 text-center flex flex-col items-center gap-4">
        <Info size={48} className="text-slate-300" />
        <div className="text-red-500 text-lg font-bold">{error || 'Sözleşme bulunamadı'}</div>
        <button
          onClick={() => navigate('/contracts')}
          className="text-blue-600 hover:underline font-medium"
        >
          Listeye Dön
        </button>
      </div>
    );
  }

  const statusInfo = getStatusInfo(contract.status);

  return (
    <div>
      <PageHeader
        title="Sözleşme Detayları"
        description={contract.name}
        icon={FileText}
        actions={
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/contracts')}
              className="text-slate-600 hover:bg-slate-100 px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2"
            >
              <ArrowLeft size={18} />
              Listeye Dön
            </button>
            <button
              onClick={() => setShowHistoryModal(true)}
              className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2"
            >
              <History size={18} />
              Revizyon Geçmişi
            </button>
          </div>
        }
      />

      {/* Tab Navigation */}
      <div className="mb-6">
        <div className="flex gap-4 border-b border-slate-200">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-4 py-3 font-medium text-sm border-b-2 transition-all ${
              activeTab === 'overview'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            Genel Bakış
          </button>
          <button
            onClick={() => setActiveTab('documents')}
            className={`px-4 py-3 font-medium text-sm border-b-2 transition-all ${
              activeTab === 'documents'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            Dokümanlar
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`px-4 py-3 font-medium text-sm border-b-2 transition-all ${
              activeTab === 'history'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            Revizyon Geçmişi
          </button>
        </div>
      </div>

      {/* Overview Tab */}
      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {/* Status Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white border border-slate-200 rounded-xl p-6">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                    <FileText size={20} />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 font-medium">Sözleşme Durumu</p>
                    <p className="text-lg font-bold text-slate-800">{statusInfo.label}</p>
                  </div>
                </div>
                <div
                  className={`inline-flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-bold border ${statusInfo.color}`}
                >
                  {statusInfo.icon}
                  {statusInfo.label}
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-6">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
                    <Building2 size={20} />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 font-medium">Müşteri</p>
                    <p className="text-lg font-bold text-slate-800">
                      {contract.customer?.companyName || '-'}
                    </p>
                    <p className="text-sm text-slate-500">
                      {contract.customer?.contactName || '-'}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Dates */}
            <div className="bg-white border border-slate-200 rounded-xl p-6">
              <h3 className="text-sm font-bold text-slate-700 mb-4 flex items-center gap-2">
                <Calendar size={18} />
                Tarih Bilgileri
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <p className="text-xs text-slate-500 mb-1">Oluşturuldu</p>
                  <p className="text-sm font-medium text-slate-800">
                    {formatDate(contract.createdAt)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 mb-1">İmzalandı</p>
                  <p className="text-sm font-medium text-emerald-600">
                    {formatDate(contract.signedAt)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 mb-1">Revizyon No</p>
                  <p className="text-sm font-medium text-slate-800">v{contract.revision || 1}</p>
                </div>
              </div>
            </div>

            {/* Project Info */}
            {contract.project && (
              <div className="bg-white border border-slate-200 rounded-xl p-6">
                <h3 className="text-sm font-bold text-slate-700 mb-4 flex items-center gap-2">
                  <FileText size={18} />
                  İlişkili Proje
                </h3>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-lg font-bold text-slate-800">{contract.project.name}</p>
                    <p className="text-sm text-slate-500">
                      {contract.project.description || 'Açıklama yok'}
                    </p>
                  </div>
                  <button
                    onClick={() => navigate(`/projects/${contract.project.id}`)}
                    className="text-blue-600 hover:underline font-medium text-sm"
                  >
                    Projeye Git
                  </button>
                </div>
              </div>
            )}

            {/* Contract Content */}
            <div className="bg-white border border-slate-200 rounded-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-bold text-slate-700 flex items-center gap-2">
                  <FileText size={18} />
                  Sözleşme İçeriği
                </h3>
                <div className="flex gap-2">
                  {!isEditing && (
                    <button
                      onClick={handleDownloadPDF}
                      className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-lg font-medium transition-colors flex items-center gap-2"
                    >
                      <FileDown size={18} />
                      PDF
                    </button>
                  )}
                  <button
                    onClick={() => {
                      setIsEditing(!isEditing);
                      if (isEditing) setEditedContent(contract.content);
                    }}
                    className={`px-3 py-2 rounded-lg font-medium transition-colors ${
                      isEditing
                        ? 'bg-amber-100 text-amber-700 hover:bg-amber-200'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    <Edit2 size={18} />
                    {isEditing ? 'Düzenlemeyi Bitir' : 'Düzenle'}
                  </button>
                </div>
              </div>

              {isEditing ? (
                <textarea
                  className="w-full px-4 py-3 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm resize-y min-h-[300px]"
                  value={editedContent}
                  onChange={(e) => setEditedContent(e.target.value)}
                  rows={12}
                />
              ) : (
                <div className="prose prose prose-slate max-w-none">
                  <div className="whitespace-pre-wrap text-slate-700 leading-relaxed p-4 bg-slate-50 rounded-lg">
                    {contract.content || 'İçerik yok'}
                  </div>
                </div>
              )}

              {isEditing && (
                <div className="flex justify-end gap-3 mt-4 pt-4 border-t border-slate-100">
                  <button
                    onClick={() => {
                      setIsEditing(false);
                      setEditedContent(contract.content);
                    }}
                    className="px-5 py-2.5 text-slate-600 hover:bg-slate-100 rounded-lg font-medium transition-colors"
                  >
                    İptal
                  </button>
                  <button
                    onClick={handleSaveContent}
                    className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
                  >
                    Kaydet
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Overview Tab Content Continued */}
          <div className="space-y-6">
            {contract.updatedAt && (
              <div className="bg-white border border-slate-200 rounded-xl p-6">
                <p className="text-xs text-slate-500 mb-1">Güncellendi</p>
                <p className="text-sm font-medium text-slate-800">
                  {formatDate(contract.updatedAt)}
                </p>
              </div>
            )}

            {/* Status Actions */}
            <div className="bg-white border border-slate-200 rounded-xl p-6">
              <h3 className="text-sm font-bold text-slate-700 mb-4">Durum Güncelle</h3>
              <div className="space-y-3">
                {contract.status !== 'DRAFT' && (
                  <button
                    onClick={() => handleUpdateStatus('DRAFT')}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-colors ${
                      contract.status === 'DRAFT'
                        ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                        : 'bg-slate-50 text-slate-700 hover:bg-slate-100'
                    }`}
                    disabled={contract.status === 'DRAFT'}
                  >
                    <FileText size={18} />
                    Taslağa Dön
                  </button>
                )}
                {contract.status !== 'SENT' && (
                  <button
                    onClick={() => handleUpdateStatus('SENT')}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-colors ${
                      contract.status === 'SENT'
                        ? 'bg-blue-100 text-blue-400 cursor-not-allowed'
                        : 'bg-blue-50 text-blue-700 hover:bg-blue-100'
                    }`}
                    disabled={contract.status === 'SENT'}
                  >
                    <Send size={18} />
                    Gönderildi Olarak İşaretle
                  </button>
                )}
                {contract.status !== 'SIGNED' && (
                  <button
                    onClick={() => handleUpdateStatus('SIGNED')}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-colors ${
                      contract.status === 'SIGNED'
                        ? 'bg-emerald-100 text-emerald-400 cursor-not-allowed'
                        : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                    }`}
                    disabled={contract.status === 'SIGNED'}
                  >
                    <CheckCircle size={18} />
                    İmzalandı Olarak İşaretle
                  </button>
                )}
                {contract.status !== 'REJECTED' && (
                  <button
                    onClick={() => handleUpdateStatus('REJECTED')}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-colors ${
                      contract.status === 'REJECTED'
                        ? 'bg-red-100 text-red-400 cursor-not-allowed'
                        : 'bg-red-50 text-red-700 hover:bg-red-100'
                    }`}
                    disabled={contract.status === 'REJECTED'}
                  >
                    <XCircle size={18} />
                    Reddedildi Olarak İşaretle
                  </button>
                )}
              </div>
            </div>

            {/* Invoices */}
            {contract.invoices && contract.invoices.length > 0 && (
              <div className="bg-white border border-slate-200 rounded-xl p-6">
                <h3 className="text-sm font-bold text-slate-700 mb-4 flex items-center gap-2">
                  <FileText size={18} />
                  İlişkili Faturalar
                </h3>
                <div className="space-y-3">
                  {contract.invoices.map((invoice) => (
                    <div key={invoice.id} className="p-4 bg-slate-50 rounded-lg">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-bold text-slate-800">Fatura #{invoice.id}</p>
                          <p className="text-sm text-slate-500">
                            Vade: {formatDate(invoice.dueDate)}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-bold text-slate-800">
                            {new Intl.NumberFormat('tr-TR', {
                              style: 'currency',
                              currency: 'TRY'
                            }).format(invoice.amount)}
                          </p>
                          <span
                            className={`text-xs font-bold px-2 py-1 rounded ${
                              invoice.isPaid
                                ? 'bg-emerald-100 text-emerald-600'
                                : 'bg-amber-100 text-amber-600'
                            }`}
                          >
                            {invoice.isPaid ? 'ÖDENDİ' : 'BEKLENİYOR'}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Documents Tab */}
      {activeTab === 'documents' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <div className="bg-white border border-slate-200 rounded-xl p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-sm font-bold text-slate-700 flex items-center gap-2">
                  <File size={18} />
                  Sözleşme Dokümanları
                </h3>
                <button
                  onClick={() => setShowUploadModal(true)}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2"
                >
                  <Upload size={18} />
                  Yeni Doküman
                </button>
              </div>

              {documents.length === 0 ? (
                <div className="text-center py-12 text-slate-400 border-2 border-dashed border-slate-200 rounded-xl">
                  <File size={48} className="mx-auto mb-4 text-slate-300" />
                  <p>Henüz doküman yüklenmedi</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {documents.map((doc) => (
                    <div
                      key={doc.id}
                      className="p-4 bg-slate-50 rounded-lg hover:bg-slate-100 transition-all group"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-white rounded-lg border border-slate-200">
                            <FileDown size={20} className="text-slate-400" />
                          </div>
                          <div>
                            <p className="font-bold text-slate-800">{doc.name}</p>
                            <p className="text-xs text-slate-500">
                              {doc.type} · {formatDate(doc.createdAt)}
                            </p>
                          </div>
                        </div>
                        <button
                          onClick={() => handleDeleteDocument(doc.id)}
                          className="text-slate-300 hover:text-red-500 p-2 opacity-0 group-hover:opacity-100 transition-all"
                          title="Sil"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Upload Document Modal */}
          {showUploadModal && (
            <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
              <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl animate-in fade-in zoom-in duration-200">
                <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                  <div>
                    <h2 className="text-xl font-bold text-slate-800">Yeni Doküman</h2>
                    <p className="text-sm text-slate-500">Sözleşmeye dosya yükleyin</p>
                  </div>
                  <button
                    onClick={() => setShowUploadModal(false)}
                    className="text-slate-400 hover:text-slate-600"
                  >
                    <X size={24} />
                  </button>
                </div>

                <form onSubmit={handleUploadDocument} className="p-6 space-y-4">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">
                      Dosya Seçin
                    </label>
                    <input
                      id="contract-file"
                      type="file"
                      accept=".pdf,.doc,.docx,.jpg,.png"
                      required
                      className="w-full px-4 py-2.5 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 file:mr-4 file:py-2.5 file:bg-slate-50"
                    />
                  </div>

                  <div className="pt-4 flex justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => setShowUploadModal(false)}
                      className="px-6 py-2.5 text-slate-600 hover:bg-slate-100 rounded-lg font-medium transition-colors"
                    >
                      İptal
                    </button>
                    <button
                      type="submit"
                      className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
                    >
                      Yükle
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {/* History Tab */}
      {activeTab === 'history' && (
        <div className="bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-sm font-bold text-slate-700 flex items-center gap-2">
              <History size={18} />
              Sözleşme Revizyon Geçmişi
            </h3>
            <button
              onClick={handleCreateRevision.bind(null, 'Kullanıcı isteği')}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2"
            >
              <FileText size={18} />
              Yeni Revizyon Oluştur
            </button>
          </div>

          {history.length === 0 ? (
            <div className="text-center py-12 text-slate-400 border-2 border-dashed border-slate-200 rounded-xl">
              <History size={48} className="mx-auto mb-4 text-slate-300" />
              <p>Henüz revizyon yok</p>
            </div>
          ) : (
            <div className="space-y-3">
              {history.map((rev, index) => (
                <div
                  key={rev.id}
                  onClick={() => navigate(`/contracts/${rev.id}`)}
                  className={`p-4 rounded-lg border cursor-pointer transition-all ${
                    rev.id === contract.id
                      ? 'bg-blue-50 border-blue-500 shadow-sm'
                      : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span
                          className={`px-2 py-1 rounded text-xs font-bold ${
                            rev.id === contract.id
                              ? 'bg-blue-600 text-white'
                              : 'bg-slate-600 text-white'
                          }`}
                        >
                          v{rev.revision || 1}
                        </span>
                        <p className="text-lg font-bold text-slate-800">{rev.name}</p>
                      </div>
                      <p className="text-sm text-slate-500">{rev.status}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-slate-500">{formatDate(rev.createdAt)}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ContractDetails;
