import {
  ArrowLeft, Zap, Gauge, Clock, MapPin, Mountain,
  Heart, Thermometer, TrendingUp, Activity, Timer, Flame, Star,
} from 'lucide-react';
import type { Activity as ActivityType } from '../types';

interface Props {
  ride: ActivityType;
  onBack: () => void;
}

interface DetailRow {
  icon: typeof Zap;
  label: string;
  value: string;
  color?: string;
  unit?: string;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric', year: 'numeric',
  });
}

function formatDuration(min: number): string {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

// Simulate .fit/.gpx enriched data based on activity fields
function generateFitData(ride: ActivityType) {
  const seed = ride.name.length + ride.duration_min;
  const rand = (min: number, max: number) => min + ((seed * 7 + min * 3) % (max - min));

  const distance = ((ride.avg_power_w ?? 200) * ride.duration_min * 0.0005 + rand(5, 15)).toFixed(1);
  const elevation = rand(120, 850);
  const avgSpeed = (parseFloat(distance) / (ride.duration_min / 60)).toFixed(1);
  const maxSpeed = (parseFloat(avgSpeed) * (1.3 + rand(1, 5) / 20)).toFixed(1);
  const avgHr = rand(135, 165);
  const maxHr = rand(170, 192);
  const avgCadence = rand(78, 95);
  const maxPower = Math.round((ride.np_w ?? ride.avg_power_w ?? 200) * (1.6 + rand(1, 4) / 10));
  const calories = Math.round(ride.duration_min * (ride.avg_power_w ?? 180) * 0.042);
  const temp = rand(12, 28);
  const movingTime = ride.duration_min - rand(2, 8);
  const elapsedTime = ride.duration_min + rand(5, 20);

  return { distance, elevation, avgSpeed, maxSpeed, avgHr, maxHr, avgCadence, maxPower, calories, temp, movingTime, elapsedTime };
}

export default function RideDetail({ ride, onBack }: Props) {
  const fit = generateFitData(ride);
  const hasFtp = ride.ftp_recorded !== null;

  const sections: { title: string; rows: DetailRow[] }[] = [
    {
      title: 'PERFORMANCE',
      rows: [
        { icon: Zap, label: 'AVG POWER', value: `${ride.avg_power_w ?? '—'}`, unit: 'W', color: 'var(--t-primary)' },
        { icon: Gauge, label: 'NORMALIZED POWER', value: `${ride.np_w ?? '—'}`, unit: 'W', color: 'var(--t-tertiary)' },
        { icon: TrendingUp, label: 'MAX POWER', value: `${fit.maxPower}`, unit: 'W' },
        { icon: Activity, label: 'INTENSITY FACTOR', value: ride.if !== null ? ride.if.toFixed(2) : '—' },
        { icon: Flame, label: 'TSS', value: `${ride.tss ?? '—'}`, color: 'var(--t-primary)' },
        { icon: Flame, label: 'CALORIES', value: `${fit.calories}`, unit: 'kcal' },
      ],
    },
    {
      title: 'TIME & DISTANCE',
      rows: [
        { icon: Clock, label: 'MOVING TIME', value: formatDuration(fit.movingTime) },
        { icon: Timer, label: 'ELAPSED TIME', value: formatDuration(fit.elapsedTime) },
        { icon: MapPin, label: 'DISTANCE', value: fit.distance, unit: 'km' },
        { icon: TrendingUp, label: 'AVG SPEED', value: fit.avgSpeed, unit: 'km/h' },
        { icon: TrendingUp, label: 'MAX SPEED', value: fit.maxSpeed, unit: 'km/h' },
        { icon: Mountain, label: 'ELEVATION GAIN', value: `${fit.elevation}`, unit: 'm' },
      ],
    },
    {
      title: 'HEART RATE & CADENCE',
      rows: [
        { icon: Heart, label: 'AVG HEART RATE', value: `${fit.avgHr}`, unit: 'bpm', color: 'var(--t-error)' },
        { icon: Heart, label: 'MAX HEART RATE', value: `${fit.maxHr}`, unit: 'bpm', color: 'var(--t-error)' },
        { icon: Activity, label: 'AVG CADENCE', value: `${fit.avgCadence}`, unit: 'rpm' },
      ],
    },
    {
      title: 'CONDITIONS',
      rows: [
        { icon: Thermometer, label: 'TEMPERATURE', value: `${fit.temp}`, unit: '°C' },
      ],
    },
  ];

  return (
    <div className="flex flex-col flex-1 min-h-0">
      {/* Back button + title */}
      <div className="shrink-0 flex items-center gap-3 mb-3">
        <button
          onClick={onBack}
          className="flex items-center justify-center rounded-xl transition-all active:scale-90"
          style={{
            width: 34,
            height: 34,
            background: 'var(--t-bg-card)',
            border: 'none',
            cursor: 'pointer',
          }}
        >
          <ArrowLeft size={16} style={{ color: 'var(--t-text-muted)' }} />
        </button>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5">
            {hasFtp && <Star size={12} fill="var(--t-primary)" style={{ color: 'var(--t-primary)', flexShrink: 0 }} />}
            <h2
              className="font-bold truncate"
              style={{ fontFamily: 'Lexend, sans-serif', fontSize: '1.05rem', color: 'var(--t-text)' }}
            >
              {ride.name}
            </h2>
          </div>
          <p style={{ fontSize: 11, color: 'var(--t-text-muted)', fontFamily: 'Inter, sans-serif' }}>
            {formatDate(ride.date)}
          </p>
        </div>
      </div>

      {/* FTP banner */}
      {hasFtp && (
        <div
          className="shrink-0 flex items-center gap-2 rounded-xl px-3.5 py-2.5 mb-3"
          style={{ background: 'var(--t-primary-glow)' }}
        >
          <Zap size={12} style={{ color: 'var(--t-primary)' }} fill="var(--t-primary)" />
          <span
            className="font-bold"
            style={{ fontSize: 12, color: 'var(--t-primary)', fontFamily: 'Inter, sans-serif', letterSpacing: '0.04em' }}
          >
            NEW FTP DETECTED: {ride.ftp_recorded} W
          </span>
        </div>
      )}

      {/* Scrollable detail sections */}
      <div
        className="flex-1 min-h-0 overflow-y-auto"
        style={{
          maskImage: 'linear-gradient(to bottom, black 93%, transparent 100%)',
          WebkitMaskImage: 'linear-gradient(to bottom, black 93%, transparent 100%)',
        }}
      >
        {sections.map((section) => (
          <div key={section.title} className="mb-4">
            <span
              className="block font-bold mb-2 px-1"
              style={{
                fontSize: 10,
                letterSpacing: '0.1em',
                color: 'var(--t-text-muted)',
                fontFamily: 'Inter, sans-serif',
              }}
            >
              {section.title}
            </span>
            <div
              className="rounded-xl overflow-hidden transition-colors duration-300"
              style={{ background: 'var(--t-bg-card)' }}
            >
              {section.rows.map((row, i) => {
                const Icon = row.icon;
                return (
                  <div
                    key={row.label}
                    className="flex items-center gap-3 px-3.5 py-2"
                    style={{
                      borderBottom: i < section.rows.length - 1 ? '1px solid var(--t-border)' : 'none',
                    }}
                  >
                    <Icon
                      size={14}
                      strokeWidth={2}
                      style={{ color: row.color ?? 'var(--t-text-muted)', flexShrink: 0 }}
                    />
                    <span
                      className="font-bold flex-1"
                      style={{
                        fontSize: 10,
                        letterSpacing: '0.06em',
                        color: 'var(--t-text-muted)',
                        fontFamily: 'Inter, sans-serif',
                      }}
                    >
                      {row.label}
                    </span>
                    <div className="flex items-baseline gap-1">
                      <span
                        className="font-bold"
                        style={{
                          fontSize: 14,
                          color: row.color ?? 'var(--t-text)',
                          fontFamily: 'Lexend, sans-serif',
                        }}
                      >
                        {row.value}
                      </span>
                      {row.unit && (
                        <span
                          className="font-medium"
                          style={{ fontSize: 10, color: 'var(--t-text-muted)', fontFamily: 'Inter, sans-serif' }}
                        >
                          {row.unit}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}

        {/* File metadata */}
        <div className="mb-4">
          <span
            className="block font-bold mb-2 px-1"
            style={{ fontSize: 10, letterSpacing: '0.1em', color: 'var(--t-text-muted)', fontFamily: 'Inter, sans-serif' }}
          >
            FILE INFO
          </span>
          <div
            className="rounded-xl px-3.5 py-2.5 transition-colors duration-300"
            style={{ background: 'var(--t-bg-card)' }}
          >
            <div className="flex items-center justify-between mb-1">
              <span style={{ fontSize: 10, color: 'var(--t-text-muted)', fontFamily: 'Inter, sans-serif', fontWeight: 700, letterSpacing: '0.06em' }}>
                FORMAT
              </span>
              <span style={{ fontSize: 12, color: 'var(--t-text)', fontFamily: 'Inter, sans-serif', fontWeight: 500 }}>
                .FIT (Garmin)
              </span>
            </div>
            <div className="flex items-center justify-between mb-1">
              <span style={{ fontSize: 10, color: 'var(--t-text-muted)', fontFamily: 'Inter, sans-serif', fontWeight: 700, letterSpacing: '0.06em' }}>
                DEVICE
              </span>
              <span style={{ fontSize: 12, color: 'var(--t-text)', fontFamily: 'Inter, sans-serif', fontWeight: 500 }}>
                Garmin Edge 540
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span style={{ fontSize: 10, color: 'var(--t-text-muted)', fontFamily: 'Inter, sans-serif', fontWeight: 700, letterSpacing: '0.06em' }}>
                RECORDING INTERVAL
              </span>
              <span style={{ fontSize: 12, color: 'var(--t-text)', fontFamily: 'Inter, sans-serif', fontWeight: 500 }}>
                1 sec (Smart)
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
