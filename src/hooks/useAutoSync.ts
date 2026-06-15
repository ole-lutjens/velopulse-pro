import { useEffect, useRef } from 'react';
import type { Platform } from '../types';

const SYNC_INTERVAL_MS = 15 * 60 * 1000; // 15 minutes

/**
 * Automatically sync connected platforms at a regular interval.
 * Also syncs once on mount.
 */
export function useAutoSync(
  connections: Record<Platform, boolean>,
  incrementalSync: (platform: Platform) => Promise<{ newCount: number }>,
) {
  const intervalRef = useRef<ReturnType<typeof setInterval>>(undefined);

  useEffect(() => {
    const connectedPlatforms = (Object.entries(connections) as [Platform, boolean][])
      .filter(([, connected]) => connected)
      .map(([platform]) => platform);

    if (connectedPlatforms.length === 0) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      return;
    }

    // Sync once on mount (after a short delay to let UI settle)
    const initialTimeout = setTimeout(() => {
      for (const platform of connectedPlatforms) {
        incrementalSync(platform);
      }
    }, 2000);

    // Then every 15 minutes
    intervalRef.current = setInterval(() => {
      for (const platform of connectedPlatforms) {
        incrementalSync(platform);
      }
    }, SYNC_INTERVAL_MS);

    return () => {
      clearTimeout(initialTimeout);
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [connections, incrementalSync]);
}
