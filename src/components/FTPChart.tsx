import { useState } from 'react';
import {
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import type { ActivityData } from '../types';

type ChartRange = 'weekly' | 'monthly';

interface Props {
  data: ActivityData;
}

// Aggregate activities by month for the chart
function aggregateMonthly(data: ActivityData) {
  const months: Record<string, { tss: number; count: number }> = {};

  for (const a of data.activities) {
    const d = new Date(a.date);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    if (!months[key]) months[key] = { tss: 0, count: 0 };
    months[key].tss += a.tss ?? 0;
    months[key].count++;
  }

  // Merge with FTP tests
  const ftpByMonth: Record<string, number> = {};
  for (const t of data.ftp_tests) {
    const d = new Date(t.date);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    ftpByMonth[key] = t.ftp_w;
  }

  // Get all unique months and sort
  const allKeys = [...new Set([...Object.keys(months), ...Object.keys(ftpByMonth)])].sort();

  // Carry FTP forward so the line is continuous
  let lastFtp: number | undefined;
  return allKeys.map((key) => {
    const ftp = ftpByMonth[key] ?? lastFtp;
    if (ftp) lastFtp = ftp;
    const d = new Date(key + '-15');
    return {
      month: d.toLocaleDateString('en-US', { month: 'short' }).toUpperCase(),
      tss: months[key]?.tss ?? 0,
      ftp: ftp ?? null,
    };
  });
}

function aggregateWeekly(data: ActivityData) {
  const weeks: Record<string, { tss: number; label: string }> = {};

  for (const a of data.activities) {
    const d = new Date(a.date);
    // ISO week start (Monday)
    const day = d.getDay() || 7;
    const monday = new Date(d);
    monday.setDate(d.getDate() - day + 1);
    const key = monday.toISOString().slice(0, 10);
    if (!weeks[key]) {
      weeks[key] = {
        tss: 0,
        label: monday.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      };
    }
    weeks[key].tss += a.tss ?? 0;
  }

  const ftpByWeek: Record<string, number> = {};
  for (const t of data.ftp_tests) {
    const d = new Date(t.date);
    const day = d.getDay() || 7;
    const monday = new Date(d);
    monday.setDate(d.getDate() - day + 1);
    const key = monday.toISOString().slice(0, 10);
    ftpByWeek[key] = t.ftp_w;
  }

  const allKeys = [...new Set([...Object.keys(weeks), ...Object.keys(ftpByWeek)])].sort();

  let lastFtp: number | undefined;
  return allKeys.map((key) => {
    const ftp = ftpByWeek[key] ?? lastFtp;
    if (ftp) lastFtp = ftp;
    return {
      month: weeks[key]?.label ?? new Date(key).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      tss: weeks[key]?.tss ?? 0,
      ftp: ftp ?? null,
    };
  });
}

interface TooltipProps {
  active?: boolean;
  payload?: Array<{ dataKey: string; value: number; color: string }>;
  label?: string;
}

function ChartTooltip({ active, payload, label }: TooltipProps) {
  if (!active || !payload?.length) return null;
  return (
    <div
      style={{
        background: 'var(--t-bg-elevated)',
        border: '1px solid var(--t-border)',
        borderRadius: 12,
        padding: '10px 14px',
        fontFamily: 'Inter, sans-serif',
      }}
    >
      <div style={{ fontSize: 11, color: 'var(--t-text-muted)', fontWeight: 700, letterSpacing: '0.06em', marginBottom: 6 }}>
        {label}
      </div>
      {payload.map((p) => (
        <div key={p.dataKey} style={{ fontSize: 13, fontWeight: 600, color: p.color, marginBottom: 2 }}>
          {p.dataKey === 'ftp' ? `FTP: ${p.value} W` : `TSS: ${p.value}`}
        </div>
      ))}
    </div>
  );
}

export default function FTPChart({ data }: Props) {
  const [range, setRange] = useState<ChartRange>('monthly');

  const chartData = range === 'monthly' ? aggregateMonthly(data) : aggregateWeekly(data);
  const hasFTP = chartData.some((d) => d.ftp !== null);

  if (!hasFTP && chartData.length === 0) {
    return (
      <div
        className="rounded-2xl p-5 flex items-center justify-center transition-colors duration-300"
        style={{ background: 'var(--t-bg-card)', height: 300 }}
      >
        <p style={{ color: 'var(--t-text-muted)', fontFamily: 'Inter, sans-serif', fontSize: 14 }}>
          No FTP data yet
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col flex-1 min-h-0">
      {/* Header row */}
      <div className="flex items-start justify-between gap-3 shrink-0">
        <div className="flex-1 min-w-0">
          <h2
            className="font-bold"
            style={{
              fontFamily: 'Lexend, sans-serif',
              fontSize: '0.95rem',
              color: 'var(--t-text)',
              lineHeight: 1.3,
            }}
          >
            FTP & TSS Projection
          </h2>
          <p
            style={{
              fontSize: 10,
              color: 'var(--t-text-muted)',
              fontFamily: 'Inter, sans-serif',
              lineHeight: 1.3,
              margin: 0,
            }}
          >
            90-Day Trend
          </p>
        </div>

        {/* Range toggle */}
        <div
          className="flex rounded-full shrink-0 p-0.5"
          style={{ background: 'var(--t-bg-muted)' }}
        >
          {(['weekly', 'monthly'] as ChartRange[]).map((r) => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className="px-3 py-1.5 rounded-full font-bold transition-all active:scale-95"
              style={{
                fontSize: 10,
                letterSpacing: '0.08em',
                fontFamily: 'Inter, sans-serif',
                background: range === r
                  ? 'linear-gradient(135deg, var(--t-primary), var(--t-primary-end))'
                  : 'transparent',
                color: range === r ? '#fff' : 'var(--t-text-muted)',
              }}
            >
              {r.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {/* Chart */}
      <div
        className="rounded-2xl -mx-2 transition-colors duration-300 flex-1 min-h-0 mt-1"
      >
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={chartData} margin={{ top: 8, right: 8, bottom: 0, left: -20 }}>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="var(--t-border)"
              strokeOpacity={0.3}
              vertical={false}
            />
            <XAxis
              dataKey="month"
              tick={{
                fontSize: 10,
                fontWeight: 700,
                fill: 'var(--t-text-muted)',
                fontFamily: 'Inter, sans-serif',
              }}
              tickLine={false}
              axisLine={false}
              dy={8}
            />
            <YAxis
              yAxisId="tss"
              orientation="left"
              tick={false}
              axisLine={false}
              tickLine={false}
              width={0}
            />
            <YAxis
              yAxisId="ftp"
              orientation="right"
              tick={false}
              axisLine={false}
              tickLine={false}
              width={0}
              domain={['dataMin - 20', 'dataMax + 20']}
            />
            <Tooltip content={<ChartTooltip />} cursor={false} />
            <Bar
              yAxisId="tss"
              dataKey="tss"
              fill="var(--t-secondary)"
              radius={[4, 4, 0, 0]}
              barSize={28}
              opacity={0.7}
            />
            <Line
              yAxisId="ftp"
              type="monotone"
              dataKey="ftp"
              stroke="var(--t-primary)"
              strokeWidth={3}
              dot={{
                r: 4,
                fill: 'var(--t-primary)',
                stroke: 'var(--t-bg)',
                strokeWidth: 2,
              }}
              activeDot={{
                r: 6,
                fill: 'var(--t-primary)',
                stroke: 'var(--t-bg)',
                strokeWidth: 2,
              }}
              connectNulls
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
