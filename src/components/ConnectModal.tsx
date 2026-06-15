import { useState, useEffect } from 'react';
import { X, Zap, Activity, TrendingUp, Watch, Calendar } from 'lucide-react';
import type { Platform } from '../types';

interface Props {
  platform: Platform;
  onConnect: (range: { from: string; to: string }) => void;
  onCancel: () => void;
}

type Preset = '30d' | '90d' | '6m' | '1y';

const presets: { key: Preset; label: string; days: number }[] = [
  { key: '30d', label: '30D', days: 30 },
  { key: '90d', label: '90D', days: 90 },
  { key: '6m', label: '6M', days: 183 },
  { key: '1y', label: '1Y', days: 365 },
];

const platformMeta: Record<Platform, { name: string; icon: typeof Activity; color: string; bgColor: string; description: string }> = {
  strava: {
    name: 'Strava',
    icon: Activity,
    color: 'var(--t-primary)',
    bgColor: 'var(--t-icon-bg-strava)',
    description: 'Sync your rides, power data & segments',
  },
  trainingpeaks: {
    name: 'TrainingPeaks',
    icon: TrendingUp,
    color: 'var(--t-tertiary)',
    bgColor: 'var(--t-icon-bg-tp)',
    description: 'Import TSS, IF & structured workouts',
  },
  garmin: {
    name: 'Garmin Connect',
    icon: Watch,
    color: 'var(--t-text-muted)',
    bgColor: 'var(--t-icon-bg-garmin)',
    description: 'Sync directly from your device',
  },
};

function formatDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function formatDisplayDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function estimateActivities(days: number): number {
  // Rough estimate: ~3.5 rides per week
  return Math.round((days / 7) * 3.5);
}

