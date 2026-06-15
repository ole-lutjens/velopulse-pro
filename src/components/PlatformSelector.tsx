import { useState } from 'react';
import { ChevronRight, Code2, Activity, TrendingUp, Watch } from 'lucide-react';
import type { Platform, DateRange } from '../types';
import ConnectModal from './ConnectModal';

interface Props {
  onSelect: (platform: Platform, dateRange: DateRange) => void;
}

const platforms: {
  id: Platform;
  name: string;
  description: string;
  icon: React.ReactNode;
  iconBgVar: string;
  iconColorVar: string;
}[] = [
  {
    id: 'strava',
    name: 'Strava',
    description: 'SYNC ACTIVITIES & SEGMENTS',
    icon: <Activity size={22} strokeWidth={2.5} />,
    iconBgVar: 'var(--t-icon-bg-strava)',
    iconColorVar: 'var(--t-primary)',
  },
  {
    id: 'trainingpeaks',
    name: 'TrainingPeaks',
    description: 'IMPORT TSS & FITNESS DATA',
    icon: <TrendingUp size={22} strokeWidth={2.5} />,
    iconBgVar: 'var(--t-icon-bg-tp)',
    iconColorVar: 'var(--t-tertiary)',
  },
  {
    id: 'garmin',
    name: 'Garmin Connect',
    description: 'DIRECT DEVICE SYNCHRONIZATION',
    icon: <Watch size={22} strokeWidth={2} />,
    iconBgVar: 'var(--t-icon-bg-garmin)',
    iconColorVar: 'var(--t-text-muted)',
  },
];

export default function PlatformSelector({ onSelect }: Props) {
  const [modalPlatform, setModalPlatform] = useState<Platform | null>(null);

  return (
    <div
      className="flex flex-col relative transition-colors duration-300"
      style={{ background: 'var(--t-bg)', color: 'var(--t-text)', minHeight: '100%' }}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-5 pt-14 pb-2">
        <span
          className="text-lg font-bold italic tracking-wide"
          style={{ color: 'var(--t-primary)', fontFamily: 'Lexend, sans-serif' }}
        >
          VELO ANALYST
        </span>
        <div
          className="w-10 h-10 rounded-full overflow-hidden"
          style={{ border: '2px solid var(--t-border)' }}
        >
          <div className="w-full h-full" style={{ background: 'var(--t-bg-muted)' }} />
        </div>
      </div>

      {/* Hero text */}
      <div className="text-center px-8 pt-8 pb-6">
        <h1
          className="text-4xl font-bold leading-tight mb-4"
          style={{ fontFamily: 'Lexend, sans-serif', color: 'var(--t-text)' }}
        >
          Connect Your<br />Platform
        </h1>
        <p
          className="text-base leading-relaxed"
          style={{ color: 'var(--t-text-muted)', fontFamily: 'Inter, sans-serif' }}
        >
          Select your cycling data source to start tracking your performance trends.
        </p>
      </div>

      {/* Platform cards */}
      <div className="flex flex-col gap-3 px-4 pb-6">
        {platforms.map((p) => (
          <button
            key={p.id}
            onClick={() => setModalPlatform(p.id)}
            className="flex items-center gap-4 w-full text-left px-4 py-4 rounded-2xl transition-all duration-300 active:scale-[0.98]"
            style={{ background: 'var(--t-bg-card)' }}
            onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--t-bg-elevated)')}
            onMouseLeave={(e) => (e.currentTarget.style.background = 'var(--t-bg-card)')}
          >
            <div
              className="flex items-center justify-center rounded-xl shrink-0"
              style={{
                width: 48,
                height: 48,
                background: p.iconBgVar,
                color: p.iconColorVar,
              }}
            >
              {p.icon}
            </div>

            <div className="flex-1 min-w-0">
              <div
                className="text-base font-semibold mb-0.5"
                style={{ fontFamily: 'Lexend, sans-serif', color: 'var(--t-text)' }}
              >
                {p.name}
              </div>
              <div
                className="text-xs font-bold tracking-widest"
                style={{ color: 'var(--t-text-muted)', fontFamily: 'Inter, sans-serif', letterSpacing: '0.08em' }}
              >
                {p.description}
              </div>
            </div>

            <ChevronRight size={18} className="shrink-0" style={{ color: 'var(--t-text-muted)' }} />
          </button>
        ))}
      </div>

      {/* JSON fallback */}
      <div className="flex flex-col items-center gap-3 px-4 pt-2 pb-6">
        <p className="text-sm" style={{ color: 'var(--t-text-muted)', fontFamily: 'Inter, sans-serif' }}>
          Don't use these platforms?
        </p>
        <button
          className="flex items-center gap-2 px-6 py-3 rounded-full text-sm font-bold tracking-widest transition-all active:scale-[0.98]"
          style={{
            border: '1.5px solid var(--t-border)',
            background: 'transparent',
            color: 'var(--t-text)',
            fontFamily: 'Inter, sans-serif',
            letterSpacing: '0.08em',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--t-bg-card)')}
          onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
        >
          <Code2 size={14} style={{ color: 'var(--t-primary)' }} />
          PASTE JSON DATA
        </button>
      </div>

      <div className="flex-1" />

      {/* Pagination dots */}
      <div className="flex justify-center gap-3 pb-4">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="rounded-full"
            style={{
              width: i === 0 ? 20 : 8,
              height: 8,
              background: i === 0 ? 'var(--t-primary)' : 'var(--t-bg-muted)',
            }}
          />
        ))}
      </div>

      {/* Status bar */}
      <div
        className="flex items-center justify-center gap-2 py-3 text-xs font-bold tracking-widest"
        style={{
          borderTop: '1px solid var(--t-bg-card)',
          color: 'var(--t-text-muted)',
          fontFamily: 'Inter, sans-serif',
          letterSpacing: '0.08em',
        }}
      >
        <div className="w-2 h-2 rounded-full" style={{ background: 'var(--t-primary)' }} />
        SYSTEM STATUS: READY TO SYNC
      </div>

      {/* Connect modal */}
      {modalPlatform && (
        <ConnectModal
          platform={modalPlatform}
          onCancel={() => setModalPlatform(null)}
          onConnect={(range: { from: string; to: string }) => {
            onSelect(modalPlatform, range);
          }}
        />
      )}
    </div>
  );
}
