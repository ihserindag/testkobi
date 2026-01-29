import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import { Plus, Trash2, X, ListChecks, ArrowRight } from 'lucide-react';

const TemplateManager = ({ onClose }) => {
  const [templates, setTemplates] = useState([]);
  const [view, setView] = useState('list'); // list, create
  const [newTemplate, setNewTemplate] = useState({
    name: '',
    description: '',
    steps: ['']
  });

  /* Edit Mode State */
  const [editingId, setEditingId] = useState(null);

  const fetchTemplates = async () => {
    try {
      const res = await api.get('/api/templates');
      const responseData = res.data.data || res.data;
      setTemplates(Array.isArray(responseData) ? responseData : []);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchTemplates();
  }, []);

  const handleDeleteTemplate = async (id) => {
    if (!window.confirm('Şablonu silmek istediğinize emin misiniz?')) return;
    try {
      await api.delete(`/api/templates/${id}`);
      fetchTemplates();
    } catch (error) {
      console.error(error);
      alert('Silinemedi');
    }
  };

  const handleEditClick = (template) => {
    setNewTemplate({
      name: template.name,
      description: template.description || '',
      steps: template.steps && template.steps.length > 0 ? template.steps.map((s) => s.title) : ['']
    });
    setEditingId(template.id);
    setView('create');
  };

  const handleSaveTemplate = async (e) => {
    e.preventDefault();
    try {
      // Filter empty steps
      const validSteps = newTemplate.steps.filter((s) => s.trim() !== '');
      if (validSteps.length === 0) {
        alert('En az bir adım girmelisiniz.');
        return;
      }

      const payload = {
        ...newTemplate,
        steps: validSteps
      };

      if (editingId) {
        // Update existing
        await api.put(`/api/templates/${editingId}`, payload);
      } else {
        // Create new
        await api.post('/api/templates', payload);
      }

      setNewTemplate({ name: '', description: '', steps: [''] });
      setEditingId(null);
      setView('list');
      fetchTemplates();
    } catch (error) {
      console.error(error);
      alert(editingId ? 'Güncellenemedi' : 'Oluşturulamadı');
    }
  };

  const handleStepChange = (index, value) => {
    const updatedSteps = [...newTemplate.steps];
    updatedSteps[index] = value;
    setNewTemplate({ ...newTemplate, steps: updatedSteps });
  };

  const addStepField = () => {
    setNewTemplate({ ...newTemplate, steps: [...newTemplate.steps, ''] });
  };

  const removeStepField = (index) => {
    if (newTemplate.steps.length === 1) return;
    const updatedSteps = newTemplate.steps.filter((_, i) => i !== index);
    setNewTemplate({ ...newTemplate, steps: updatedSteps });
  };

  const handleCancel = () => {
    setNewTemplate({ name: '', description: '', steps: [''] });
    setEditingId(null);
    setView('list');
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-2xl h-[600px] shadow-2xl animate-in fade-in zoom-in duration-200 flex flex-col">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50 rounded-t-2xl">
          <div>
            <h2 className="text-xl font-bold text-slate-800">Proje Şablonları</h2>
            <p className="text-sm text-slate-500">Hazır iş akışlarını yönetin</p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 transition-colors bg-white p-2 rounded-full shadow-sm border border-slate-100"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-hidden flex flex-col">
          {view === 'list' ? (
            <div className="flex-1 flex flex-col p-6 overflow-hidden">
              <div className="flex justify-between items-center mb-6">
                <span className="font-bold text-slate-700 bg-slate-100 px-3 py-1 rounded-full text-xs">
                  {templates.length} Şablon
                </span>
                <button
                  onClick={() => {
                    setEditingId(null);
                    setNewTemplate({ name: '', description: '', steps: [''] });
                    setView('create');
                  }}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2 text-sm"
                >
                  <Plus size={16} /> Yeni Şablon
                </button>
              </div>

              <div className="flex-1 overflow-y-auto space-y-3 pr-2">
                {templates.length === 0 && (
                  <div className="text-center py-20 text-slate-400 bg-slate-50 rounded-xl border-2 border-dashed border-slate-200">
                    <ListChecks size={48} className="mx-auto mb-3 opacity-50" />
                    <p>Henüz şablon bulunmuyor</p>
                  </div>
                )}
                {templates.map((template) => (
                  <div
                    key={template.id}
                    className="p-4 border border-slate-200 rounded-xl hover:border-blue-300 hover:shadow-md transition-all group bg-white"
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <h3 className="font-bold text-slate-800">{template.name}</h3>
                          <button
                            onClick={() => handleEditClick(template)}
                            className="p-1 text-slate-400 hover:text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity"
                            title="Düzenle"
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="14"
                              height="14"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              className="lucide lucide-pencil"
                            >
                              <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
                              <path d="m15 5 4 4" />
                            </svg>
                          </button>
                        </div>
                        <p className="text-sm text-slate-500 mt-1">
                          {template.description || 'Açıklama yok'}
                        </p>
                        <div className="mt-3 flex gap-2 flex-wrap">
                          {(template.steps || []).slice(0, 3).map((s, i) => (
                            <span
                              key={i}
                              className="text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded-md flex items-center gap-1"
                            >
                              <span className="w-4 h-4 rounded-full bg-white border border-slate-200 flex items-center justify-center text-[9px] font-bold">
                                {i + 1}
                              </span>
                              {s.title}
                            </span>
                          ))}
                          {(template.steps || []).length > 3 && (
                            <span className="text-xs text-slate-400 px-2 py-1">
                              + {template.steps.length - 3} adım daha
                            </span>
                          )}
                        </div>
                      </div>
                      <button
                        onClick={() => handleDeleteTemplate(template.id)}
                        className="text-slate-300 hover:text-red-500 p-2 opacity-0 group-hover:opacity-100 transition-all"
                        title="Sil"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto p-6">
              <form onSubmit={handleSaveTemplate} className="space-y-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-1">
                      Şablon Adı
                    </label>
                    <input
                      required
                      className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Örn: Web Sitesi Geliştirme"
                      value={newTemplate.name}
                      onChange={(e) => setNewTemplate({ ...newTemplate, name: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-1">Açıklama</label>
                    <textarea
                      rows={2}
                      className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Bu şablon neleri içeriyor?"
                      value={newTemplate.description}
                      onChange={(e) =>
                        setNewTemplate({ ...newTemplate, description: e.target.value })
                      }
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-3">
                    <label className="block text-sm font-bold text-slate-700">İş Adımları</label>
                    <button
                      type="button"
                      onClick={addStepField}
                      className="text-blue-600 hover:text-blue-700 text-sm font-medium flex items-center gap-1"
                    >
                      <Plus size={16} /> Adım Ekle
                    </button>
                  </div>
                  <div className="space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
                    {newTemplate.steps.map((step, index) => (
                      <div key={index} className="flex gap-3">
                        <div className="flex-none w-8 h-10 flex items-center justify-center bg-white rounded-lg border border-slate-200 font-bold text-slate-400 text-sm">
                          {index + 1}
                        </div>
                        <input
                          required
                          className="flex-1 px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                          placeholder={`Adım ${index + 1}`}
                          value={step}
                          onChange={(e) => handleStepChange(index, e.target.value)}
                        />
                        {newTemplate.steps.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeStepField(index)}
                            className="text-slate-400 hover:text-red-500 px-2"
                          >
                            <Trash2 size={18} />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={handleCancel}
                    className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-medium"
                  >
                    İptal
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium shadow-sm hover:shadow-md transition-all flex items-center gap-2"
                  >
                    {editingId ? 'Güncelle' : 'Şablonu Kaydet'} <ArrowRight size={16} />
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TemplateManager;
