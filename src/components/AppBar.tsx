import { useRef, useEffect } from 'react';
import { Search, X } from 'lucide-react';

interface Props {
  onSearchOpen?: () => void;
  onSearchClose?: () => void;
  searchOpen?: boolean;
  searchQuery?: string;
  onSearchChange?: (q: string) => void;
  isSyncing?: boolean;
}

export default function AppBar({ searchOpen, searchQuery, onSearchOpen, onSearchClose, onSearchChange, isSyncing }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (searchOpen && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 300);
    }
  }, [searchOpen]);

  return (
    <div className="flex items-center justify-between px-1 pb-2 gap-2">
      {/* Left: Avatar + Title (collapses when search is open) */}
      <div
        className="flex items-center gap-3 shrink-0 transition-all duration-300"
        style={{
          width: searchOpen ? 'auto' : undefined,
          minWidth: 0,
        }}
      >
        <div
          className="rounded-full overflow-hidden shrink-0"
          style={{
            width: 38,
            height: 38,
            background: 'var(--t-avatar-bg)',
            border: '2px solid var(--t-border)',
            transition: 'all 0.3s ease',
            ...(searchOpen ? { width: 30, height: 30 } : {}),
          }}
        >
          <svg viewBox="0 0 38 38" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="19" cy="14" r="7" fill="var(--t-avatar-fill)" />
            <ellipse cx="19" cy="34" rx="13" ry="11" fill="var(--t-avatar-fill)" />
          </svg>
        </div>
        <span
          className="font-bold italic tracking-wide whitespace-nowrap overflow-hidden transition-all duration-300"
          style={{
            color: 'var(--t-primary)',
            fontFamily: 'Lexend, sans-serif',
            fontSize: searchOpen ? '0.85rem' : '1.125rem',
            maxWidth: searchOpen ? 36 : 200,
            opacity: 1,
          }}
        >
          {searchOpen ? 'VPP' : 'VeloPulse Pro'}
        </span>
      </div>

      {/* Right: Search bar (expands) or search icon */}
      {searchOpen ? (
        <div
          className="flex items-center gap-2 flex-1 rounded-full px-3 py-1.5 transition-all duration-300"
          style={{
            background: 'var(--t-bg-card)',
            border: '1px solid var(--t-border)',
          }}
        >
          <Search size={14} style={{ color: 'var(--t-text-muted)', flexShrink: 0 }} />
          <input
            ref={inputRef}
            type="text"
            value={searchQuery ?? ''}
            onChange={(e) => onSearchChange?.(e.target.value)}
            placeholder="Search rides, FTP, dates..."
            className="flex-1 bg-transparent outline-none font-medium"
            style={{
              fontSize: 13,
              color: 'var(--t-text)',
              fontFamily: 'Inter, sans-serif',
              border: 'none',
              minWidth: 0,
            }}
          />
          <button
            onClick={onSearchClose}
            className="flex items-center justify-center rounded-full shrink-0 transition-all active:scale-90"
            style={{
              width: 24,
              height: 24,
              background: 'var(--t-bg-muted)',
              border: 'none',
              cursor: 'pointer',
            }}
          >
            <X size={12} style={{ color: 'var(--t-text-muted)' }} />
          </button>
        </div>
      ) : (
        <div className="flex items-center gap-1">
          {isSyncing && (
            <div
              className="w-2 h-2 rounded-full animate-pulse"
              style={{ background: 'var(--t-primary)' }}
            />
          )}
          <button
            onClick={onSearchOpen}
            className="flex items-center justify-center rounded-xl transition-all active:scale-95 hover:bg-[var(--t-bg-elevated)]"
            style={{ width: 40, height: 40 }}
          >
            <Search size={20} strokeWidth={2} style={{ color: 'var(--t-text-muted)' }} />
          </button>
        </div>
      )}
    </div>
  );
}
