import React, { useState, useEffect } from 'react';
import { Menu } from 'lucide-react';
import Sidebar from './Sidebar';
import Breadcrumbs from './Breadcrumbs';
import DailyBriefingButton from './DailyBriefingButton';
import NotificationBell from './NotificationBell';

const Layout = ({ children }) => {
    const [isCollapsed, setIsCollapsed] = useState(false);
    const [isOpen, setIsOpen] = useState(false);

    // Sync collapsed state with screen width
    useEffect(() => {
        const handleResize = () => {
            if (window.innerWidth < 1024) {
                setIsCollapsed(true);
            } else {
                setIsCollapsed(false);
            }
        };

        handleResize(); // Initial check
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    return (
        <div className="flex bg-slate-50 min-h-screen font-sans">
            <Sidebar
                isCollapsed={isCollapsed}
                setIsCollapsed={setIsCollapsed}
                isOpen={isOpen}
                setIsOpen={setIsOpen}
            />

            <main className="flex-1 overflow-x-hidden flex flex-col min-w-0">
                {/* Header Bar */}
                <header className="bg-white border-b border-slate-200 h-16 px-4 md:px-8 flex items-center justify-between sticky top-0 z-30">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => setIsOpen(true)}
                            className="md:hidden p-2 hover:bg-slate-100 rounded-lg text-slate-600 transition-colors"
                        >
                            <Menu size={24} />
                        </button>
                        <div className="hidden sm:block">
                            <Breadcrumbs />
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <DailyBriefingButton />
                        <NotificationBell />
                    </div>
                </header>

                {/* Content Area */}
                <div className="flex-1 p-4 md:p-8">
                    <div className="mx-auto max-w-7xl">
                        {children}
                    </div>
                </div>
            </main>
        </div>
    );
};

export default Layout;
