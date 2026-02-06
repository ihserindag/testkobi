import React from 'react';
import { Send } from 'lucide-react';

const ProjectCommunication = ({ project, newComment, setNewComment, handleSendComment }) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="lg:col-span-2 space-y-6">
        {/* Comments */}
        <div className="premium-card p-10 flex flex-col h-[700px] border-none">
          <div className="mb-8">
            <h3 className="font-display font-black text-slate-800 text-2xl tracking-tighter uppercase">Proje Yorumları</h3>
            <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mt-1">İÇ İLETİŞİM VE İŞBİRLİĞİ PLATFORMU</p>
          </div>

          <div className="flex-1 space-y-6 mb-6 overflow-y-auto pr-2 custom-scrollbar">
            {project.comments && project.comments.length > 0 ? (
              project.comments.map((comment) => (
                <div key={comment.id} className="flex gap-6 group">
                  <div className="w-12 h-12 rounded-radius-component bg-primary/5 flex items-center justify-center text-primary font-display font-black shrink-0 text-sm shadow-inner group-hover:scale-110 transition-transform">
                    {comment.user.name ? comment.user.name.charAt(0).toUpperCase() : '?'}
                  </div>
                  <div className="flex-1 bg-white p-6 rounded-3xl rounded-tl-none border border-slate-100 group-hover:shadow-premium group-hover:border-primary/10 transition-all duration-300">
                    <div className="flex justify-between items-center mb-3">
                      <span className="font-display font-black text-slate-800 text-sm tracking-tight">{comment.user.name}</span>
                      <span className="text-[10px] text-slate-400 font-black uppercase tracking-widest bg-slate-50 px-2 py-0.5 rounded border border-slate-100">
                        {new Date(comment.createdAt).toLocaleString('tr-TR')}
                      </span>
                    </div>
                    <p className="text-slate-500 text-sm font-bold leading-relaxed">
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

          <div className="flex gap-3 p-2 bg-slate-50 rounded-radius-component border-2 border-slate-100 mt-auto shadow-inner group/input focus-within:border-primary/30 focus-within:bg-white transition-all">
            <input
              className="flex-1 px-4 py-3 bg-transparent outline-none text-sm font-bold text-slate-700 placeholder:text-slate-300 placeholder:font-black placeholder:uppercase placeholder:tracking-widest placeholder:text-[10px]"
              placeholder="STRATEJİK BİR YORUM YAŞIN..."
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendComment()}
            />
            <button
              onClick={handleSendComment}
              disabled={!newComment.trim()}
              className="p-4 bg-primary text-white rounded-2xl disabled:opacity-30 disabled:grayscale transition-all shadow-primary-lg active:scale-95 group-hover/input:scale-105"
            >
              <Send size={20} />
            </button>
          </div>
        </div>
      </div>

      <div className="space-y-6">
        {/* Activity Log */}
        <div className="premium-card p-10 border-none">
          <div className="mb-8">
            <h3 className="font-display font-black text-slate-800 text-xl tracking-tighter uppercase">Aktivite Geçmişi</h3>
            <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mt-1">SİSTEMSEL İŞLEM KAYITLARI</p>
          </div>
          <div className="space-y-6 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
            {project.logs && project.logs.length > 0 ? (
              project.logs.map((log) => (
                <div
                  key={log.id}
                  className="relative pl-6 border-l-2 border-slate-100 pb-6 last:pb-0"
                >
                  <div className="absolute -left-[9px] top-1.5 w-4 h-4 rounded-full bg-white border-4 border-primary shadow-sm group-hover:scale-125 transition-transform"></div>
                  <div className="group-hover:translate-x-1 transition-transform">
                    <p className="text-slate-700 text-sm leading-snug">
                      <span className="font-display font-black text-slate-900 tracking-tight">{log.user.name}</span>{' '}
                      <span className="text-primary text-[10px] font-black uppercase tracking-widest ml-1 bg-primary/5 px-2 py-0.5 rounded border border-primary/10">
                        {log.entity}
                      </span>
                    </p>
                    <p className="text-sm font-bold text-slate-500 mt-2 leading-relaxed italic">{log.details}</p>
                    <p className="text-[10px] text-slate-300 mt-3 font-black uppercase tracking-widest">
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
