import React, { useState } from 'react';
import useAuthStore from '../store/useAuthStore';
import { User, Lock, Bell, Moon, Save, FileText } from 'lucide-react';
import ContractTemplateManager from '../components/ContractTemplateManager';
import UserManagement from '../components/UserManagement';

const Settings = () => {
  const { user } = useAuthStore();
  const [activeTab, setActiveTab] = useState('profile');
  const isAdmin = user?.role?.toLowerCase() === 'admin';
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    currentPassword: '',
    newPassword: ''
  });

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <h1 className="text-3xl font-bold text-slate-800 mb-8">Ayarlar</h1>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-4 min-h-[600px]">
          {/* Sidebar */}
          <div className="bg-slate-50 border-r border-slate-100 p-6 space-y-2 col-span-1">
            <button
              onClick={() => setActiveTab('profile')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${activeTab === 'profile' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:bg-slate-100'}`}
            >
              <User size={20} />
              Profil
            </button>
            <button
              onClick={() => setActiveTab('security')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${activeTab === 'security' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:bg-slate-100'}`}
            >
              <Lock size={20} />
              Güvenlik
            </button>
            <button
              onClick={() => setActiveTab('contracts')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${activeTab === 'contracts' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:bg-slate-100'}`}
            >
              <FileText size={20} />
              Sözleşme Şablonları
            </button>

            {isAdmin && (
              <button
                onClick={() => setActiveTab('users')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${activeTab === 'users' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:bg-slate-100'}`}
              >
                <User size={20} />
                Kullanıcılar
              </button>
            )}
          </div>

          {/* Content */}
          <div className="col-span-3 p-8">
            {activeTab === 'profile' && (
              <>
                <h2 className="text-xl font-bold text-slate-800 mb-6">Profil Bilgileri</h2>
                <div className="space-y-6">
                  <div className="flex items-center gap-6 mb-8">
                    <div className="w-24 h-24 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 text-3xl font-bold">
                      {user?.name?.charAt(0) || 'A'}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Ad Soyad
                      </label>
                      <input
                        type="text"
                        value={formData.name}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        E-posta
                      </label>
                      <input
                        type="email"
                        value={formData.email}
                        disabled
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-500"
                      />
                    </div>
                  </div>
                  <div className="pt-6 border-t border-slate-100 flex justify-end">
                    <button className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold shadow-lg shadow-blue-200 flex items-center gap-2">
                      <Save size={20} />
                      Değişiklikleri Kaydet
                    </button>
                  </div>
                </div>
              </>
            )}

            {activeTab === 'contracts' && <ContractTemplateManager />}

            {activeTab === 'users' && isAdmin && <UserManagement />}

            {activeTab === 'security' && (
              <div className="text-center text-slate-400 py-10">
                Güvenlik ayarları yakında eklenecek.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
