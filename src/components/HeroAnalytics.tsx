import { useState, useEffect, useRef } from 'react';
import { Zap, TrendingUp } from 'lucide-react';
import type { Platform, ActivityData } from '../types';

interface Props {
  data: ActivityData;
  platform: Platform;
}

// ─── Animated counter hook ───
function useAnimatedNumber(target: number, duration = 1200, delay = 0): number {
  const [value, setValue] = useState(0);
  const startTime = useRef<number | null>(null);
  const rafId = useRef<number>(0);

  useEffect(() => {
    const timeout = setTimeout(() => {
      const animate = (timestamp: number) => {
        if (!startTime.current) startTime.current = timestamp;
        const elapsed = timestamp - startTime.current;
        const progress = Math.min(elapsed / duration, 1);
        // Ease-out cubic
        const eased = 1 - Math.pow(1 - progress, 3);
        setValue(Math.round(eased * target));
        if (progress < 1) {
          rafId.current = requestAnimationFrame(animate);
        }
      };
      rafId.current = requestAnimationFrame(animate);
    }, delay);

    return () => {
      clearTimeout(timeout);
      cancelAnimationFrame(rafId.current);
    };
  }, [target, duration, delay]);

  return value;
}

function useAnimatedDecimal(target: number, duration = 1200, delay = 0): string {
  const [value, setValue] = useState(0);
  const startTime = useRef<number | null>(null);
  const rafId = useRef<number>(0);

  useEffect(() => {
    const timeout = setTimeout(() => {
      const animate = (timestamp: number) => {
        if (!startTime.current) startTime.current = timestamp;
        const elapsed = timestamp - startTime.current;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        setValue(eased * target);
        if (progress < 1) {
          rafId.current = requestAnimationFrame(animate);
        }
      };
      rafId.current = requestAnimationFrame(animate);
    }, delay);

    return () => {
      clearTimeout(timeout);
      cancelAnimationFrame(rafId.current);
    };
  }, [target, duration, delay]);

  return value.toFixed(1);
}

// ─── Helpers ───
function getWattsPerKg(ftp: number, weight: number): number {
  return ftp / weight;
}

function getTrend(data: ActivityData): { diff: number; label: string } {
  const tests = [...data.ftp_tests].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  );
  if (tests.length < 2) return { diff: 0, label: '+0 W' };

  const latest = tests[tests.length - 1];
  const thirtyDaysAgo = new Date(latest.date);
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const prior = [...tests]
    .reverse()
    .find((t) => new Date(t.date) <= thirtyDaysAgo);

  if (!prior) return { diff: 0, label: '+0 W' };

  const diff = latest.ftp_w - prior.ftp_w;
  const sign = diff >= 0 ? '+' : '';
  return { diff, label: `${sign}${diff} W` };
}

const platformLabels: Record<Platform, string> = {
  strava: 'STRAVA',
  trainingpeaks: 'TRAININGPEAKS',
  garmin: 'GARMIN',
};

export default function HeroAnalytics({ data, platform }: Props) {
  const ftp = data.athlete.ftp_current ?? data.ftp_tests.at(-1)?.ftp_w ?? null;
  const weight = data.athlete.weight_kg;
  const trend = getTrend(data);
  const wpkg = ftp && weight ? getWattsPerKg(ftp, weight) : 0;

  // Animated values
  const animFtp = useAnimatedNumber(ftp ?? 0, 1400, 200);
  const animWpkg = useAnimatedDecimal(wpkg, 1200, 500);
  const animTrend = useAnimatedNumber(Math.abs(trend.diff), 1000, 700);

  const trendSign = trend.diff >= 0 ? '+' : '-';

  return (
    <div className="flex flex-col gap-2.5">
      {/* Platform badge + analytics label */}
      <div className="flex items-center gap-3">
        <div
          className="flex items-center gap-1.5 px-3 py-0.5 rounded-full"
          style={{ background: 'var(--t-primary-glow)' }}
        >
          <Zap size={12} style={{ color: 'var(--t-primary)' }} fill="var(--t-primary)" />
          <span
            className="font-bold"
            style={{
              fontSize: 11,
              letterSpacing: '0.1em',
              color: 'var(--t-primary)',
              fontFamily: 'Inter, sans-serif',
            }}
          >
            {platformLabels[platform]}
          </span>
        </div>
        <span
          className="font-bold"
          style={{
            fontSize: 11,
            letterSpacing: '0.1em',
            color: 'var(--t-text-muted)',
            fontFamily: 'Inter, sans-serif',
          }}
        >
          HIGH-DENSITY ANALYTICS
        </span>
      </div>

      {/* FTP hero — centered */}
      <div className="flex flex-col items-center">
        <div className="flex items-baseline gap-2">
          <span
            className="font-bold leading-none"
            style={{
              fontFamily: 'Lexend, sans-serif',
              fontSize: '4rem',
              color: 'var(--t-text)',
            }}
          >
            {ftp !== null ? animFtp : '—'}
          </span>
          <span
            className="font-semibold"
            style={{
              fontSize: '1.25rem',
              color: 'var(--t-text-muted)',
              fontFamily: 'Inter, sans-serif',
            }}
          >
            W
          </span>
        </div>
      </div>

      {/* Metric cards row */}
      <div className="grid grid-cols-2 gap-2.5">
        {/* Power / Weight card */}
        <div
          className="rounded-xl px-3.5 py-3 transition-colors duration-300"
          style={{ background: 'var(--t-bg-card)' }}
        >
          <span
            className="font-bold block mb-1"
            style={{
              fontSize: 10,
              letterSpacing: '0.1em',
              color: 'var(--t-text-muted)',
              fontFamily: 'Inter, sans-serif',
            }}
          >
            POWER / WEIGHT
          </span>
          <div className="flex items-baseline gap-1">
            <span
              className="font-bold"
              style={{
                fontSize: '1.5rem',
                color: 'var(--t-text)',
                fontFamily: 'Lexend, sans-serif',
              }}
            >
              {ftp && weight ? animWpkg : '—'}
            </span>
            <span
              className="font-medium"
              style={{
                fontSize: 13,
                color: 'var(--t-text-muted)',
                fontFamily: 'Inter, sans-serif',
              }}
            >
              W/kg
            </span>
          </div>
        </div>

        {/* Trend card (replaces Current Zone) */}
        <div
          className="rounded-xl px-3.5 py-3 transition-colors duration-300"
          style={{ background: 'var(--t-bg-card)' }}
        >
          <span
            className="font-bold block mb-1"
            style={{
              fontSize: 10,
              letterSpacing: '0.1em',
              color: 'var(--t-text-muted)',
              fontFamily: 'Inter, sans-serif',
            }}
          >
            LAST 30 DAYS
          </span>
          <div className="flex items-center gap-1.5">
            <TrendingUp
              size={18}
              strokeWidth={2.5}
              style={{ color: 'var(--t-primary)' }}
            />
            <span
              className="font-bold"
              style={{
                fontSize: '1.5rem',
                color: 'var(--t-primary)',
                fontFamily: 'Lexend, sans-serif',
              }}
            >
              {trendSign}{animTrend} W
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
