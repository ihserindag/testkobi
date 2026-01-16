import React from 'react';
import { FileArchive, Download, FileText, FileSignature, Calendar, File } from 'lucide-react';

const CustomerDocuments = () => {
  const documents = [
    {
      id: 1,
      name: 'Website Projesi Sözleşmesi',
      type: 'contract',
      date: '2024-01-05',
      size: '2.4 MB'
    },
    {
      id: 2,
      name: 'Web Sitesi Teklif Revize',
      type: 'proposal',
      date: '2024-01-03',
      size: '1.8 MB'
    },
    { id: 3, name: 'Fatura #FTR-001', type: 'invoice', date: '2024-01-10', size: '456 KB' },
    {
      id: 4,
      name: 'Proje Dokümantasyon v1.0',
      type: 'document',
      date: '2024-01-08',
      size: '5.2 MB'
    },
    { id: 5, name: 'Logo Vektör Dosyaları', type: 'file', date: '2024-01-12', size: '12.3 MB' }
  ];

  const getIcon = (type) => {
    switch (type) {
      case 'contract':
        return <FileSignature className="text-violet-600" size={20} />;
      case 'proposal':
        return <FileText className="text-blue-600" size={20} />;
      case 'invoice':
        return <FileText className="text-emerald-600" size={20} />;
      case 'document':
        return <FileArchive className="text-amber-600" size={20} />;
      default:
        return <File className="text-slate-600" size={20} />;
    }
  };

  const getTypeLabel = (type) => {
    switch (type) {
      case 'contract':
        return 'Sözleşme';
      case 'proposal':
        return 'Teklif';
      case 'invoice':
        return 'Fatura';
      case 'document':
        return 'Dokümantasyon';
      default:
        return 'Dosya';
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
        <h2 className="text-2xl font-bold text-slate-800 mb-2">Doküman Arşivi</h2>
        <p className="text-slate-600">
          Projelerinizle ilgili tüm sözleşme, teklif ve dokümanlara buradan erişebilirsiniz.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-4">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-violet-100 text-violet-600 rounded-lg">
              <FileSignature size={20} />
            </div>
            <div>
              <p className="font-bold text-slate-800">Sözleşmeler</p>
              <p className="text-xs text-slate-500">1 belge</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-4">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-blue-100 text-blue-600 rounded-lg">
              <FileText size={20} />
            </div>
            <div>
              <p className="font-bold text-slate-800">Teklifler</p>
              <p className="text-xs text-slate-500">1 belge</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-4">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-emerald-100 text-emerald-600 rounded-lg">
              <FileText size={20} />
            </div>
            <div>
              <p className="font-bold text-slate-800">Faturalar</p>
              <p className="text-xs text-slate-500">1 belge</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-4">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-amber-100 text-amber-600 rounded-lg">
              <FileArchive size={20} />
            </div>
            <div>
              <p className="font-bold text-slate-800">Diğer</p>
              <p className="text-xs text-slate-500">3 belge</p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-4 bg-slate-50 border-b border-slate-100">
          <h3 className="font-bold text-slate-800">Tüm Dokümanlar</h3>
        </div>
        <div className="divide-y divide-slate-100">
          {documents.map((doc) => (
            <div key={doc.id} className="p-4 hover:bg-slate-50 transition-colors">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-slate-100 rounded-lg">{getIcon(doc.type)}</div>
                  <div>
                    <p className="font-medium text-slate-800">{doc.name}</p>
                    <div className="flex items-center gap-3 mt-1 text-sm text-slate-500">
                      <span className="flex items-center gap-1">
                        <File size={12} />
                        {getTypeLabel(doc.type)}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar size={12} />
                        {new Date(doc.date).toLocaleDateString('tr-TR')}
                      </span>
                      <span>{doc.size}</span>
                    </div>
                  </div>
                </div>
                <button className="p-2 hover:bg-slate-100 rounded-lg transition-colors text-slate-600 hover:text-blue-600">
                  <Download size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CustomerDocuments;
