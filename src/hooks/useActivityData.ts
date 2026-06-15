import { useState, useCallback } from 'react';
import type { Platform, DateRange, Activity, FTPTest, AthleteProfile, ActivityData } from '../types';
import { fetchStravaActivities, fetchStravaAthlete, fetchNewStravaActivities } from '../api/strava';
import { normalizeStravaActivity, normalizeStravaAthlete, detectFTPTests, filterRides } from '../api/normalizers';
import { mergeActivityBatch } from '../api/dedup';

const STORAGE_KEYS = {
  activities: 'velopulse:activities',
  ftpTests: 'velopulse:ftp_tests',
  athlete: 'velopulse:athlete',
  lastSync: (p: string) => `velopulse:lastSync:${p}`,
};

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveToStorage(key: string, value: unknown): void {
  localStorage.setItem(key, JSON.stringify(value));
}

export interface UseActivityDataReturn {
  data: ActivityData | null;
  isLoading: boolean;
  isSyncing: boolean;
  error: string | null;
  lastSyncMessage: string | null;
  sync: (platform: Platform, dateRange: DateRange) => Promise<void>;
  incrementalSync: (platform: Platform) => Promise<{ newCount: number }>;
  clear: (platform?: Platform) => void;
}

export function useActivityData(): UseActivityDataReturn {
  const [activities, setActivities] = useState<Activity[]>(
    () => loadFromStorage(STORAGE_KEYS.activities, [])
  );
  const [ftpTests, setFtpTests] = useState<FTPTest[]>(
    () => loadFromStorage(STORAGE_KEYS.ftpTests, [])
  );
  const [athlete, setAthlete] = useState<AthleteProfile>(
    () => loadFromStorage(STORAGE_KEYS.athlete, { weight_kg: null, ftp_current: null })
  );
  const [isLoading, setIsLoading] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastSyncMessage, setLastSyncMessage] = useState<string | null>(null);

  const data: ActivityData | null =
    activities.length > 0
      ? { activities, ftp_tests: ftpTests, athlete }
      : null;

  // Full sync: fetch all activities in date range
  const sync = useCallback(async (platform: Platform, dateRange: DateRange) => {
    setIsLoading(true);
    setError(null);
    setLastSyncMessage(null);

    try {
      if (platform === 'strava') {
        // Fetch athlete profile first for FTP
        const rawAthlete = await fetchStravaAthlete();
        const normalizedAthlete = normalizeStravaAthlete(rawAthlete);
        setAthlete(normalizedAthlete);
        saveToStorage(STORAGE_KEYS.athlete, normalizedAthlete);

        // Fetch activities
        const rawActivities = await fetchStravaActivities(dateRange);
        const rides = filterRides(rawActivities);
        const normalized = rides.map((r) =>
          normalizeStravaActivity(r, normalizedAthlete.ftp_current)
        );

        // Merge with existing (dedup)
        const { merged, newCount } = mergeActivityBatch(activities, normalized);
        setActivities(merged);
        saveToStorage(STORAGE_KEYS.activities, merged);

        // Detect FTP tests
        const detected = detectFTPTests(merged, normalizedAthlete.ftp_current);
        const allTests = [...ftpTests];
        for (const test of detected) {
          const exists = allTests.some((t) => t.date === test.date);
          if (!exists) allTests.push(test);
        }
        allTests.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
        setFtpTests(allTests);
        saveToStorage(STORAGE_KEYS.ftpTests, allTests);

        // Update last sync timestamp
        saveToStorage(STORAGE_KEYS.lastSync('strava'), Math.floor(Date.now() / 1000));

        setLastSyncMessage(`${newCount} new rides imported from Strava`);
      }
      // TODO: garmin, trainingpeaks
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sync failed');
    } finally {
      setIsLoading(false);
    }
  }, [activities, ftpTests]);

  // Incremental sync: fetch only new activities since last sync
  const incrementalSync = useCallback(async (platform: Platform): Promise<{ newCount: number }> => {
    setIsSyncing(true);
    setError(null);

    try {
      if (platform === 'strava') {
        const lastSync = loadFromStorage<number>(STORAGE_KEYS.lastSync('strava'), 0);
        if (!lastSync) return { newCount: 0 };

        const rawNew = await fetchNewStravaActivities(lastSync);
        if (rawNew.length === 0) {
          setLastSyncMessage('Already up to date');
          return { newCount: 0 };
        }

        const athleteProfile = loadFromStorage<AthleteProfile>(STORAGE_KEYS.athlete, { weight_kg: null, ftp_current: null });
        const rides = filterRides(rawNew);
        const normalized = rides.map((r) =>
          normalizeStravaActivity(r, athleteProfile.ftp_current)
        );

        const { merged, newCount } = mergeActivityBatch(activities, normalized);
        setActivities(merged);
        saveToStorage(STORAGE_KEYS.activities, merged);

        saveToStorage(STORAGE_KEYS.lastSync('strava'), Math.floor(Date.now() / 1000));

        if (newCount > 0) {
          setLastSyncMessage(`${newCount} new ride${newCount > 1 ? 's' : ''} imported`);
        } else {
          setLastSyncMessage('Already up to date');
        }

        return { newCount };
      }

      return { newCount: 0 };
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sync failed');
      return { newCount: 0 };
    } finally {
      setIsSyncing(false);
    }
  }, [activities]);

  // Clear data — optionally per-platform
  const clear = useCallback((platform?: Platform) => {
    if (!platform) {
      // Clear everything
      setActivities([]);
      setFtpTests([]);
      setAthlete({ weight_kg: null, ftp_current: null });
      localStorage.removeItem(STORAGE_KEYS.activities);
      localStorage.removeItem(STORAGE_KEYS.ftpTests);
      localStorage.removeItem(STORAGE_KEYS.athlete);
      localStorage.removeItem(STORAGE_KEYS.lastSync('strava'));
      localStorage.removeItem(STORAGE_KEYS.lastSync('garmin'));
      localStorage.removeItem(STORAGE_KEYS.lastSync('trainingpeaks'));
      setLastSyncMessage(null);
    } else {
      // Remove only activities from this platform
      const filtered = activities.filter(
        (a) => !a.platform_ids || !a.platform_ids[platform]
      );
      setActivities(filtered);
      saveToStorage(STORAGE_KEYS.activities, filtered);
      localStorage.removeItem(STORAGE_KEYS.lastSync(platform));
      setLastSyncMessage(`${platform} data deleted`);
    }
  }, [activities]);

  return { data, isLoading, isSyncing, error, lastSyncMessage, sync, incrementalSync, clear };
}