export default function ConnectModal({ platform, onConnect, onCancel }: Props) {
  const [preset, setPreset] = useState<Preset>('90d');
  const [useCustom, setUseCustom] = useState(false);
  const [customFrom, setCustomFrom] = useState('');
  const [customTo, setCustomTo] = useState('');
  const [visible, setVisible] = useState(false);

  const meta = platformMeta[platform];
  const Icon = meta.icon;

  // Animate in
  useEffect(() => {
    requestAnimationFrame(() => setVisible(true));
  }, []);

  const handleClose = (cb: () => void) => {
    setVisible(false);
    setTimeout(cb, 250);
  };

  const selectedPreset = presets.find((p) => p.key === preset)!;
  const today = new Date();
  const fromDate = useCustom
    ? customFrom
    : formatDate(new Date(today.getTime() - selectedPreset.days * 86400000));
  const toDate = useCustom ? customTo : formatDate(today);

  const days = useCustom
    ? Math.max(1, Math.round((new Date(customTo).getTime() - new Date(customFrom).getTime()) / 86400000))
    : selectedPreset.days;

  const isValid = useCustom ? (customFrom && customTo && customFrom < customTo) : true;

  return (
    <div
      className="absolute inset-0 flex items-end justify-center"
      style={{
        zIndex: 100,
        background: visible ? 'rgba(0,0,0,0.6)' : 'rgba(0,0,0,0)',
        backdropFilter: visible ? 'blur(8px)' : 'blur(0px)',
        WebkitBackdropFilter: visible ? 'blur(8px)' : 'blur(0px)',
        transition: 'all 0.25s ease',
      }}
      onClick={() => handleClose(onCancel)}
    >
      <div
        className="w-full rounded-t-3xl px-5 pt-5 pb-8"
        style={{
          background: 'var(--t-bg-elevated)',
          transform: visible ? 'translateY(0)' : 'translateY(100%)',
          transition: 'transform 0.3s cubic-bezier(0.32, 0.72, 0, 1)',
          maxHeight: '85%',
          overflowY: 'auto',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drag handle */}
        <div className="flex justify-center mb-4">
          <div
            className="rounded-full"
            style={{ width: 36, height: 4, background: 'var(--t-bg-muted)' }}
          />
        </div>

        {/* Close button */}
        <button
          onClick={() => handleClose(onCancel)}
          className="absolute top-5 right-5 flex items-center justify-center rounded-full transition-all active:scale-90"
          style={{
            width: 28,
            height: 28,
            background: 'var(--t-bg-muted)',
            border: 'none',
            cursor: 'pointer',
          }}
        >
          <X size={14} style={{ color: 'var(--t-text-muted)' }} />
        </button>

        {/* Platform header */}
        <div className="flex items-center gap-3 mb-5">
          <div
            className="flex items-center justify-center rounded-xl shrink-0"
            style={{ width: 48, height: 48, background: meta.bgColor }}
          >
            <Icon size={22} strokeWidth={2.2} style={{ color: meta.color }} />
          </div>
          <div>
            <h3
              className="font-bold"
              style={{
                fontFamily: 'Lexend, sans-serif',
                fontSize: '1.15rem',
                color: 'var(--t-text)',
              }}
            >
              Connect to {meta.name}
            </h3>
            <p
              style={{
                fontSize: 11,
                color: 'var(--t-text-muted)',
                fontFamily: 'Inter, sans-serif',
                marginTop: 1,
              }}
            >
              {meta.description}
            </p>
          </div>
        </div>

        {/* Date range section */}
        <div className="mb-5">
          <span
            className="block font-bold mb-2.5"
            style={{
              fontSize: 10,
              letterSpacing: '0.1em',
              color: 'var(--t-text-muted)',
              fontFamily: 'Inter, sans-serif',
            }}
          >
            IMPORT DATA FROM
          </span>

          {/* Preset chips */}
          <div className="flex gap-2 mb-3">
            {presets.map((p) => {
              const isActive = !useCustom && preset === p.key;
              return (
                <button
                  key={p.key}
                  onClick={() => { setPreset(p.key); setUseCustom(false); }}
                  className="flex-1 py-2 rounded-xl font-bold transition-all active:scale-95"
                  style={{
                    fontSize: 12,
                    letterSpacing: '0.04em',
                    fontFamily: 'Inter, sans-serif',
                    background: isActive
                      ? 'linear-gradient(135deg, var(--t-primary), var(--t-primary-end))'
                      : 'var(--t-bg-card)',
                    color: isActive ? '#fff' : 'var(--t-text-muted)',
                    border: 'none',
                    cursor: 'pointer',
                  }}
                >
                  {p.label}
                </button>
              );
            })}
          </div>

          {/* Custom range toggle */}
          <button
            onClick={() => {
              setUseCustom(!useCustom);
              if (!customFrom) {
                const d = new Date();
                d.setDate(d.getDate() - 90);
                setCustomFrom(formatDate(d));
                setCustomTo(formatDate(new Date()));
              }
            }}
            className="flex items-center gap-2 mb-2 font-bold transition-all"
            style={{
              fontSize: 11,
              color: useCustom ? 'var(--t-primary)' : 'var(--t-text-muted)',
              fontFamily: 'Inter, sans-serif',
              letterSpacing: '0.04em',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              padding: 0,
            }}
          >
            <Calendar size={12} />
            {useCustom ? 'USING CUSTOM RANGE' : 'OR PICK CUSTOM RANGE'}
          </button>

          {/* Custom date inputs */}
          {useCustom && (
            <div className="flex gap-2 mb-1">
              <div className="flex-1">
                <label
                  className="block font-bold mb-1"
                  style={{ fontSize: 9, letterSpacing: '0.08em', color: 'var(--t-text-muted)', fontFamily: 'Inter, sans-serif' }}
                >
                  FROM
                </label>
                <input
                  type="date"
                  value={customFrom}
                  onChange={(e) => setCustomFrom(e.target.value)}
                  className="w-full rounded-lg px-3 py-2 font-medium"
                  style={{
                    fontSize: 12,
                    fontFamily: 'Inter, sans-serif',
                    background: 'var(--t-bg-card)',
                    color: 'var(--t-text)',
                    border: '1px solid var(--t-border)',
                    outline: 'none',
                  }}
                />
              </div>
              <div className="flex-1">
                <label
                  className="block font-bold mb-1"
                  style={{ fontSize: 9, letterSpacing: '0.08em', color: 'var(--t-text-muted)', fontFamily: 'Inter, sans-serif' }}
                >
                  TO
                </label>
                <input
                  type="date"
                  value={customTo}
                  onChange={(e) => setCustomTo(e.target.value)}
                  className="w-full rounded-lg px-3 py-2 font-medium"
                  style={{
                    fontSize: 12,
                    fontFamily: 'Inter, sans-serif',
                    background: 'var(--t-bg-card)',
                    color: 'var(--t-text)',
                    border: '1px solid var(--t-border)',
                    outline: 'none',
                  }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Estimate */}
        <div
          className="flex items-center gap-2 rounded-xl px-3.5 py-2.5 mb-5"
          style={{ background: 'var(--t-primary-glow)' }}
        >
          <Zap size={12} style={{ color: 'var(--t-primary)' }} fill="var(--t-primary)" />
          <span
            className="font-bold"
            style={{
              fontSize: 11,
              color: 'var(--t-primary)',
              fontFamily: 'Inter, sans-serif',
              letterSpacing: '0.03em',
            }}
          >
            ~{estimateActivities(days)} activities estimated
          </span>
          <span
            className="font-medium"
            style={{ fontSize: 11, color: 'var(--t-text-muted)', fontFamily: 'Inter, sans-serif' }}
          >
            · {formatDisplayDate(fromDate)} — {formatDisplayDate(toDate)}
          </span>
        </div>

        {/* Action buttons */}
        <div className="flex gap-3">
          <button
            onClick={() => handleClose(onCancel)}
            className="flex-1 py-3 rounded-xl font-bold transition-all active:scale-[0.97]"
            style={{
              fontSize: 12,
              letterSpacing: '0.06em',
              fontFamily: 'Inter, sans-serif',
              background: 'var(--t-bg-card)',
              color: 'var(--t-text-muted)',
              border: 'none',
              cursor: 'pointer',
            }}
          >
            CANCEL
          </button>
          <button
            onClick={() => {
              if (isValid) handleClose(() => onConnect({ from: fromDate, to: toDate }));
            }}
            disabled={!isValid}
            className="flex-[2] py-3 rounded-xl font-bold transition-all active:scale-[0.97]"
            style={{
              fontSize: 12,
              letterSpacing: '0.06em',
              fontFamily: 'Inter, sans-serif',
              background: isValid
                ? 'linear-gradient(135deg, var(--t-primary), var(--t-primary-end))'
                : 'var(--t-bg-muted)',
              color: isValid ? '#fff' : 'var(--t-text-muted)',
              border: 'none',
              cursor: isValid ? 'pointer' : 'default',
            }}
          >
            CONNECT & IMPORT
          </button>
        </div>
      </div>
    </div>
  );
}
