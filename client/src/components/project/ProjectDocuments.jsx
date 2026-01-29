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
            <div className="flex justify-between items-center">
                <h3 className="font-bold text-lg text-slate-800">Proje Dokümanları</h3>
                {!isCustomer && (
                    <button
                        onClick={() => setShowDocModal(true)}
                        className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
                    >
                        <Plus size={18} /> Doküman Ekle
                    </button>
                )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {project.documents && project.documents.length > 0 ? (
                    project.documents.map((doc) => (
                        <div
                            key={doc.id}
                            className="bg-white p-4 rounded-xl border border-slate-200 hover:shadow-md transition-all group flex flex-col justify-between"
                        >
                            <div className="flex items-start gap-4 mb-4">
                                <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center text-slate-500">
                                    {doc.type === 'LINK' ? <LinkIcon size={20} /> : <File size={20} />}
                                </div>
                                <div className="flex-1 overflow-hidden">
                                    <h4 className="font-bold text-slate-800 truncate" title={doc.name}>
                                        {doc.name}
                                    </h4>
                                    <p className="text-xs text-slate-400 mt-1">
                                        {new Date(doc.createdAt).toLocaleDateString()}
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center justify-between pt-4 border-t border-slate-50">
                                <a
                                    href={doc.url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="text-sm font-medium text-blue-600 hover:text-blue-700 hover:underline"
                                >
                                    Görüntüle
                                </a>
                                {!isCustomer && (
                                    <button
                                        onClick={() => handleDeleteDocument(doc.id)}
                                        className="text-slate-400 hover:text-red-500 transition-colors"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                )}
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="col-span-full p-12 text-center text-slate-400 bg-white rounded-2xl border border-dashed border-slate-200">
                        Henüz doküman eklenmemiş.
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
                                        <label className="block text-sm font-medium text-slate-700 mb-1">Link (URL)</label>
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
