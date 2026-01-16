import React from 'react';
import { Inbox, Plus, ArrowLeft } from 'lucide-react';

const EmptyState = ({
  icon = Inbox,
  title = 'Veri bulunamadı',
  description,
  actionText,
  onAction,
  backText = 'Geri Dön',
  onBack
}) => {
  const Icon = icon;

  return (
    <div className="flex flex-col items-center justify-center py-16 px-4">
      <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mb-6">
        <Icon size={40} className="text-slate-400" />
      </div>

      <h3 className="text-xl font-semibold text-slate-900 mb-2">{title}</h3>

      {description && <p className="text-slate-500 text-center max-w-md mb-6">{description}</p>}

      <div className="flex items-center gap-3">
        {onAction && actionText && (
          <button
            onClick={onAction}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-lg font-medium transition-colors flex items-center gap-2"
          >
            <Plus size={18} />
            {actionText}
          </button>
        )}

        {onBack && backText && (
          <button
            onClick={onBack}
            className="text-slate-600 hover:text-slate-800 px-4 py-2.5 rounded-lg font-medium transition-colors flex items-center gap-2"
          >
            <ArrowLeft size={18} />
            {backText}
          </button>
        )}
      </div>
    </div>
  );
};

export default EmptyState;
