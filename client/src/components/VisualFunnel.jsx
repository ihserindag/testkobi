import React from 'react';
import { ArrowRight, TrendingDown } from 'lucide-react';

const FunnelSegment3D = ({
  topWidth,
  bottomWidth,
  height,
  colorName,
  label,
  count,
  percentage,
  description,
  dropout,
  isLast,
  index,
  mode = 'full'
}) => {
  // 3D parameters
  const curveHeight = 12; // Reduced slightly to flatten the stacking look

  // Width calculations relative to 100% SVG width (centered at 50)
  const halfTop = topWidth / 2;
  const halfBottom = bottomWidth / 2;

  // Gradient ID unique to index
  const gradId = `grad-${index}`;

  const colors = {
    emerald: { main: '#10b981', light: '#34d399', dark: '#047857', top: '#6ee7b7' },
    violet: { main: '#8b5cf6', light: '#a78bfa', dark: '#5b21b6', top: '#c4b5fd' },
    amber: { main: '#f59e0b', light: '#fbbf24', dark: '#b45309', top: '#fcd34d' },
    blue: { main: '#3b82f6', light: '#60a5fa', dark: '#1e40af', top: '#93c5fd' },
    slate: { main: '#475569', light: '#64748b', dark: '#1e293b', top: '#94a3b8' }
  };

  const palette = colors[colorName] || colors['emerald'];

  const pathCommands = [
    `M ${50 - halfTop},0`,
    `L ${50 - halfBottom},${height}`,
    `A ${halfBottom} ${curveHeight / 2} 0 0 0 ${50 + halfBottom},${height}`,
    `L ${50 + halfTop},0`,
    `A ${halfTop} ${curveHeight / 2} 0 0 1 ${50 - halfTop},0`
  ].join(' ');

  return (
    // KEY ADJUSTMENT: mb reduced from -24px to -14px.
    // This reduces the overlap significantly, giving more breathing room.
    <div
      className="flex items-center w-full justify-center xl:gap-8 lg:gap-4 gap-2 h-24 md:h-28 mb-[-4px] md:mb-[-8px] relative"
      style={{ zIndex: 10 - index }}
    >
      {/* Left Side: Percentage & Label */}
      <div
        className={`${mode === 'compact' ? 'hidden' : 'hidden xl:flex'} flex-1 text-right items-center justify-end gap-4 transition-transform duration-300`}
      >
        <div className="bg-white shadow-md rounded-2xl py-2 px-3 border border-slate-100 min-w-[70px]">
          <span className="block font-black text-lg text-center" style={{ color: palette.dark }}>
            %{percentage}
          </span>
          <span className="block text-[8px] text-center font-bold text-slate-400 uppercase tracking-wider mt-0.5">
            Dönüşüm
          </span>
        </div>
      </div>

      {/* Center: 3D SVG */}
      <div className="w-[450px] h-full relative flex justify-center filter drop-shadow-xl hover:scale-105 transition-transform duration-300">
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="w-full h-full overflow-visible"
        >
          <defs>
            <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={palette.dark} />
              <stop offset="50%" stopColor={palette.light} />
              <stop offset="100%" stopColor={palette.dark} />
            </linearGradient>
          </defs>

          {/* Main Body */}
          <path d={pathCommands} fill={`url(#${gradId})`} stroke={palette.dark} strokeWidth="0.2" />

          {/* Top Surface (Lid) */}
          <ellipse
            cx="50"
            cy="0"
            rx={halfTop}
            ry={curveHeight / 2}
            fill={palette.top}
            className="opacity-90"
          />

          {/* Inner Shadow / Glare on Lid */}
          <ellipse
            cx="50"
            cy="0"
            rx={halfTop * 0.9}
            ry={(curveHeight / 2) * 0.9}
            fill="none"
            stroke="white"
            strokeOpacity="0.4"
            strokeWidth="0.5"
          />

          {/* Glossy Reflection Overlay */}
          <path
            d={`M ${50 - halfTop * 0.6},0 Q 50,${height / 2} ${50 - halfBottom * 0.6},${height}`}
            stroke="white"
            strokeWidth="10"
            strokeOpacity="0.1"
            fill="none"
            style={{ mixBlendMode: 'overlay' }}
          />
        </svg>

        {/* Content Overlay */}
        {/* ADJUSTMENT: pt-4 pushes the text down a bit to avoid the top rim overlap */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-white pt-4 pointer-events-none text-shadow-md z-30">
          <span className="font-extrabold text-lg tracking-wide drop-shadow-sm leading-tight text-center">
            {label}
          </span>
          <span className="text-[10px] font-bold bg-black/20 px-3 py-0.5 rounded-full backdrop-blur-sm mt-1">
            {count} Adet
          </span>
        </div>
      </div>

      {/* Right Side: Dropout & Result */}
      <div
        className={`${mode === 'compact' ? 'hidden' : 'hidden xl:flex'} flex-1 items-center gap-3 transition-transform duration-300`}
      >
        {!isLast && (
          <div className="flex items-center gap-2 opacity-60 hover:opacity-100 transition-opacity pl-4">
            <div className="h-[1px] w-8 bg-slate-300"></div>
            <div className="flex flex-col">
              <span className="text-xs text-slate-500 font-bold whitespace-nowrap">
                {dropout} Kayıp
              </span>
              <span className="text-[10px] text-slate-500 font-semibold">Analiz Ediliyor</span>
            </div>
          </div>
        )}
        {isLast && (
          <div className="flex items-center gap-2 text-emerald-600 text-sm font-bold bg-white px-5 py-2 rounded-full border border-emerald-100 shadow-md ml-4">
            <ArrowRight size={16} />
            <span>SONUÇ</span>
          </div>
        )}
      </div>
    </div>
  );
};

const VisualFunnel = ({ data, mode = 'full' }) => {
  if (!data) return null;
  const total =
    (data.POTENTIAL?.items.length || 0) +
      (data.CONTACTED?.items.length || 0) +
      (data.PROPOSAL?.items.length || 0) +
      (data.CLOSED?.items.length || 0) || 1;

  const stages = [
    {
      id: 'POTENTIAL',
      label: 'Potansiyel',
      count: data.POTENTIAL?.items.length || 0,
      colorName: 'emerald',
      topWidth: 96,
      bottomWidth: 74 // Widened bottom slightly
    },
    {
      id: 'CONTACTED',
      label: 'Görüşüldü',
      count: data.CONTACTED?.items.length || 0,
      colorName: 'violet',
      topWidth: 74, // Matched prev bottom
      bottomWidth: 54 // Widened
    },
    {
      id: 'PROPOSAL',
      label: 'Teklif',
      count: data.PROPOSAL?.items.length || 0,
      colorName: 'amber',
      topWidth: 54, // Matched prev bottom
      bottomWidth: 38 // Widened significantly to give room for text
    },
    {
      id: 'CLOSED',
      label: 'Satış',
      count: data.CLOSED?.items.length || 0,
      colorName: 'blue',
      topWidth: 38, // Matched prev bottom
      bottomWidth: 24 // End width
    }
  ];

  stages.forEach((stage, idx) => {
    stage.percentage = Math.round((stage.count / total) * 100);
    if (idx < stages.length - 1) {
      stage.dropout = Math.max(0, stage.count - stages[idx + 1].count);
    }
  });

  return (
    <div className="w-full flex justify-center">
      <div className="bg-slate-50/50 p-4 md:p-8 rounded-[2rem] md:rounded-[3rem] shadow-sm border border-slate-200/60 flex flex-col items-center backdrop-blur-sm w-full max-w-5xl">
        {/* Funnel Container */}
        {/* Added gap-y-1 to parent to help spacing in addition to explicit margin */}
        <div className="w-full flex flex-col items-center relative py-6 mt-4 mb-8">
          {stages.map((stage, index) => (
            <FunnelSegment3D
              key={stage.id}
              index={index}
              topWidth={stage.topWidth}
              bottomWidth={stage.bottomWidth}
              height={100}
              colorName={stage.colorName}
              label={stage.label}
              count={stage.count}
              percentage={stage.percentage}
              description={stage.description}
              dropout={stage.dropout}
              isLast={index === stages.length - 1}
              mode={mode}
            />
          ))}
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 w-full max-w-4xl pt-10 border-t border-slate-200 mt-2">
          <StatItem label="TOPLAM" value={total} color="slate" />
          <StatItem
            label="BAŞARI"
            value={`%${stages[3].percentage}`}
            color="emerald"
            suffix="Dönüşüm"
          />
          <StatItem label="KAYIP" value={total - stages[3].count} color="rose" />
          <StatItem label="SÜRE" value="12g" color="blue" />
        </div>
      </div>
    </div>
  );
};

const StatItem = ({ label, value, color, suffix }) => (
  <div className="text-center group cursor-default">
    <p
      className={`text-[10px] font-extrabold text-${color}-500 uppercase tracking-[0.2em] group-hover:tracking-[0.25em] transition-all`}
    >
      {label}
    </p>
    <p className={`text-4xl font-black text-${color}-600 mt-1 drop-shadow-sm`}>{value}</p>
    {suffix && <p className="text-[9px] text-slate-400 font-bold uppercase mt-1">{suffix}</p>}
  </div>
);

export default VisualFunnel;
