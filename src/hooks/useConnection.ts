import { useState, useEffect, useCallback } from 'react';
import type { Platform } from '../types';
import { checkStravaConnection, initiateStravaAuth, disconnectStrava } from '../api/strava';

const STORAGE_KEY = (p: Platform) => `velopulse:connection:${p}`;

export interface UseConnectionReturn {
  connections: Record<Platform, boolean>;
  isConnecting: boolean;
  connect: (platform: Platform) => void;
  disconnect: (platform: Platform) => Promise<void>;
  checkAll: () => Promise<void>;
}

export function useConnection(): UseConnectionReturn {
  const [connections, setConnections] = useState<Record<Platform, boolean>>({
    strava: localStorage.getItem(STORAGE_KEY('strava')) === 'true',
    garmin: localStorage.getItem(STORAGE_KEY('garmin')) === 'true',
    trainingpeaks: localStorage.getItem(STORAGE_KEY('trainingpeaks')) === 'true',
  });
  const [isConnecting, setIsConnecting] = useState(false);

  // Check query params for OAuth callback or error
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const connected = params.get('connected') as Platform | null;
    const error = params.get('error');

    if (connected && ['strava', 'garmin', 'trainingpeaks'].includes(connected)) {
      setConnections((prev) => ({ ...prev, [connected]: true }));
      localStorage.setItem(STORAGE_KEY(connected), 'true');
    }

    if (error) {
      console.warn(`[OAuth] ${error} — check .env configuration`);
    }

    // Clean up URL
    if (connected || error) {
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, []);

  const connect = useCallback((platform: Platform) => {
    setIsConnecting(true);
    if (platform === 'strava') {
      initiateStravaAuth(); // Redirects away
    }
    // TODO: garmin, trainingpeaks
  }, []);

  const disconnect = useCallback(async (platform: Platform) => {
    if (platform === 'strava') {
      await disconnectStrava();
    }
    setConnections((prev) => ({ ...prev, [platform]: false }));
    localStorage.removeItem(STORAGE_KEY(platform));
  }, []);

  const checkAll = useCallback(async () => {
    const stravaOk = await checkStravaConnection();
    setConnections((prev) => {
      const updated = { ...prev, strava: stravaOk };
      localStorage.setItem(STORAGE_KEY('strava'), String(stravaOk));
      return updated;
    });
  }, []);

  return { connections, isConnecting, connect, disconnect, checkAll };
}
