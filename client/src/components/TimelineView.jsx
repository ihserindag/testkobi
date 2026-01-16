import React from 'react';
import { CheckCircle2, Circle, Clock, Loader2 } from 'lucide-react';
import { cn } from '../lib/utils';

const TimelineView = ({ steps = [], className }) => {
  if (!steps || steps.length === 0) {
    return (
      <div className="p-8 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200">
        <p className="text-slate-400 text-sm">
          Bu proje için henüz bir zaman çizelgesi oluşturulmamış.
        </p>
      </div>
    );
  }

  return (
    <div className={cn('relative', className)}>
      {/* Desktop View (Horizontal) */}
      <div className="hidden md:block">
        <div className="flex items-center justify-between relative z-10">
          {steps.map((step, index) => {
            const isCompleted = step.status === 'COMPLETED';
            const inProgress = step.status === 'IN_PROGRESS';
            const isPending = step.status === 'PENDING';

            return (
              <div key={step.id} className="flex flex-col items-center flex-1 relative group">
                {/* Connector Line (Right) */}
                {index !== steps.length - 1 && (
                  <div
                    className={cn(
                      'absolute top-5 left-[50%] w-full h-1 z-0 transition-colors duration-500',
                      isCompleted ? 'bg-emerald-500' : 'bg-slate-200'
                    )}
                  />
                )}

                {/* Icon Bubble */}
                <div
                  className={cn(
                    'w-10 h-10 rounded-full flex items-center justify-center border-4 z-10 transition-all duration-300 bg-white',
                    isCompleted
                      ? 'border-emerald-500 text-emerald-600 shadow-emerald-100'
                      : inProgress
                        ? 'border-blue-500 text-blue-600 shadow-blue-100 animate-pulse'
                        : 'border-slate-200 text-slate-300'
                  )}
                >
                  {isCompleted ? (
                    <CheckCircle2 size={20} />
                  ) : inProgress ? (
                    <Loader2 size={20} className="animate-spin" />
                  ) : (
                    <Circle size={20} />
                  )}
                </div>

                {/* Content */}
                <div className="mt-4 text-center px-2">
                  <h4
                    className={cn(
                      'font-bold text-sm transition-colors',
                      isCompleted
                        ? 'text-emerald-700'
                        : inProgress
                          ? 'text-blue-700'
                          : 'text-slate-400'
                    )}
                  >
                    {step.title}
                  </h4>
                  {step.startDate && (
                    <p className="text-[10px] text-slate-400 mt-1">
                      {new Date(step.startDate).toLocaleDateString('tr-TR')}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Mobile View (Vertical) */}
      <div className="md:hidden space-y-0 relative">
        {/* Vertical Line */}
        <div className="absolute top-4 bottom-4 left-5 w-0.5 bg-slate-200 -z-10"></div>

        {steps.map((step, index) => {
          const isCompleted = step.status === 'COMPLETED';
          const inProgress = step.status === 'IN_PROGRESS';

          return (
            <div key={step.id} className="flex gap-4 pb-8 last:pb-0 relative">
              {/* Icon Bubble */}
              <div
                className={cn(
                  'w-10 h-10 rounded-full flex items-center justify-center border-4 z-10 transition-all duration-300 bg-white shrink-0',
                  isCompleted
                    ? 'border-emerald-500 text-emerald-600'
                    : inProgress
                      ? 'border-blue-500 text-blue-600 animate-pulse'
                      : 'border-slate-200 text-slate-300'
                )}
              >
                {isCompleted ? (
                  <CheckCircle2 size={18} />
                ) : inProgress ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : (
                  <Circle size={18} />
                )}
              </div>

              <div className="pt-1">
                <h4
                  className={cn(
                    'font-bold text-sm transition-colors',
                    isCompleted
                      ? 'text-emerald-700'
                      : inProgress
                        ? 'text-blue-700'
                        : 'text-slate-500'
                  )}
                >
                  {step.title}
                </h4>
                {step.description && (
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">{step.description}</p>
                )}
                {(step.startDate || step.endDate) && (
                  <div className="flex items-center gap-2 mt-2">
                    <Clock size={12} className="text-slate-400" />
                    <span className="text-[10px] text-slate-400">
                      {step.startDate
                        ? new Date(step.startDate).toLocaleDateString('tr-TR')
                        : '...'}
                      {' - '}
                      {step.endDate ? new Date(step.endDate).toLocaleDateString('tr-TR') : '...'}
                    </span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default TimelineView;
