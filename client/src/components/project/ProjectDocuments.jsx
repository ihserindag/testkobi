import React from 'react';
import { Plus, Link as LinkIcon, File, Trash2, X, Upload } from 'lucide-react';

const ProjectDocuments = ({
  project,
  isCustomer,
  showDocModal,
  setShowDocModal,
  uploadType,
  setUploadType,
  docFile,
  setDocFile,
  docLink,
  setDocLink,
  handleUploadDocument,
  handleDeleteDocument
}) => {
  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h3 className="font-display font-black text-slate-800 text-2xl tracking-tighter uppercase">Proje Dokümanları</h3>
          <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mt-1">DİJİTAL ARŞİV VE DOSYA YÖNETİMİ</p>
        </div>
        {!isCustomer && (
          <button
            onClick={() => setShowDocModal(true)}
            className="premium-button-primary shadow-primary/20"
          >
            <Plus size={18} /> DOKÜMAN EKLE
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {project.documents && project.documents.length > 0 ? (
          project.documents.map((doc) => (
            <div
              key={doc.id}
              className="premium-card p-6 flex flex-col justify-between group hover:shadow-premium transition-all duration-300 border-none"
            >
              <div className="flex items-start gap-4 mb-6">
                <div className="w-12 h-12 bg-primary/5 rounded-radius-component flex items-center justify-center text-primary shadow-inner group-hover:scale-110 transition-transform">
                  {doc.type === 'LINK' ? <LinkIcon size={24} /> : <File size={24} />}
                </div>
                <div className="flex-1 overflow-hidden">
                  <h4 className="font-display font-black text-slate-800 truncate text-lg tracking-tight" title={doc.name}>
                    {doc.name}
                  </h4>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">
                    {new Date(doc.createdAt).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })}
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between pt-4 border-t border-slate-50">
                <a
                  href={doc.url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[10px] font-black text-primary hover:text-primary-dark uppercase tracking-widest flex items-center gap-2 group/link active:scale-95 transition-all"
                >
                  DOKÜMANI GÖR <File size={14} className="group-hover/link:translate-x-1 transition-transform" />
                </a>
                {!isCustomer && (
                  <button
                    onClick={() => handleDeleteDocument(doc.id)}
                    className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all duration-300 opacity-0 group-hover:opacity-100"
                  >
                    <Trash2 size={18} />
                  </button>
                )}
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full p-20 text-center premium-card border-none bg-slate-50/50 shadow-none">
            <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4 text-slate-200 shadow-sm">
              <File size={32} />
            </div>
            <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">Henüz doküman eklenmemiş.</p>
          </div>
        )}
      </div>

      {/* Doc Modal */}
      {showDocModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in duration-200">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="font-bold text-slate-800">Doküman Ekle</h3>
              <button
                onClick={() => setShowDocModal(false)}
                className="text-slate-400 hover:text-slate-600 transition-colors"
              >
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleUploadDocument} className="p-6 space-y-4">
              <div className="flex gap-4 p-1 bg-slate-100 rounded-xl">
                <button
                  type="button"
                  onClick={() => setUploadType('FILE')}
                  className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${uploadType === 'FILE' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500'}`}
                >
                  Dosya
                </button>
                <button
                  type="button"
                  onClick={() => setUploadType('LINK')}
                  className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${uploadType === 'LINK' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500'}`}
                >
                  Link
                </button>
              </div>

              {uploadType === 'FILE' ? (
                <div className="space-y-4">
                  <div className="border-2 border-dashed border-slate-200 rounded-xl p-8 text-center hover:bg-slate-50 transition-colors relative group">
                    <input
                      type="file"
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                      onChange={(e) => setDocFile(e.target.files[0])}
                    />
                    <div className="flex flex-col items-center gap-2 pointer-events-none">
                      <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                        <Upload size={24} />
                      </div>
                      <p className="text-sm font-medium text-slate-600">
                        {docFile ? docFile.name : 'Dosya seçin veya sürükleyin'}
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Başlık</label>
                    <input
                      type="text"
                      required
                      className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                      value={docLink.name}
                      onChange={(e) => setDocLink({ ...docLink, name: e.target.value })}
                      placeholder="Dosya adı..."
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Link (URL)
                    </label>
                    <input
                      type="url"
                      required
                      className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                      value={docLink.link}
                      onChange={(e) => setDocLink({ ...docLink, link: e.target.value })}
                      placeholder="https://..."
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold mt-4 transition-all shadow-lg shadow-blue-200"
              >
                Kaydet
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProjectDocuments;
