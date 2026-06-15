import { useMemo } from 'react';
import { Zap, Gauge, Star, ChevronRight } from 'lucide-react';
import type { Activity } from '../types';

interface Props {
  query: string;
  activities: Activity[];
  onSelect: (activity: Activity) => void;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function formatDuration(min: number): string {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

export default function SearchOverlay({ query, activities, onSelect }: Props) {
  const results = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase().trim();

    return activities.filter((a) => {
      // Name match
      if (a.name.toLowerCase().includes(q)) return true;
      // Date match (e.g. "feb", "2026", "feb 14")
      const dateStr = formatDate(a.date).toLowerCase();
      if (dateStr.includes(q)) return true;
      // FTP match (e.g. "274", "ftp")
      if (q.includes('ftp') && a.ftp_recorded !== null) return true;
      if (a.ftp_recorded !== null && String(a.ftp_recorded).includes(q)) return true;
      // Power match (e.g. "230")
      if (a.avg_power_w !== null && String(a.avg_power_w).includes(q)) return true;
      if (a.np_w !== null && String(a.np_w).includes(q)) return true;
      // TSS match
      if (q.includes('tss') && a.tss !== null) return true;
      if (a.tss !== null && String(a.tss) === q) return true;
      // Type match
      if (a.type.toLowerCase().includes(q)) return true;
      return false;
    }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 20);
  }, [query, activities]);

  if (!query.trim()) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <p
          className="font-medium"
          style={{ fontSize: 13, color: 'var(--t-text-muted)', fontFamily: 'Inter, sans-serif' }}
        >
          Search by ride name, date, power, FTP...
        </p>
      </div>
    );
  }

  if (results.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <p
          className="font-medium"
          style={{ fontSize: 13, color: 'var(--t-text-muted)', fontFamily: 'Inter, sans-serif' }}
        >
          No rides matching "{query}"
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-1.5">
      <span
        className="font-bold px-1 mb-1"
        style={{
          fontSize: 10,
          letterSpacing: '0.08em',
          color: 'var(--t-text-muted)',
          fontFamily: 'Inter, sans-serif',
        }}
      >
        {results.length} RESULT{results.length !== 1 ? 'S' : ''}
      </span>
      {results.map((ride, i) => {
        const hasFtp = ride.ftp_recorded !== null;
        return (
          <button
            key={`${ride.date}-${ride.name}-${i}`}
            onClick={() => onSelect(ride)}
            className="flex items-center gap-3 w-full text-left rounded-xl px-3 py-2.5 transition-all active:scale-[0.98]"
            style={{
              background: 'var(--t-bg-card)',
              border: 'none',
              cursor: 'pointer',
              borderLeft: hasFtp ? '3px solid var(--t-primary)' : '3px solid transparent',
            }}
          >
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5 mb-1">
                {hasFtp && (
                  <Star size={10} strokeWidth={2.5} style={{ color: 'var(--t-primary)', flexShrink: 0 }} fill="var(--t-primary)" />
                )}
                <span
                  className="font-semibold truncate"
                  style={{ fontSize: 12.5, color: 'var(--t-text)', fontFamily: 'Lexend, sans-serif' }}
                >
                  {ride.name}
                </span>
                <span
                  className="font-bold shrink-0 ml-auto"
                  style={{ fontSize: 10, color: 'var(--t-text-muted)', fontFamily: 'Inter, sans-serif', letterSpacing: '0.04em' }}
                >
                  {formatDate(ride.date)}
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <span style={{ fontSize: 10.5, color: 'var(--t-text-muted)', fontFamily: 'Inter, sans-serif' }}>
                  {formatDuration(ride.duration_min)}
                </span>
                {ride.avg_power_w !== null && (
                  <div className="flex items-center gap-0.5">
                    <Zap size={9} style={{ color: 'var(--t-primary)' }} fill="var(--t-primary)" />
                    <span className="font-bold" style={{ fontSize: 11, color: 'var(--t-text)', fontFamily: 'Inter, sans-serif' }}>
                      {ride.avg_power_w}
                    </span>
                    <span style={{ fontSize: 9, color: 'var(--t-text-muted)' }}>W</span>
                  </div>
                )}
                {ride.np_w !== null && (
                  <div className="flex items-center gap-0.5">
                    <Gauge size={9} style={{ color: 'var(--t-tertiary)' }} />
                    <span className="font-bold" style={{ fontSize: 11, color: 'var(--t-text)', fontFamily: 'Inter, sans-serif' }}>
                      {ride.np_w}
                    </span>
                    <span style={{ fontSize: 9, color: 'var(--t-text-muted)' }}>NP</span>
                  </div>
                )}
                {hasFtp && (
                  <span className="font-bold" style={{ fontSize: 10, color: 'var(--t-primary)', fontFamily: 'Inter, sans-serif' }}>
                    FTP {ride.ftp_recorded}W
                  </span>
                )}
              </div>
            </div>
            <ChevronRight size={14} style={{ color: 'var(--t-bg-muted)', flexShrink: 0 }} />
          </button>
        );
      })}
    </div>
  );
}
