import { RefreshCw, Zap } from 'lucide-react';
import type { ActivityData } from '../types';

interface Props {
  data: ActivityData | null;
  loading: boolean;
  onRefresh: () => void;
}

function getWattsPerKg(ftp: number, weight: number): string {
  return (ftp / weight).toFixed(1);
}

function getTrend(data: ActivityData): { label: string; color: string } {
  const tests = [...data.ftp_tests].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  );
  if (tests.length < 2) return { label: '→ No change', color: '#acaaae' };

  const latest = tests[tests.length - 1];
  const eightWeeksAgo = new Date(latest.date);
  eightWeeksAgo.setDate(eightWeeksAgo.getDate() - 56);

  const prior = [...tests]
    .reverse()
    .find((t) => new Date(t.date) <= eightWeeksAgo);

  if (!prior) return { label: '→ No change', color: '#acaaae' };

  const diff = latest.ftp_w - prior.ftp_w;
  if (diff > 0) return { label: `▲ +${diff} W`, color: '#4ade80' };
  if (diff < 0) return { label: `▼ ${diff} W`, color: '#ff7351' };
  return { label: '→ No change', color: '#acaaae' };
}

export default function Header({ data, loading, onRefresh }: Props) {
  const ftp =
    data?.athlete.ftp_current ??
    data?.ftp_tests?.at(-1)?.ftp_w ??
    null;

  const weight = data?.athlete.weight_kg ?? null;
  const trend = data ? getTrend(data) : null;

  return (
    <div
      className="rounded-2xl p-5 mb-4"
      style={{ background: '#19191d' }}
    >
      {/* Top row: label + refresh */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Zap size={14} style={{ color: '#fd933d' }} />
          <span
            className="text-xs font-bold tracking-widest uppercase"
            style={{ color: '#acaaae', fontFamily: 'Inter, sans-serif', letterSpacing: '0.1em' }}
          >
            Current FTP
          </span>
        </div>
        <button
          onClick={onRefresh}
          disabled={loading}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold tracking-widest transition-all active:scale-[0.97]"
          style={{
            border: '1px solid #2c2c30',
            background: 'transparent',
            color: '#acaaae',
            fontFamily: 'Inter, sans-serif',
            letterSpacing: '0.06em',
            opacity: loading ? 0.5 : 1,
          }}
          onMouseEnter={(e) => (e.currentTarget.style.background = '#1f1f23')}
          onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
        >
          <RefreshCw
            size={11}
            style={{
              color: '#fd933d',
              animation: loading ? 'spin 1s linear infinite' : 'none',
            }}
          />
          REFRESH
        </button>
      </div>

      {/* FTP number row */}
      <div className="flex items-end gap-3 mb-3">
        {loading ? (
          <div
            className="rounded-xl animate-pulse"
            style={{ width: 140, height: 56, background: '#2c2c30' }}
          />
        ) : ftp !== null ? (
          <>
            <span
              className="font-bold leading-none"
              style={{
                fontFamily: 'Lexend, sans-serif',
                fontSize: '3.5rem',
                color: '#fd933d',
                background: 'linear-gradient(135deg, #fd933d, #ec8731)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              {ftp}
            </span>
            <span
              className="text-lg font-semibold mb-2"
              style={{ color: '#acaaae', fontFamily: 'Inter, sans-serif' }}
            >
              W
            </span>
          </>
        ) : (
          <span
            className="text-2xl font-semibold"
            style={{ color: '#acaaae', fontFamily: 'Lexend, sans-serif' }}
          >
            — W
          </span>
        )}
      </div>

      {/* Pills row: W/kg + trend */}
      <div className="flex items-center gap-2 flex-wrap">
        {/* W/kg pill */}
        {!loading && ftp !== null && weight !== null && (
          <div
            className="flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold"
            style={{
              background: '#2c2c30',
              color: '#fd933d',
              fontFamily: 'Inter, sans-serif',
              letterSpacing: '0.06em',
            }}
          >
            {getWattsPerKg(ftp, weight)}
            <span style={{ color: '#acaaae' }}>W/KG</span>
          </div>
        )}

        {/* Trend badge */}
        {!loading && trend && (
          <div
            className="flex items-center px-3 py-1 rounded-full text-xs font-bold"
            style={{
              background: '#1f1f23',
              color: trend.color,
              fontFamily: 'Inter, sans-serif',
              letterSpacing: '0.04em',
              border: `1px solid ${trend.color}30`,
            }}
          >
            {trend.label}
          </div>
        )}

        {/* Loading pill placeholders */}
        {loading && (
          <>
            <div
              className="rounded-full animate-pulse"
              style={{ width: 72, height: 24, background: '#2c2c30' }}
            />
            <div
              className="rounded-full animate-pulse"
              style={{ width: 88, height: 24, background: '#2c2c30' }}
            />
          </>
        )}
      </div>

      {/* Spin keyframe for refresh icon */}
      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}
