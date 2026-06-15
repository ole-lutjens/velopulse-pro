export type Platform = 'strava' | 'trainingpeaks' | 'garmin';

export interface DateRange {
  from: string; // YYYY-MM-DD
  to: string;   // YYYY-MM-DD
}

export interface PlatformIds {
  strava?: number;
  garmin?: string;
  trainingpeaks?: string;
}

export interface Activity {
  date: string;           // ISO date YYYY-MM-DD
  type: string;
  duration_min: number;
  avg_power_w: number | null;       // Simple mean power (distinct from NP)
  np_w: number | null;              // Normalized Power (accounts for variability)
  np_source?: 'trainingpeaks' | 'strava' | 'calculated';
  tss: number | null;
  tss_source?: 'trainingpeaks' | 'calculated';
  if: number | null;
  ftp_recorded: number | null;
  name: string;
  // Cross-platform tracking
  platform_ids?: PlatformIds;
  // Garmin-unique
  training_effect_aerobic?: number | null;
  training_effect_anaerobic?: number | null;
  vo2_max?: number | null;
  // Temperature
  ambient_temp_c?: number | null;       // Weather (Strava, Garmin)
  core_body_temp_c?: number | null;     // CORE sensor via FIT file (Garmin)
  skin_temp_c?: number | null;          // CORE sensor via FIT file (Garmin)
}

export interface FTPTest {
  date: string;
  ftp_w: number;
  source: 'ramp_test' | '20min_test' | '8min_test' | 'manual' | 'auto_detected';
}

export interface AthleteProfile {
  weight_kg: number | null;
  ftp_current: number | null;
}

export interface ActivityData {
  activities: Activity[];
  ftp_tests: FTPTest[];
  athlete: AthleteProfile;
}

export type InsightType = 'trend' | 'gap' | 'recommendation' | 'risk';

export interface Insight {
  type: InsightType;
  title: string;
  body: string;
  metric: string | null;
  action: string | null;
}

export type TimeRange = '3m' | '6m' | '1y' | 'all';
