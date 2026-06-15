import { useState } from 'react';
import {
  User,
  Weight,
  Calendar,
  Globe,
  Ruler,
  Heart,
  Activity,
  TrendingUp,
  Watch,
  LogOut,
  LogIn,
  ChevronRight,
  Shield,
  Zap,
  Scale,
} from 'lucide-react';
import type { Platform, AthleteProfile } from '../types';

interface Props {
  platform: Platform;
  athlete: AthleteProfile;
  connections?: Record<Platform, boolean>;
  isSyncing?: boolean;
  lastSyncMessage?: string | null;
  onSyncNow?: () => void;
  onDeleteData?: (platform?: Platform) => void;
  onDisconnect: (platform?: Platform) => void;
}

interface ProfileField {
  icon: typeof User;
  label: string;
  value: string;
  iconColor?: string;
}

const platformMeta: Record<Platform, { name: string; icon: typeof Activity; color: string; bgColor: string }> = {
  strava: { name: 'Strava', icon: Activity, color: 'var(--t-primary)', bgColor: 'var(--t-icon-bg-strava)' },
  trainingpeaks: { name: 'TrainingPeaks', icon: TrendingUp, color: 'var(--t-tertiary)', bgColor: 'var(--t-icon-bg-tp)' },
  garmin: { name: 'Garmin Connect', icon: Watch, color: 'var(--t-text-muted)', bgColor: 'var(--t-icon-bg-garmin)' },
};

// Mock profile data (would come from API in production)
const mockProfile = {
  name: 'Alex Petersen',
  email: 'alex.petersen@email.com',
  memberSince: 'Aug 2025',
  dob: 'Mar 15, 1992',
  timezone: 'US / Pacific (PT)',
  height: '178 cm',
  restingHr: '52 bpm',
};

function kgToLbs(kg: number): string {
  return (kg * 2.20462).toFixed(0);
}

function cmToFtIn(cm: number): string {
  const totalIn = cm / 2.54;
  const ft = Math.floor(totalIn / 12);
  const inches = Math.round(totalIn % 12);
  return `${ft}'${inches}"`;
}

const allPlatforms: Platform[] = ['strava', 'trainingpeaks', 'garmin'];

