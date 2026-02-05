import React, { useState } from 'react';
import { Sun } from 'lucide-react';
import useAuthStore from '../store/useAuthStore';
import DailyBriefingModal from './DailyBriefingModal';

const DailyBriefingButton = () => {
    const [isOpen, setIsOpen] = useState(false);
    const { user } = useAuthStore();

    return (
        <>
            <button
                onClick={() => setIsOpen(true)}
                className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:shadow-lg transition-all animate-in fade-in zoom-in"
            >
                <Sun size={16} className="text-yellow-300" />
                <span className="hidden sm:inline">Günlük Brifing</span>
            </button>

            {isOpen && <DailyBriefingModal onClose={() => setIsOpen(false)} userName={user?.name} />}
        </>
    );
};

export default DailyBriefingButton;
