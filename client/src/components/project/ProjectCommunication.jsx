import React from 'react';
import { Send } from 'lucide-react';

const ProjectCommunication = ({
    project,
    newComment,
    setNewComment,
    handleSendComment
}) => {
    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="lg:col-span-2 space-y-6">
                {/* Comments */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex flex-col h-[600px]">
                    <h3 className="font-bold text-lg text-slate-800 mb-4">Proje Yorumları</h3>

                    <div className="flex-1 space-y-6 mb-6 overflow-y-auto pr-2 custom-scrollbar">
                        {project.comments && project.comments.length > 0 ? (
                            project.comments.map((comment) => (
                                <div key={comment.id} className="flex gap-4 group">
                                    <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold shrink-0 text-sm shadow-sm">
                                        {comment.user.name ? comment.user.name.charAt(0) : '?'}
                                    </div>
                                    <div className="flex-1 bg-slate-50 p-4 rounded-2xl rounded-tl-none border border-slate-100 group-hover:bg-slate-100/50 transition-colors">
                                        <div className="flex justify-between items-center mb-1">
                                            <span className="font-bold text-slate-700 text-sm">
                                                {comment.user.name}
                                            </span>
                                            <span className="text-[10px] text-slate-400 font-medium">
                                                {new Date(comment.createdAt).toLocaleString('tr-TR')}
                                            </span>
                                        </div>
                                        <p className="text-slate-600 text-sm whitespace-pre-wrap leading-relaxed">
                                            {comment.content}
                                        </p>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="flex flex-col items-center justify-center h-full text-slate-400 gap-2">
                                <p>Henüz yorum yapılmamış.</p>
                                <p className="text-xs">İlk yorumu siz yapın!</p>
                            </div>
                        )}
                    </div>

                    <div className="flex gap-2 p-1 bg-slate-50 rounded-2xl border border-slate-100">
                        <input
                            className="flex-1 px-4 py-3 bg-transparent outline-none text-sm"
                            placeholder="Bir yorum yazın..."
                            value={newComment}
                            onChange={(e) => setNewComment(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSendComment()}
                        />
                        <button
                            onClick={handleSendComment}
                            disabled={!newComment.trim()}
                            className="p-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md shadow-blue-200 cursor-pointer hover:scale-105 active:scale-95"
                        >
                            <Send size={18} />
                        </button>
                    </div>
                </div>
            </div>

            <div className="space-y-6">
                {/* Activity Log */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                    <h3 className="font-bold text-lg text-slate-800 mb-4">Aktivite Geçmişi</h3>
                    <div className="space-y-6 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
                        {project.logs && project.logs.length > 0 ? (
                            project.logs.map((log) => (
                                <div
                                    key={log.id}
                                    className="relative pl-6 border-l-2 border-slate-100 pb-6 last:pb-0"
                                >
                                    <div className="absolute -left-[9px] top-1.5 w-4 h-4 rounded-full bg-white border-2 border-blue-500 shadow-sm"></div>
                                    <div>
                                        <p className="text-slate-700 text-sm leading-snug">
                                            <span className="font-bold text-slate-900">{log.user.name}</span>{' '}
                                            <span className="text-slate-400 text-xs font-medium uppercase tracking-wider ml-1">
                                                • {log.entity}
                                            </span>
                                        </p>
                                        <p className="text-sm text-slate-600 mt-1 leading-relaxed">{log.details}</p>
                                        <p className="text-[10px] text-slate-400 mt-2 font-medium">
                                            {new Date(log.createdAt).toLocaleString('tr-TR')}
                                        </p>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="text-center text-slate-400 py-8">Kayıt yok.</div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProjectCommunication;
