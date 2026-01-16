import React, { useState, useEffect } from 'react';
import axios from '../api/axios';
import { Plus, Trash2, X, FileText } from 'lucide-react';

const ContractTemplateManager = () => {
  const [templates, setTemplates] = useState([]);
  const [view, setView] = useState('list'); // list, create, edit
  const [newTemplate, setNewTemplate] = useState({
    name: '',
    content: ''
  });

  useEffect(() => {
    fetchTemplates();
  }, []);

  const fetchTemplates = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('/api/contracts/templates');
      setTemplates(res.data.data || []);
    } catch (error) {
      console.error(error);
    }
  };

  const handleDeleteTemplate = async (id) => {
    if (!window.confirm('Şablonu silmek istediğinize emin misiniz?')) return;
    try {
      await axios.delete(`/api/contracts/templates/${id}`);
      fetchTemplates();
    } catch (error) {
      alert('Silinemedi');
    }
  };

  const handleCreateTemplate = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/contracts/templates', newTemplate);
      setNewTemplate({ name: '', content: '' });
      setView('list');
      fetchTemplates();
    } catch (error) {
      alert('Oluşturulamadı');
    }
  };

  return (
    <div className="h-full">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-slate-800">Sözleşme Şablonları</h2>
        {view === 'list' && (
          <button
            onClick={() => setView('create')}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium flex items-center gap-2"
          >
            <Plus size={18} /> Yeni Şablon
          </button>
        )}
      </div>

      {view === 'list' ? (
        <div className="space-y-3">
          {templates.length === 0 && (
            <div className="text-center p-8 text-slate-400 border-2 border-dashed border-slate-200 rounded-xl">
              Henüz şablon eklenmemiş.
            </div>
          )}
          {templates.map((t) => (
            <div
              key={t.id}
              className="p-4 bg-white border border-slate-200 rounded-xl shadow-sm hover:shadow-md transition-all flex justify-between items-center"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                  <FileText size={20} />
                </div>
                <h3 className="font-bold text-slate-800">{t.name}</h3>
              </div>
              <button
                onClick={() => handleDeleteTemplate(t.id)}
                className="text-slate-300 hover:text-red-500 p-2"
              >
                <Trash2 size={18} />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <form onSubmit={handleCreateTemplate} className="space-y-6">
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1">Şablon Adı</label>
            <input
              required
              className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
              value={newTemplate.name}
              onChange={(e) => setNewTemplate({ ...newTemplate, name: e.target.value })}
              placeholder="Örn: Hizmet Sözleşmesi - Standart"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1">Sözleşme İçeriği</label>
            <p className="text-xs text-slate-500 mb-2">
              Sözleşme metnini buraya yapıştırın. Markdown formatı desteklenir.
            </p>
            <textarea
              required
              rows={15}
              className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm"
              value={newTemplate.content}
              onChange={(e) => setNewTemplate({ ...newTemplate, content: e.target.value })}
              placeholder="# Hizmet Sözleşmesi..."
            />
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setView('list')}
              className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg"
            >
              İptal
            </button>
            <button
              type="submit"
              className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium"
            >
              Kaydet
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

export default ContractTemplateManager;
