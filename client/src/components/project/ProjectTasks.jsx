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
            <div className="flex justify-between items-center">
                <h3 className="font-bold text-lg text-slate-800">Proje Görevleri</h3>
                {!isCustomer && (
                    <button
                        onClick={() => setShowTaskModal(true)}
                        className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
                    >
                        <Plus size={18} /> Yeni Görev
                    </button>
                )}
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                {project.tasks.length === 0 ? (
                    <div className="p-12 text-center text-slate-400">Henüz görev eklenmemiş.</div>
                ) : (
                    <div className="divide-y divide-slate-100">
                        {project.tasks.map((task) => (
                            <div
                                key={task.id}
                                className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors group"
                            >
                                <div className="flex items-center gap-4">
                                    <button
                                        onClick={() =>
                                            handleTaskStatusChange(
                                                task.id,
                                                task.status === 'DONE' ? 'TODO' : 'DONE'
                                            )
                                        }
                                        className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${task.status === 'DONE'
                                            ? 'bg-emerald-500 border-emerald-500 text-white'
                                            : 'border-slate-300 text-transparent hover:border-blue-500'
                                            }`}
                                    >
                                        <CheckCircle
                                            size={14}
                                            fill={task.status === 'DONE' ? 'currentColor' : 'none'}
                                        />
                                    </button>
                                    <div>
                                        <p
                                            className={`font-medium ${task.status === 'DONE' ? 'text-slate-400 line-through' : 'text-slate-800'}`}
                                        >
                                            {task.title}
                                        </p>
                                        {task.dueDate && (
                                            <p className="text-xs text-slate-400 flex items-center gap-1 mt-1">
                                                <Calendar size={12} />
                                                {new Date(task.dueDate).toLocaleDateString('tr-TR')}
                                            </p>
                                        )}

                                        {task.assignee && (
                                            <p className="text-xs text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full inline-flex items-center gap-1 mt-1">
                                                <User size={10} />
                                                {task.assignee.name}
                                            </p>
                                        )}
                                    </div>
                                </div>
                                {!isCustomer && (
                                    <button
                                        onClick={() => handleDeleteTask(task.id)}
                                        className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                                    >
                                        <Trash2 size={18} />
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
                                <label className="block text-sm font-medium text-slate-700 mb-1">Görev Başlığı</label>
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
