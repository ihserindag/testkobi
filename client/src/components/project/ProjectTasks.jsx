import React from 'react';
import { ListTodo, Plus, CheckCircle, Calendar, User, Trash2, X } from 'lucide-react';

const ProjectTasks = ({
  project,
  isCustomer,
  showTaskModal,
  setShowTaskModal,
  newTask,
  setNewTask,
  users,
  handleCreateTask,
  handleTaskStatusChange,
  handleDeleteTask
}) => {
  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h3 className="font-display font-black text-slate-800 text-2xl tracking-tighter uppercase">Proje Görevleri</h3>
          <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mt-1">OPERASYONEL İŞ LİSTESİ VE SORUMLULUKLAR</p>
        </div>
        {!isCustomer && (
          <button
            onClick={() => setShowTaskModal(true)}
            className="premium-button-primary shadow-primary/20"
          >
            <Plus size={18} /> YENİ GÖREV
          </button>
        )}
      </div>

      <div className="premium-card overflow-hidden border-none shadow-premium/5">
        {project.tasks.length === 0 ? (
          <div className="p-16 text-center">
            <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300">
              <ListTodo size={32} />
            </div>
            <p className="text-slate-400 font-bold text-sm">Henüz görev eklenmemiş.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-50">
            {project.tasks.map((task) => (
              <div
                key={task.id}
                className="p-6 flex items-center justify-between hover:bg-slate-50/50 transition-all duration-300 group"
              >
                <div className="flex items-center gap-6">
                  <button
                    onClick={() =>
                      handleTaskStatusChange(task.id, task.status === 'DONE' ? 'TODO' : 'DONE')
                    }
                    className={`w-7 h-7 rounded-radius-component border-2 flex items-center justify-center transition-all duration-300 ${task.status === 'DONE'
                        ? 'bg-emerald-500 border-emerald-500 text-white shadow-lg shadow-emerald-200'
                        : 'bg-white border-slate-100 text-transparent hover:border-primary/50'
                      }`}
                  >
                    <CheckCircle
                      size={16}
                      fill={task.status === 'DONE' ? 'currentColor' : 'none'}
                    />
                  </button>
                  <div>
                    <p
                      className={`font-display font-black text-lg tracking-tight transition-colors ${task.status === 'DONE' ? 'text-slate-300 line-through decoration-emerald-500/30' : 'text-slate-800 group-hover:text-primary'}`}
                    >
                      {task.title}
                    </p>
                    <div className="flex items-center gap-4 mt-1.5">
                      {task.dueDate && (
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5 bg-slate-50 px-2 py-0.5 rounded border border-slate-100">
                          <Calendar size={12} className="text-slate-300" />
                          {new Date(task.dueDate).toLocaleDateString('tr-TR')}
                        </p>
                      )}

                      {task.assignee && (
                        <p className="text-[10px] font-black text-primary uppercase tracking-widest flex items-center gap-1.5 bg-primary/5 px-2 py-0.5 rounded-full border border-primary/10">
                          <User size={12} />
                          {task.assignee.name}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
                {!isCustomer && (
                  <button
                    onClick={() => handleDeleteTask(task.id)}
                    className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all duration-300 opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0"
                    title="Sil"
                  >
                    <Trash2 size={20} />
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Task Modal */}
      {showTaskModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in duration-200">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="font-bold text-slate-800">Yeni Görev</h3>
              <button
                onClick={() => setShowTaskModal(false)}
                className="text-slate-400 hover:text-slate-600 transition-colors"
              >
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleCreateTask} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Görev Başlığı
                </label>
                <input
                  type="text"
                  required
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                  value={newTask.title}
                  onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                  placeholder="Yapılacak iş..."
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Son Tarih</label>
                  <input
                    type="date"
                    className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                    value={newTask.dueDate}
                    onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Sorumlu</label>
                  <select
                    className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                    value={newTask.assigneeId}
                    onChange={(e) => setNewTask({ ...newTask, assigneeId: e.target.value })}
                  >
                    <option value="">Seçiniz...</option>
                    {users.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <button
                type="submit"
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold mt-4 transition-all shadow-lg shadow-blue-200"
              >
                Görevi Oluştur
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProjectTasks;