export default function ProfileScreen({ platform, athlete, connections: _connections, isSyncing, lastSyncMessage, onSyncNow, onDeleteData, onDisconnect }: Props) {
  const [showDisconnectConfirm, setShowDisconnectConfirm] = useState<Platform | null>(null);
  const [useMetric, setUseMetric] = useState(true);
  const [connectedApps, setConnectedApps] = useState<Set<Platform>>(new Set([platform]));

  const weightVal = athlete.weight_kg
    ? useMetric ? `${athlete.weight_kg} kg` : `${kgToLbs(athlete.weight_kg)} lbs`
    : '—';
  const heightVal = useMetric ? '178 cm' : cmToFtIn(178);

  const fields: ProfileField[] = [
    { icon: Weight, label: 'WEIGHT', value: weightVal },
    { icon: Calendar, label: 'DATE OF BIRTH', value: mockProfile.dob },
    { icon: Ruler, label: 'HEIGHT', value: heightVal },
    { icon: Heart, label: 'RESTING HR', value: mockProfile.restingHr, iconColor: 'var(--t-error)' },
    { icon: Globe, label: 'TIMEZONE', value: mockProfile.timezone },
  ];

  return (
    <div className="flex flex-col flex-1 min-h-0">
      {/* Profile header */}
      <div className="shrink-0 flex flex-col items-center pt-2 pb-4">
        <div
          className="flex items-center justify-center rounded-full mb-3"
          style={{
            width: 72,
            height: 72,
            background: 'var(--t-bg-card)',
            border: '2px solid var(--t-border)',
          }}
        >
          <User size={32} style={{ color: 'var(--t-text-muted)' }} />
        </div>
        <h2
          className="font-bold"
          style={{
            fontFamily: 'Lexend, sans-serif',
            fontSize: '1.25rem',
            color: 'var(--t-text)',
          }}
        >
          {mockProfile.name}
        </h2>
        <p
          style={{
            fontSize: 12,
            color: 'var(--t-text-muted)',
            fontFamily: 'Inter, sans-serif',
            marginTop: 2,
          }}
        >
          {mockProfile.email}
        </p>
        <div
          className="flex items-center gap-1.5 mt-2 px-3 py-1 rounded-full"
          style={{ background: 'var(--t-primary-glow)' }}
        >
          <Zap size={10} style={{ color: 'var(--t-primary)' }} fill="var(--t-primary)" />
          <span
            className="font-bold"
            style={{
              fontSize: 10,
              letterSpacing: '0.08em',
              color: 'var(--t-primary)',
              fontFamily: 'Inter, sans-serif',
            }}
          >
            MEMBER SINCE {mockProfile.memberSince.toUpperCase()}
          </span>
        </div>
      </div>

      {/* Scrollable content */}
      <div
        className="flex-1 min-h-0 overflow-y-auto"
        style={{
          maskImage: 'linear-gradient(to bottom, black 92%, transparent 100%)',
          WebkitMaskImage: 'linear-gradient(to bottom, black 92%, transparent 100%)',
        }}
      >
        {/* Units toggle */}
        <div className="mb-4">
          <span
            className="block font-bold mb-2 px-1"
            style={{
              fontSize: 10,
              letterSpacing: '0.1em',
              color: 'var(--t-text-muted)',
              fontFamily: 'Inter, sans-serif',
            }}
          >
            DISPLAY UNITS
          </span>
          <div
            className="rounded-xl flex items-center justify-between px-3.5 py-2.5 transition-colors duration-300"
            style={{ background: 'var(--t-bg-card)' }}
          >
            <div className="flex items-center gap-3">
              <Scale size={16} style={{ color: 'var(--t-text-muted)', flexShrink: 0 }} />
              <span
                className="font-medium"
                style={{ fontSize: 13, color: 'var(--t-text)', fontFamily: 'Inter, sans-serif' }}
              >
                Units
              </span>
            </div>
            <div
              className="flex rounded-full p-0.5"
              style={{ background: 'var(--t-bg-muted)' }}
            >
              {(['metric', 'imperial'] as const).map((u) => {
                const isActive = (u === 'metric') === useMetric;
                return (
                  <button
                    key={u}
                    onClick={() => setUseMetric(u === 'metric')}
                    className="px-3 py-1 rounded-full font-bold transition-all active:scale-95"
                    style={{
                      fontSize: 10,
                      letterSpacing: '0.06em',
                      fontFamily: 'Inter, sans-serif',
                      background: isActive
                        ? 'linear-gradient(135deg, var(--t-primary), var(--t-primary-end))'
                        : 'transparent',
                      color: isActive ? '#fff' : 'var(--t-text-muted)',
                      border: 'none',
                      cursor: 'pointer',
                    }}
                  >
                    {u.toUpperCase()}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Personal info section */}
        <div className="mb-4">
          <span
            className="block font-bold mb-2 px-1"
            style={{
              fontSize: 10,
              letterSpacing: '0.1em',
              color: 'var(--t-text-muted)',
              fontFamily: 'Inter, sans-serif',
            }}
          >
            PERSONAL INFO
          </span>
          <div
            className="rounded-xl overflow-hidden transition-colors duration-300"
            style={{ background: 'var(--t-bg-card)' }}
          >
            {fields.map((f, i) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.label}
                  className="flex items-center gap-3 px-3.5 py-2.5"
                  style={{
                    borderBottom: i < fields.length - 1
                      ? '1px solid var(--t-border)'
                      : 'none',
                  }}
                >
                  <Icon
                    size={16}
                    strokeWidth={2}
                    style={{ color: f.iconColor ?? 'var(--t-text-muted)', flexShrink: 0 }}
                  />
                  <span
                    className="font-bold"
                    style={{
                      fontSize: 10,
                      letterSpacing: '0.06em',
                      color: 'var(--t-text-muted)',
                      fontFamily: 'Inter, sans-serif',
                      minWidth: 90,
                    }}
                  >
                    {f.label}
                  </span>
                  <span
                    className="font-medium ml-auto text-right"
                    style={{
                      fontSize: 13,
                      color: 'var(--t-text)',
                      fontFamily: 'Inter, sans-serif',
                    }}
                  >
                    {f.value}
                  </span>
                  <ChevronRight size={14} style={{ color: 'var(--t-bg-muted)', flexShrink: 0 }} />
                </div>
              );
            })}
          </div>
        </div>

        {/* Connected apps section */}
        <div className="mb-4">
          <span
            className="block font-bold mb-2 px-1"
            style={{
              fontSize: 10,
              letterSpacing: '0.1em',
              color: 'var(--t-text-muted)',
              fontFamily: 'Inter, sans-serif',
            }}
          >
            CONNECTED APPS
          </span>
          <div
            className="rounded-xl overflow-hidden transition-colors duration-300"
            style={{ background: 'var(--t-bg-card)' }}
          >
            {allPlatforms.map((p, i) => {
              const meta = platformMeta[p];
              const Icon = meta.icon;
              const isConnected = connectedApps.has(p);
              const isConfirming = showDisconnectConfirm === p;

              return (
                <div
                  key={p}
                  className="flex items-center gap-3 px-3.5 py-2.5"
                  style={{
                    borderBottom: i < allPlatforms.length - 1
                      ? '1px solid var(--t-border)'
                      : 'none',
                  }}
                >
                  <div
                    className="flex items-center justify-center rounded-lg shrink-0"
                    style={{
                      width: 34,
                      height: 34,
                      background: meta.bgColor,
                      opacity: isConnected ? 1 : 0.5,
                    }}
                  >
                    <Icon size={16} strokeWidth={2.2} style={{ color: meta.color }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <span
                      className="font-semibold block"
                      style={{
                        fontSize: 12,
                        color: isConnected ? 'var(--t-text)' : 'var(--t-text-muted)',
                        fontFamily: 'Lexend, sans-serif',
                      }}
                    >
                      {meta.name}
                    </span>
                    <span
                      className="font-medium"
                      style={{
                        fontSize: 10,
                        color: isConnected ? '#4ade80' : 'var(--t-text-muted)',
                        fontFamily: 'Inter, sans-serif',
                        letterSpacing: '0.04em',
                        opacity: isConnected ? 1 : 0.6,
                      }}
                    >
                      {isConnected ? 'Connected' : 'Not connected'}
                    </span>
                  </div>

                  {isConnected && !isConfirming && (
                    <button
                      onClick={() => setShowDisconnectConfirm(p)}
                      className="flex items-center gap-1 px-2.5 py-1.5 rounded-full font-bold transition-all active:scale-95"
                      style={{
                        fontSize: 9,
                        letterSpacing: '0.06em',
                        fontFamily: 'Inter, sans-serif',
                        background: 'var(--t-bg-muted)',
                        color: 'var(--t-text-muted)',
                        border: 'none',
                        cursor: 'pointer',
                      }}
                    >
                      <LogOut size={10} />
                      SIGN OUT
                    </button>
                  )}

                  {isConnected && isConfirming && (
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => {
                          setShowDisconnectConfirm(null);
                          onDisconnect(p);
                        }}
                        className="flex items-center gap-1 px-2 py-1.5 rounded-full font-bold transition-all active:scale-95"
                        style={{
                          fontSize: 9,
                          letterSpacing: '0.06em',
                          fontFamily: 'Inter, sans-serif',
                          background: 'var(--t-error)',
                          color: '#fff',
                          border: 'none',
                          cursor: 'pointer',
                        }}
                      >
                        CONFIRM
                      </button>
                      <button
                        onClick={() => setShowDisconnectConfirm(null)}
                        className="px-2 py-1.5 rounded-full font-bold transition-all active:scale-95"
                        style={{
                          fontSize: 9,
                          letterSpacing: '0.06em',
                          fontFamily: 'Inter, sans-serif',
                          background: 'var(--t-bg-muted)',
                          color: 'var(--t-text-muted)',
                          border: 'none',
                          cursor: 'pointer',
                        }}
                      >
                        CANCEL
                      </button>
                    </div>
                  )}

                  {!isConnected && (
                    <button
                      onClick={() => setConnectedApps((prev) => new Set(prev).add(p))}
                      className="flex items-center gap-1 px-2.5 py-1.5 rounded-full font-bold transition-all active:scale-95"
                      style={{
                        fontSize: 9,
                        letterSpacing: '0.06em',
                        fontFamily: 'Inter, sans-serif',
                        background: 'linear-gradient(135deg, var(--t-primary), var(--t-primary-end))',
                        color: '#fff',
                        border: 'none',
                        cursor: 'pointer',
                      }}
                    >
                      <LogIn size={10} />
                      CONNECT
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Sync Now button */}
        {onSyncNow && (
          <div className="mb-4">
            <button
              onClick={onSyncNow}
              disabled={isSyncing}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl font-bold transition-all active:scale-[0.98]"
              style={{
                fontSize: 11,
                letterSpacing: '0.08em',
                fontFamily: 'Inter, sans-serif',
                border: '1.5px solid var(--t-primary)',
                background: 'transparent',
                color: 'var(--t-primary)',
                cursor: isSyncing ? 'default' : 'pointer',
                opacity: isSyncing ? 0.6 : 1,
              }}
            >
              {isSyncing ? (
                <div
                  className="w-3.5 h-3.5 rounded-full border-2 animate-spin"
                  style={{ borderColor: 'var(--t-bg-muted)', borderTopColor: 'var(--t-primary)' }}
                />
              ) : (
                <Zap size={12} fill="var(--t-primary)" />
              )}
              {isSyncing ? 'SYNCING...' : 'SYNC NOW'}
            </button>
            {lastSyncMessage && (
              <p
                className="text-center mt-1.5"
                style={{ fontSize: 10, color: 'var(--t-text-muted)', fontFamily: 'Inter, sans-serif' }}
              >
                {lastSyncMessage}
              </p>
            )}
          </div>
        )}

        {/* Data management section */}
        <div className="mb-4">
          <span
            className="block font-bold mb-2 px-1"
            style={{
              fontSize: 10,
              letterSpacing: '0.1em',
              color: 'var(--t-text-muted)',
              fontFamily: 'Inter, sans-serif',
            }}
          >
            DATA MANAGEMENT
          </span>
          <div
            className="rounded-xl overflow-hidden transition-colors duration-300"
            style={{ background: 'var(--t-bg-card)' }}
          >
            <div
              className="flex items-center gap-3 px-3.5 py-2.5"
              style={{ borderBottom: '1px solid var(--t-border)' }}
            >
              <Shield size={16} style={{ color: 'var(--t-tertiary)', flexShrink: 0 }} />
              <span className="font-medium flex-1" style={{ fontSize: 13, color: 'var(--t-text)', fontFamily: 'Inter, sans-serif' }}>
                Data Privacy
              </span>
              <ChevronRight size={14} style={{ color: 'var(--t-bg-muted)' }} />
            </div>
            <button
              onClick={() => {
                if (confirm('Delete all imported ride data and disconnect all platforms? This cannot be undone.')) {
                  onDeleteData?.();
                  onDisconnect();
                }
              }}
              className="flex items-center gap-3 px-3.5 py-2.5 w-full text-left transition-all active:opacity-70"
              style={{ border: 'none', background: 'transparent', cursor: 'pointer' }}
            >
              <LogOut size={16} style={{ color: 'var(--t-error)', flexShrink: 0 }} />
              <span className="font-medium flex-1" style={{ fontSize: 13, color: 'var(--t-error)', fontFamily: 'Inter, sans-serif' }}>
                Delete All Data
              </span>
              <ChevronRight size={14} style={{ color: 'var(--t-bg-muted)' }} />
            </button>
          </div>
        </div>

        {/* App version */}
        <div className="flex justify-center pb-4">
          <span
            style={{
              fontSize: 10,
              color: 'var(--t-text-muted)',
              fontFamily: 'Inter, sans-serif',
              letterSpacing: '0.06em',
              opacity: 0.6,
            }}
          >
            VeloPulse Pro v1.0.0
          </span>
        </div>
      </div>
    </div>
  );
}
