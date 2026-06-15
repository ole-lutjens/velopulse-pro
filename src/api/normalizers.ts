import type { Activity, FTPTest, AthleteProfile } from '../types';
import type { StravaActivity, StravaAthlete } from './strava';

export function normalizeStravaActivity(raw: StravaActivity, athleteFtp: number | null): Activity {
  const avgPower = raw.average_watts ?? null;
  const np = raw.weighted_average_watts ?? null;
  const intensityFactor = np && athleteFtp ? np / athleteFtp : null;
  const durationSec = raw.elapsed_time;
  const durationMin = Math.round(durationSec / 60);

  // Calculate TSS: (duration_sec × NP × IF) / (FTP × 3600) × 100
  let tss: number | null = null;
  if (np && intensityFactor && athleteFtp) {
    tss = Math.round((durationSec * np * intensityFactor) / (athleteFtp * 3600) * 100);
  }

  return {
    date: raw.start_date_local.slice(0, 10), // YYYY-MM-DD
    type: raw.type,
    duration_min: durationMin,
    avg_power_w: avgPower,
    np_w: np,
    np_source: np ? 'strava' : undefined,
    tss,
    tss_source: tss ? 'calculated' : undefined,
    if: intensityFactor ? parseFloat(intensityFactor.toFixed(2)) : null,
    ftp_recorded: null, // Detected separately
    name: raw.name,
    platform_ids: { strava: raw.id },
    ambient_temp_c: raw.average_temp ?? null,
  };
}

export function normalizeStravaAthlete(raw: StravaAthlete): AthleteProfile {
  return {
    weight_kg: raw.weight ?? null,
    ftp_current: raw.ftp ?? null,
  };
}

/**
 * Auto-detect FTP tests from activities.
 * Criteria: 20-60 min ride, IF > 0.95, name contains "test", "ramp", or "ftp"
 */
export function detectFTPTests(activities: Activity[], athleteFtp: number | null): FTPTest[] {
  if (!athleteFtp) return [];

  const testKeywords = /\b(ftp|test|ramp|20.?min|8.?min)\b/i;

  return activities
    .filter((a) => {
      if (a.duration_min < 20 || a.duration_min > 60) return false;
      if (!a.if || a.if < 0.95) return false;
      if (!testKeywords.test(a.name)) return false;
      return true;
    })
    .map((a) => ({
      date: a.date,
      ftp_w: a.np_w ?? Math.round((a.avg_power_w ?? 0) * 0.95),
      source: 'auto_detected' as const,
    }));
}

/**
 * Filter to only cycling activities (rides)
 */
export function filterRides(activities: StravaActivity[]): StravaActivity[] {
  const rideTypes = new Set(['Ride', 'VirtualRide', 'EBikeRide', 'Handcycle', 'Velomobile']);
  return activities.filter((a) => rideTypes.has(a.type) || rideTypes.has(a.sport_type ?? ''));
}
