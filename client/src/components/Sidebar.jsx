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
            className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-300 ${isActive ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                } ${isCollapsed ? 'justify-center px-2' : ''}`}
            title={isCollapsed ? text : ''}
        >
            <div className="flex-shrink-0">{icon}</div>
            {!isCollapsed && <span className="font-medium whitespace-nowrap overflow-hidden text-ellipsis">{text}</span>}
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
                    className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-40 md:hidden"
                    onClick={() => setIsOpen(false)}
                />
            )}

            {/* Sidebar Container */}
            <div
                className={`fixed md:static inset-y-0 left-0 z-50 bg-slate-900 text-white flex flex-col transition-all duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
                    } ${isCollapsed ? 'w-20' : 'w-64'}`}
            >
                {/* Header/Logo */}
                <div className="p-6 flex items-center justify-between">
                    {!isCollapsed && (
                        <h1 className="text-xl font-bold bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent truncate pr-2">
                            İpekyolu CRM
                        </h1>
                    )}

                    <button
                        onClick={() => window.innerWidth < 768 ? setIsOpen(false) : setIsCollapsed(!isCollapsed)}
                        className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 transition-colors"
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
                    <div className="px-6 mb-6">
                        <div className="p-3 bg-slate-800 rounded-lg overflow-hidden">
                            <p className="text-sm font-medium text-white truncate">{user?.name}</p>
                            <p className="text-xs text-slate-400 capitalize">{user?.role?.toLowerCase()}</p>
                        </div>
                    </div>
                )}

                {/* Navigation */}
                <nav className="flex-1 px-4 space-y-2 overflow-y-auto custom-scrollbar">
                    {isCustomer(user) ? (
                        <NavLink to="/portal" icon={<LayoutDashboard size={20} />} text="Panel" isCollapsed={isCollapsed} onClick={handleLinkClick} />
                    ) : (
                        <NavLink to="/dashboard" icon={<LayoutDashboard size={20} />} text="Panel" isCollapsed={isCollapsed} onClick={handleLinkClick} />
                    )}

                    {!isCustomer(user) && (
                        <NavLink to="/funnel" icon={<Filter size={20} />} text="Satış Hunisi" isCollapsed={isCollapsed} onClick={handleLinkClick} />
                    )}

                    <NavLink to="/projects" icon={<Briefcase size={20} />} text="Projeler" isCollapsed={isCollapsed} onClick={handleLinkClick} />
                    <NavLink to="/proposals" icon={<FileText size={20} />} text="Teklifler" isCollapsed={isCollapsed} onClick={handleLinkClick} />

                    {!isCustomer(user) && (
                        <NavLink to="/customers" icon={<Users size={20} />} text="Müşteriler" isCollapsed={isCollapsed} onClick={handleLinkClick} />
                    )}

                    {!isCustomer(user) && (
                        <NavLink to="/calendar" icon={<CalendarIcon size={20} />} text="Takvim" isCollapsed={isCollapsed} onClick={handleLinkClick} />
                    )}

                    <NavLink to="/finances" icon={<FileText size={20} />} text="Finans" isCollapsed={isCollapsed} onClick={handleLinkClick} />

                    {isCustomer(user) && (
                        <NavLink to="/messages" icon={<MessageSquare size={20} />} text="Mesajlar" isCollapsed={isCollapsed} onClick={handleLinkClick} />
                    )}

                    {isCustomer(user) && (
                        <NavLink to="/documents" icon={<FileArchive size={20} />} text="Dokümanlar" isCollapsed={isCollapsed} onClick={handleLinkClick} />
                    )}

                    {!isCustomer(user) && (
                        <NavLink to="/messages" icon={<MessageSquare size={20} />} text="Destek Talepleri" isCollapsed={isCollapsed} onClick={handleLinkClick} />
                    )}

                    {!isCustomer(user) && (
                        <NavLink to="/contracts" icon={<FileSignature size={20} />} text="Sözleşmeler" isCollapsed={isCollapsed} onClick={handleLinkClick} />
                    )}
                </nav>

                {/* Footer Actions */}
                <div className="p-4 border-t border-slate-800 space-y-1">
                    {!isCustomer(user) && (
                        <Link
                            to="/settings"
                            onClick={handleLinkClick}
                            className={`flex items-center gap-3 text-slate-400 hover:text-white transition-all p-2 rounded-lg ${isCollapsed ? 'justify-center' : ''}`}
                            title={isCollapsed ? 'Ayarlar' : ''}
                        >
                            <Settings size={20} />
                            {!isCollapsed && <span>Ayarlar</span>}
                        </Link>
                    )}
                    <button
                        onClick={() => {
                            logout();
                            handleLinkClick();
                        }}
                        className={`flex items-center gap-3 text-red-400 hover:text-red-300 transition-all w-full p-2 rounded-lg ${isCollapsed ? 'justify-center' : ''}`}
                        title={isCollapsed ? 'Çıkış Yap' : ''}
                    >
                        <LogOut size={20} />
                        {!isCollapsed && <span>Çıkış Yap</span>}
                    </button>
                </div>
            </div>
        </>
    );
};

export default Sidebar;
