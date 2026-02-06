import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Briefcase,
  Users,
  LayoutDashboard,
  FileText,
  Settings,
  LogOut,
  Filter,
  FileSignature,
  MessageSquare,
  FileArchive,
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  X
} from 'lucide-react';
import useAuthStore from '../store/useAuthStore';

// Helper for safe role check
const isCustomer = (user) => user?.role?.toLowerCase() === 'customer';

const NavLink = ({ to, icon, text, isCollapsed, onClick }) => {
  const location = useLocation();
  const isActive =
    location.pathname === to ||
    (to === '/finances' && location.pathname.startsWith('/finances')) ||
    (to === '/projects' && location.pathname.startsWith('/projects')) ||
    (to === '/customers' && location.pathname.startsWith('/customers')) ||
    (to === '/contracts' && location.pathname.startsWith('/contracts'));

  return (
    <Link
      to={to}
      onClick={onClick}
      className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 relative group ${isActive
        ? 'bg-primary text-white shadow-lg shadow-primary/25'
        : 'text-slate-400 hover:bg-slate-800/50 hover:text-white'
        } ${isCollapsed ? 'justify-center px-0 w-12 mx-auto' : ''}`}
      title={isCollapsed ? text : ''}
    >
      <div className={`transition-transform duration-300 ${isActive ? 'scale-110' : 'group-hover:scale-110'}`}>
        {icon}
      </div>
      {!isCollapsed && (
        <span className="font-semibold tracking-tight whitespace-nowrap overflow-hidden text-ellipsis">{text}</span>
      )}
      {isActive && !isCollapsed && (
        <div className="absolute right-3 w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
      )}
    </Link>
  );
};

const Sidebar = ({ isCollapsed, setIsCollapsed, isOpen, setIsOpen }) => {
  const { logout, user } = useAuthStore();

  const handleLinkClick = () => {
    if (window.innerWidth < 768) {
      setIsOpen(false);
    }
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-40 md:hidden animate-in fade-in duration-300"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar Container */}
      <div
        className={`fixed md:static inset-y-0 left-0 z-50 bg-slate-900 text-white flex flex-col transition-all duration-500 ease-out border-r border-white/5 ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
          } ${isCollapsed ? 'w-20' : 'w-72'}`}
      >
        {/* Header/Logo */}
        <div className="p-6 flex items-center justify-between mb-2">
          {!isCollapsed && (
            <div className="flex items-center gap-3 animate-in fade-in slide-in-from-left-2 transition-all">
              <div className="w-8 h-8 bg-gradient-to-tr from-primary to-emerald-400 rounded-lg flex items-center justify-center font-display font-black text-white text-xl shadow-lg shadow-primary/20">
                İ
              </div>
              <h1 className="text-xl font-display font-black tracking-tighter">
                İpekyolu<span className="text-primary italic">CRM</span>
              </h1>
            </div>
          )}

          <button
            onClick={() =>
              window.innerWidth < 768 ? setIsOpen(false) : setIsCollapsed(!isCollapsed)
            }
            className={`p-2 hover:bg-slate-800 rounded-xl text-slate-400 transition-all border border-white/5 ${isCollapsed ? 'mx-auto' : ''}`}
          >
            {window.innerWidth < 768 ? (
              <X size={20} />
            ) : isCollapsed ? (
              <ChevronRight size={20} />
            ) : (
              <ChevronLeft size={20} />
            )}
          </button>
        </div>

        {/* User Profile Info */}
        {!isCollapsed && (
          <div className="px-6 mb-8 mt-2">
            <div className="p-4 bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl border border-white/5 shadow-inner group">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center text-primary font-bold border-2 border-primary/20 group-hover:border-primary/50 transition-all overflow-hidden">
                  {user?.avatar ? (
                    <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                  ) : (
                    user?.name?.charAt(0).toUpperCase() || 'U'
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-white truncate leading-tight">{user?.name}</p>
                  <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest mt-0.5">
                    {user?.role?.toLowerCase() || 'Kullanıcı'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Navigation */}
        <nav className="flex-1 px-4 space-y-1.5 overflow-y-auto custom-scrollbar">
          {isCustomer(user) ? (
            <NavLink
              to="/portal"
              icon={<LayoutDashboard size={22} />}
              text="Panel"
              isCollapsed={isCollapsed}
              onClick={handleLinkClick}
            />
          ) : (
            <NavLink
              to="/"
              icon={<LayoutDashboard size={22} />}
              text="Panel"
              isCollapsed={isCollapsed}
              onClick={handleLinkClick}
            />
          )}

          {!isCustomer(user) && (
            <NavLink
              to="/funnel"
              icon={<Filter size={22} />}
              text="Satış Hunisi"
              isCollapsed={isCollapsed}
              onClick={handleLinkClick}
            />
          )}

          <NavLink
            to="/projects"
            icon={<Briefcase size={22} />}
            text="Projeler"
            isCollapsed={isCollapsed}
            onClick={handleLinkClick}
          />
          <NavLink
            to="/proposals"
            icon={<FileText size={22} />}
            text="Teklifler"
            isCollapsed={isCollapsed}
            onClick={handleLinkClick}
          />

          {!isCustomer(user) && (
            <NavLink
              to="/customers"
              icon={<Users size={22} />}
              text="Müşteriler"
              isCollapsed={isCollapsed}
              onClick={handleLinkClick}
            />
          )}

          {!isCustomer(user) && (
            <NavLink
              to="/calendar"
              icon={<CalendarIcon size={22} />}
              text="Takvim"
              isCollapsed={isCollapsed}
              onClick={handleLinkClick}
            />
          )}

          <NavLink
            to="/finances"
            icon={<FileText size={22} />}
            text="Finans"
            isCollapsed={isCollapsed}
            onClick={handleLinkClick}
          />

          {isCustomer(user) && (
            <NavLink
              to="/messages"
              icon={<MessageSquare size={22} />}
              text="Mesajlar"
              isCollapsed={isCollapsed}
              onClick={handleLinkClick}
            />
          )}

          {isCustomer(user) && (
            <NavLink
              to="/documents"
              icon={<FileArchive size={22} />}
              text="Dokümanlar"
              isCollapsed={isCollapsed}
              onClick={handleLinkClick}
            />
          )}

          {!isCustomer(user) && (
            <NavLink
              to="/messages"
              icon={<MessageSquare size={22} />}
              text="Destek Talepleri"
              isCollapsed={isCollapsed}
              onClick={handleLinkClick}
            />
          )}

          {!isCustomer(user) && (
            <NavLink
              to="/contracts"
              icon={<FileSignature size={22} />}
              text="Sözleşmeler"
              isCollapsed={isCollapsed}
              onClick={handleLinkClick}
            />
          )}
        </nav>

        {/* Footer Actions */}
        <div className="p-4 border-t border-white/5 space-y-1 bg-slate-900/50">
          {!isCustomer(user) && (
            <Link
              to="/settings"
              onClick={handleLinkClick}
              className={`flex items-center gap-3 text-slate-500 hover:text-white transition-all p-3 rounded-xl hover:bg-slate-800/50 ${isCollapsed ? 'justify-center mx-auto w-12' : ''
                }`}
              title={isCollapsed ? 'Ayarlar' : ''}
            >
              <Settings size={20} />
              {!isCollapsed && <span className="font-semibold text-sm">Ayarlar</span>}
            </Link>
          )}
          <button
            onClick={() => {
              logout();
              handleLinkClick();
            }}
            className={`flex items-center gap-3 text-red-400/80 hover:text-red-400 transition-all w-full p-3 rounded-xl hover:bg-red-500/10 ${isCollapsed ? 'justify-center mx-auto w-12' : ''
              }`}
            title={isCollapsed ? 'Çıkış Yap' : ''}
          >
            <LogOut size={20} />
            {!isCollapsed && <span className="font-semibold text-sm">Çıkış Yap</span>}
          </button>
        </div>
      </div>
    </>
  );
};

export default Sidebar;
