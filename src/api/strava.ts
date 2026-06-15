import type { DateRange } from '../types';

// Raw Strava API types
export interface StravaActivity {
  id: number;
  external_id?: string;
  name: string;
  type: string;
  sport_type?: string;
  start_date: string;
  start_date_local: string;
  elapsed_time: number;
  moving_time: number;
  distance: number;
  total_elevation_gain?: number;
  average_speed?: number;
  max_speed?: number;
  average_watts?: number;
  weighted_average_watts?: number;
  device_watts?: boolean;
  average_cadence?: number;
  average_heartrate?: number;
  max_heartrate?: number;
  average_temp?: number;
  start_latlng?: [number, number];
  trainer?: boolean;
  manual?: boolean;
}

export interface StravaAthlete {
  id: number;
  weight: number | null;
  ftp: number | null;
  firstname: string;
  lastname: string;
}

export async function checkStravaConnection(): Promise<boolean> {
  try {
    const res = await fetch('/api/strava/status');
    const data = await res.json();
    return data.connected === true;
  } catch {
    return false;
  }
}

export function initiateStravaAuth(): void {
  window.location.href = '/api/strava/authorize';
}

export async function fetchStravaActivities(range: DateRange): Promise<StravaActivity[]> {
  const after = Math.floor(new Date(range.from).getTime() / 1000);
  const before = Math.floor(new Date(range.to + 'T23:59:59').getTime() / 1000);

  const allActivities: StravaActivity[] = [];
  let page = 1;

  while (true) {
    const res = await fetch(
      `/api/strava/activities?after=${after}&before=${before}&page=${page}&per_page=200`
    );
    if (!res.ok) throw new Error(`Strava API error: ${res.status}`);

    const batch: StravaActivity[] = await res.json();
    if (!Array.isArray(batch) || batch.length === 0) break;

    allActivities.push(...batch);
    if (batch.length < 200) break;
    page++;
  }

  return allActivities;
}

export async function fetchNewStravaActivities(sinceEpoch: number): Promise<StravaActivity[]> {
  const res = await fetch(`/api/strava/activities/new?since=${sinceEpoch}`);
  if (!res.ok) throw new Error(`Strava sync error: ${res.status}`);
  return res.json();
}

export async function fetchStravaAthlete(): Promise<StravaAthlete> {
  const res = await fetch('/api/strava/athlete');
  if (!res.ok) throw new Error(`Strava athlete error: ${res.status}`);
  return res.json();
}

export async function disconnectStrava(): Promise<void> {
  await fetch('/api/strava/disconnect', { method: 'POST' });
}
