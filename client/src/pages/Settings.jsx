import React, { useState } from 'react';
import useAuthStore from '../store/useAuthStore';
import { User, Lock, Bell, Moon, Save, FileText } from 'lucide-react';
import ContractTemplateManager from '../components/ContractTemplateManager';
import UserManagement from '../components/UserManagement';
import { toast } from 'react-hot-toast';

const Settings = () => {
  const { user, updateProfile } = useAuthStore();
  const [activeTab, setActiveTab] = useState('profile');
  const isAdmin = user?.role?.toLowerCase() === 'admin';
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [selectedAvatar, setSelectedAvatar] = useState(user?.avatar || '');

  const avatars = [
    'https://api.dicebear.com/7.x/avataaars/svg?seed=Felix',
    'https://api.dicebear.com/7.x/avataaars/svg?seed=Aria',
    'https://api.dicebear.com/7.x/avataaars/svg?seed=Jack',
    'https://api.dicebear.com/7.x/avataaars/svg?seed=Luna',
    'https://api.dicebear.com/7.x/avataaars/svg?seed=Oliver',
    'https://api.dicebear.com/7.x/avataaars/svg?seed=Zoe'
  ];

  const handleSave = async () => {
    setLoading(true);
    const result = await updateProfile({ name, avatar: selectedAvatar });
    if (result.success) {
      toast.success('Profil başarıyla güncellendi');
    } else {
      toast.error(result.error);
    }
    setLoading(false);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-display font-black text-slate-800 tracking-tighter">Sistem Ayarları</h1>
          <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mt-1">PROFİL, GÜVENLİK VE SİSTEM YÖNETİMİ</p>
        </div>
      </div>

      <div className="premium-card overflow-hidden">
        <div className="flex flex-col md:flex-row min-h-[600px]">
          {/* Sidebar */}
          <div className="w-full md:w-72 bg-slate-50/50 border-r border-slate-100 p-8 space-y-2">
            {[
              { id: 'profile', icon: User, label: 'PROFİL' },
              { id: 'security', icon: Lock, label: 'GÜVENLİK' },
              { id: 'contracts', icon: FileText, label: 'SÖZLEŞME ŞABLONLARI' },
              { id: 'users', icon: User, label: 'KULLANICILAR', adminOnly: true }
            ].map((tab) => {
              if (tab.adminOnly && !isAdmin) return null;
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;

              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center gap-4 px-5 py-4 rounded-radius-component text-[11px] font-black tracking-widest transition-all ${isActive
                    ? 'bg-white text-primary shadow-premium border border-slate-100'
                    : 'text-slate-400 hover:text-slate-600 hover:bg-white/50'
                    }`}
                >
                  <Icon size={18} className={isActive ? 'text-primary' : 'text-slate-300'} />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Content */}
          <div className="flex-1 p-10 bg-white">
            {activeTab === 'profile' && (
              <div className="animate-in fade-in slide-in-from-right-4 duration-500">
                <div className="mb-10">
                  <h2 className="text-2xl font-display font-black text-slate-800 tracking-tighter">Profil Bilgileri</h2>
                  <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mt-1">KİŞİSEL BİLGİLERİNİZİ GÜNCELLEYİN</p>
                </div>

                <div className="space-y-8">
                  <div className="flex flex-col gap-6 mb-12">
                    <div className="flex items-center gap-8">
                      <div className="relative group">
                        <div className="w-28 h-28 rounded-radius-component bg-primary/5 border-2 border-primary/10 flex items-center justify-center text-primary text-4xl font-black shadow-inner overflow-hidden transition-transform duration-500 group-hover:scale-105">
                          {selectedAvatar ? (
                            <img src={selectedAvatar} alt="Avatar" className="w-full h-full object-cover" />
                          ) : (
                            user?.name?.charAt(0) || 'A'
                          )}
                        </div>
                        <div className="absolute -bottom-2 -right-2 bg-white p-2 rounded-lg shadow-premium border border-slate-100 text-slate-400">
                          <User size={16} />
                        </div>
                      </div>
                      <div>
                        <h4 className="text-lg font-black text-slate-800">{user?.name}</h4>
                        <p className="text-sm text-slate-400 font-bold uppercase tracking-wider">{user?.role}</p>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">BİR AVATAR SEÇİN</label>
                      <div className="flex flex-wrap gap-4">
                        {avatars.map((url, index) => (
                          <button
                            key={index}
                            onClick={() => setSelectedAvatar(url)}
                            className={`w-14 h-14 rounded-xl border-2 transition-all overflow-hidden ${selectedAvatar === url ? 'border-primary ring-4 ring-primary/10' : 'border-slate-100 opacity-60 hover:opacity-100'}`}
                          >
                            <img src={url} alt={`Avatar ${index}`} className="w-full h-full object-cover" />
                          </button>
                        ))}
                        <button
                          onClick={() => setSelectedAvatar('')}
                          className={`w-14 h-14 rounded-xl border-2 flex items-center justify-center text-xs font-bold transition-all ${!selectedAvatar ? 'border-primary bg-primary/5 text-primary' : 'border-slate-100 text-slate-400'}`}
                        >
                          İSİM
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-3">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">AD SOYAD</label>
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full px-5 py-4 rounded-radius-component border-2 border-slate-100 focus:border-primary focus:bg-white bg-slate-50/50 outline-none font-bold text-slate-700 transition-all shadow-sm focus:shadow-premium"
                      />
                    </div>
                    <div className="space-y-3">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">E-POSTA ADRESİ</label>
                      <input
                        type="email"
                        value={user?.email || ''}
                        disabled
                        className="w-full px-5 py-4 rounded-radius-component border-2 border-slate-100 bg-slate-50 text-slate-400 font-bold outline-none cursor-not-allowed"
                      />
                    </div>
                  </div>

                  <div className="pt-8 border-t border-slate-50 flex justify-end">
                    <button
                      onClick={handleSave}
                      disabled={loading}
                      className="premium-button-primary px-10 shadow-primary/20 disabled:opacity-50"
                    >
                      {loading ? (
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      ) : (
                        <Save size={20} />
                      )}
                      {loading ? 'KAYDEDİLİYOR...' : 'DEĞİŞİKLİKLERİ KAYDET'}
                    </button>
                  </div>
                </div>
              </div>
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
