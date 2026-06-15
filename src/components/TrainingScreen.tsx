import { useState, useMemo } from 'react';
import { ArrowUpDown, Calendar, Zap, Gauge, ChevronDown, ChevronLeft, ChevronRight, Star, Check } from 'lucide-react';
import type { Activity } from '../types';

interface Props {
  activities: Activity[];
  onAcceptFtp?: (date: string, ftp: number) => void;
}

type SortKey = 'date' | 'name' | 'avg_power_w' | 'np_w';
type SortDir = 'asc' | 'desc';

const sortConfig: { key: SortKey; label: string; icon: typeof Calendar }[] = [
  { key: 'date', label: 'DATE', icon: Calendar },
  { key: 'name', label: 'NAME', icon: ArrowUpDown },
  { key: 'avg_power_w', label: 'AVG W', icon: Zap },
  { key: 'np_w', label: 'NP', icon: Gauge },
];

function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function formatDuration(min: number): string {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

export default function TrainingScreen({ activities, onAcceptFtp }: Props) {
  const PAGE_SIZE = 20;
  const [sortKey, setSortKey] = useState<SortKey>('date');
  const [sortDir, setSortDir] = useState<SortDir>('desc');
  const [accepted, setAccepted] = useState<Set<string>>(new Set());
  const [page, setPage] = useState(1);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir(key === 'name' ? 'asc' : 'desc');
    }
    setPage(1);
  };

  const sorted = useMemo(() => {
    const copy = [...activities];
    copy.sort((a, b) => {
      let cmp = 0;
      if (sortKey === 'date') {
        cmp = new Date(a.date).getTime() - new Date(b.date).getTime();
      } else if (sortKey === 'name') {
        cmp = a.name.localeCompare(b.name);
      } else {
        cmp = (a[sortKey] ?? 0) - (b[sortKey] ?? 0);
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });
    return copy;
  }, [activities, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const paged = sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="flex flex-col flex-1 min-h-0">
      {/* Header */}
      <div className="shrink-0 mb-3">
        <h2
          className="font-bold"
          style={{
            fontFamily: 'Lexend, sans-serif',
            fontSize: '1.25rem',
            color: 'var(--t-text)',
          }}
        >
          Training Log
        </h2>
        <p
          style={{
            fontSize: 11,
            color: 'var(--t-text-muted)',
            fontFamily: 'Inter, sans-serif',
            marginTop: 2,
          }}
        >
          {activities.length} rides · Sorted by {sortConfig.find((s) => s.key === sortKey)?.label?.toLowerCase()}
        </p>
      </div>

      {/* Sort buttons */}
      <div className="flex gap-1.5 shrink-0 mb-3">
        {sortConfig.map((s) => {
          const isActive = sortKey === s.key;
          return (
            <button
              key={s.key}
              onClick={() => handleSort(s.key)}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-full font-bold transition-all active:scale-95"
              style={{
                fontSize: 10,
                letterSpacing: '0.06em',
                fontFamily: 'Inter, sans-serif',
                background: isActive
                  ? 'linear-gradient(135deg, var(--t-primary), var(--t-primary-end))'
                  : 'var(--t-bg-muted)',
                color: isActive ? '#fff' : 'var(--t-text-muted)',
              }}
            >
              {s.label}
              {isActive && (
                <ChevronDown
                  size={10}
                  strokeWidth={3}
                  style={{
                    transform: sortDir === 'asc' ? 'rotate(180deg)' : 'rotate(0deg)',
                    transition: 'transform 0.2s',
                  }}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Ride list — scrollable */}
      <div
        className="flex-1 min-h-0 overflow-y-auto"
        style={{
          maskImage: 'linear-gradient(to bottom, black 90%, transparent 100%)',
          WebkitMaskImage: 'linear-gradient(to bottom, black 90%, transparent 100%)',
        }}
      >
        <div className="flex flex-col gap-2 pb-2">
          {paged.map((ride, i) => {
            const hasFtp = ride.ftp_recorded !== null;
            const rideKey = `${ride.date}-${ride.ftp_recorded}`;
            const isAccepted = accepted.has(rideKey);

            return (
              <div
                key={`${ride.date}-${ride.name}-${i}`}
                className="rounded-xl px-3.5 py-3 transition-colors duration-300"
                style={{
                  background: 'var(--t-bg-card)',
                  borderLeft: hasFtp ? '3px solid var(--t-primary)' : '3px solid transparent',
                }}
              >
                {/* Top row: name + date */}
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-1.5 min-w-0" style={{ maxWidth: '65%' }}>
                    {hasFtp && (
                      <Star
                        size={12}
                        strokeWidth={2.5}
                        style={{ color: 'var(--t-primary)', flexShrink: 0 }}
                        fill="var(--t-primary)"
                      />
                    )}
                    <span
                      className="font-semibold truncate"
                      style={{
                        fontSize: 13,
                        color: 'var(--t-text)',
                        fontFamily: 'Lexend, sans-serif',
                      }}
                    >
                      {ride.name}
                    </span>
                  </div>
                  <span
                    className="font-bold shrink-0"
                    style={{
                      fontSize: 10,
                      color: 'var(--t-text-muted)',
                      fontFamily: 'Inter, sans-serif',
                      letterSpacing: '0.06em',
                    }}
                  >
                    {formatDate(ride.date)}
                  </span>
                </div>

                {/* FTP detected banner */}
                {hasFtp && (
                  <div className="flex items-center justify-between mb-2 mt-0.5">
                    <div className="flex items-center gap-1.5">
                      <Zap size={10} style={{ color: 'var(--t-primary)' }} fill="var(--t-primary)" />
                      <span
                        className="font-bold"
                        style={{
                          fontSize: 11,
                          color: 'var(--t-primary)',
                          fontFamily: 'Inter, sans-serif',
                          letterSpacing: '0.04em',
                        }}
                      >
                        NEW FTP DETECTED: {ride.ftp_recorded} W
                      </span>
                    </div>
                    <button
                      onClick={() => {
                        setAccepted((prev) => new Set(prev).add(rideKey));
                        onAcceptFtp?.(ride.date, ride.ftp_recorded!);
                      }}
                      disabled={isAccepted}
                      className="flex items-center gap-1 px-2.5 py-1 rounded-full font-bold transition-all active:scale-95"
                      style={{
                        fontSize: 9,
                        letterSpacing: '0.06em',
                        fontFamily: 'Inter, sans-serif',
                        background: isAccepted
                          ? 'var(--t-bg-muted)'
                          : 'linear-gradient(135deg, var(--t-primary), var(--t-primary-end))',
                        color: isAccepted ? 'var(--t-text-muted)' : '#fff',
                        border: 'none',
                        cursor: isAccepted ? 'default' : 'pointer',
                      }}
                    >
                      {isAccepted ? (
                        <>
                          <Check size={9} strokeWidth={3} />
                          ACCEPTED
                        </>
                      ) : (
                        'ACCEPT'
                      )}
                    </button>
                  </div>
                )}

                {/* Bottom row: metrics */}
                <div className="flex items-center gap-3">
                  {/* Duration */}
                  <span
                    className="font-medium"
                    style={{
                      fontSize: 11,
                      color: 'var(--t-text-muted)',
                      fontFamily: 'Inter, sans-serif',
                    }}
                  >
                    {formatDuration(ride.duration_min)}
                  </span>

                  {/* Avg Power */}
                  {ride.avg_power_w !== null && (
                    <div className="flex items-center gap-1">
                      <Zap size={10} style={{ color: 'var(--t-primary)' }} fill="var(--t-primary)" />
                      <span
                        className="font-bold"
                        style={{
                          fontSize: 12,
                          color: 'var(--t-text)',
                          fontFamily: 'Inter, sans-serif',
                        }}
                      >
                        {ride.avg_power_w}
                      </span>
                      <span
                        style={{
                          fontSize: 10,
                          color: 'var(--t-text-muted)',
                          fontFamily: 'Inter, sans-serif',
                        }}
                      >
                        AVG
                      </span>
                    </div>
                  )}

                  {/* NP */}
                  {ride.np_w !== null && (
                    <div className="flex items-center gap-1">
                      <Gauge size={10} style={{ color: 'var(--t-tertiary)' }} />
                      <span
                        className="font-bold"
                        style={{
                          fontSize: 12,
                          color: 'var(--t-text)',
                          fontFamily: 'Inter, sans-serif',
                        }}
                      >
                        {ride.np_w}
                      </span>
                      <span
                        style={{
                          fontSize: 10,
                          color: 'var(--t-text-muted)',
                          fontFamily: 'Inter, sans-serif',
                        }}
                      >
                        NP
                      </span>
                    </div>
                  )}

                  {/* TSS if present */}
                  {ride.tss !== null && (
                    <div className="flex items-center gap-1 ml-auto">
                      <span
                        className="font-bold"
                        style={{
                          fontSize: 11,
                          color: 'var(--t-text-muted)',
                          fontFamily: 'Inter, sans-serif',
                        }}
                      >
                        TSS {ride.tss}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Pagination stepper */}
      {totalPages > 1 && (
        <div className="shrink-0 flex items-center justify-center gap-1 pt-2 pb-1">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="flex items-center justify-center rounded-full transition-all active:scale-90"
            style={{
              width: 28,
              height: 28,
              background: 'transparent',
              color: page === 1 ? 'var(--t-bg-muted)' : 'var(--t-text-muted)',
              border: 'none',
              cursor: page === 1 ? 'default' : 'pointer',
            }}
          >
            <ChevronLeft size={14} strokeWidth={2.5} />
          </button>

          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              onClick={() => setPage(p)}
              className="flex items-center justify-center rounded-full font-bold transition-all active:scale-90"
              style={{
                width: 28,
                height: 28,
                fontSize: 11,
                fontFamily: 'Inter, sans-serif',
                background: p === page
                  ? 'linear-gradient(135deg, var(--t-primary), var(--t-primary-end))'
                  : 'transparent',
                color: p === page ? '#fff' : 'var(--t-text-muted)',
                border: 'none',
                cursor: 'pointer',
              }}
            >
              {p}
            </button>
          ))}

          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="flex items-center justify-center rounded-full transition-all active:scale-90"
            style={{
              width: 28,
              height: 28,
              background: 'transparent',
              color: page === totalPages ? 'var(--t-bg-muted)' : 'var(--t-text-muted)',
              border: 'none',
              cursor: page === totalPages ? 'default' : 'pointer',
            }}
          >
            <ChevronRight size={14} strokeWidth={2.5} />
          </button>
        </div>
      )}
    </div>
  );
}
