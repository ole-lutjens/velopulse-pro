import { useState, useEffect } from 'react';
import type { Platform, ActivityData, DateRange } from './types';
import type { Activity } from './types';
import PlatformSelector from './components/PlatformSelector';
import AppBar from './components/AppBar';
import HeroAnalytics from './components/HeroAnalytics';
import FTPChart from './components/FTPChart';
import TrainingScreen from './components/TrainingScreen';
import ProfileScreen from './components/ProfileScreen';
import InsightsScreen from './components/InsightsScreen';
import SearchOverlay from './components/SearchOverlay';
import RideDetail from './components/RideDetail';
import BottomNav from './components/BottomNav';
import ThemeToggle from './components/ThemeToggle';
import type { NavTab } from './components/BottomNav';
import { useActivityData } from './hooks/useActivityData';
import { useConnection } from './hooks/useConnection';
import { useAutoSync } from './hooks/useAutoSync';

// Fallback mock data for UI development when no real data is connected
const MOCK_DATA: ActivityData = {
  activities: [
    { date: '2025-08-03', type: 'Ride', duration_min: 90, avg_power_w: 185, np_w: 205, tss: 95, if: 0.78, ftp_recorded: null, name: 'Sunday Long Ride' },
    { date: '2025-08-07', type: 'Ride', duration_min: 60, avg_power_w: 210, np_w: 235, tss: 72, if: 0.89, ftp_recorded: null, name: 'Threshold Intervals' },
    { date: '2025-08-12', type: 'Ride', duration_min: 75, avg_power_w: 178, np_w: 198, tss: 68, if: 0.75, ftp_recorded: null, name: 'Endurance Ride' },
    { date: '2025-08-19', type: 'Ride', duration_min: 55, avg_power_w: 220, np_w: 242, tss: 80, if: 0.92, ftp_recorded: null, name: 'VO2max Repeats' },
    { date: '2025-08-25', type: 'Ride', duration_min: 120, avg_power_w: 170, np_w: 192, tss: 110, if: 0.73, ftp_recorded: null, name: 'Century Prep' },
    { date: '2025-09-02', type: 'Ride', duration_min: 60, avg_power_w: 215, np_w: 240, tss: 78, if: 0.91, ftp_recorded: null, name: 'Sweet Spot' },
    { date: '2025-09-08', type: 'Ride', duration_min: 80, avg_power_w: 190, np_w: 215, tss: 88, if: 0.82, ftp_recorded: null, name: 'Tempo Ride' },
    { date: '2025-09-15', type: 'Ride', duration_min: 65, avg_power_w: 225, np_w: 248, tss: 85, if: 0.94, ftp_recorded: null, name: 'Over-Under Intervals' },
    { date: '2025-09-22', type: 'Ride', duration_min: 50, avg_power_w: 200, np_w: 220, tss: 62, if: 0.84, ftp_recorded: null, name: 'Recovery Ride' },
    { date: '2025-09-28', type: 'Ride', duration_min: 100, avg_power_w: 182, np_w: 205, tss: 102, if: 0.78, ftp_recorded: null, name: 'Group Ride' },
    { date: '2025-10-04', type: 'Ride', duration_min: 45, avg_power_w: 230, np_w: 255, tss: 68, if: 0.97, ftp_recorded: 263, name: 'FTP Ramp Test' },
    { date: '2025-10-10', type: 'Ride', duration_min: 70, avg_power_w: 198, np_w: 222, tss: 82, if: 0.84, ftp_recorded: null, name: 'Hill Repeats' },
    { date: '2025-10-18', type: 'Ride', duration_min: 90, avg_power_w: 188, np_w: 212, tss: 96, if: 0.81, ftp_recorded: null, name: 'Endurance Ride' },
    { date: '2025-10-25', type: 'Ride', duration_min: 60, avg_power_w: 222, np_w: 245, tss: 80, if: 0.93, ftp_recorded: null, name: 'Threshold Work' },
    { date: '2025-11-02', type: 'Ride', duration_min: 55, avg_power_w: 218, np_w: 240, tss: 74, if: 0.91, ftp_recorded: null, name: 'Sweet Spot' },
    { date: '2025-11-09', type: 'Ride', duration_min: 80, avg_power_w: 195, np_w: 220, tss: 92, if: 0.84, ftp_recorded: null, name: 'Tempo Long' },
    { date: '2025-11-16', type: 'Ride', duration_min: 65, avg_power_w: 228, np_w: 252, tss: 88, if: 0.96, ftp_recorded: null, name: 'VO2max Intervals' },
    { date: '2025-11-23', type: 'Ride', duration_min: 110, avg_power_w: 180, np_w: 202, tss: 115, if: 0.77, ftp_recorded: null, name: 'Long Ride' },
    { date: '2025-11-29', type: 'Ride', duration_min: 60, avg_power_w: 232, np_w: 258, tss: 84, if: 0.98, ftp_recorded: null, name: 'Race Simulation' },
    { date: '2025-12-06', type: 'Ride', duration_min: 50, avg_power_w: 235, np_w: 260, tss: 72, if: 0.99, ftp_recorded: null, name: 'Threshold Intervals' },
    { date: '2025-12-10', type: 'Ride', duration_min: 40, avg_power_w: 240, np_w: 268, tss: 65, if: 1.0, ftp_recorded: 268, name: '20 Min FTP Test' },
    { date: '2025-12-17', type: 'Ride', duration_min: 75, avg_power_w: 200, np_w: 225, tss: 86, if: 0.84, ftp_recorded: null, name: 'Endurance Ride' },
    { date: '2025-12-24', type: 'Ride', duration_min: 90, avg_power_w: 185, np_w: 208, tss: 95, if: 0.78, ftp_recorded: null, name: 'Christmas Ride' },
    { date: '2026-01-05', type: 'Ride', duration_min: 60, avg_power_w: 225, np_w: 250, tss: 80, if: 0.93, ftp_recorded: null, name: 'New Year Intervals' },
    { date: '2026-01-12', type: 'Ride', duration_min: 85, avg_power_w: 195, np_w: 218, tss: 92, if: 0.81, ftp_recorded: null, name: 'Base Miles' },
    { date: '2026-01-20', type: 'Ride', duration_min: 55, avg_power_w: 235, np_w: 260, tss: 78, if: 0.97, ftp_recorded: null, name: 'Over-Unders' },
    { date: '2026-01-28', type: 'Ride', duration_min: 100, avg_power_w: 188, np_w: 212, tss: 108, if: 0.79, ftp_recorded: null, name: 'Long Ride' },
    { date: '2026-02-03', type: 'Ride', duration_min: 65, avg_power_w: 230, np_w: 255, tss: 85, if: 0.95, ftp_recorded: null, name: 'Threshold Work' },
    { date: '2026-02-10', type: 'Ride', duration_min: 70, avg_power_w: 220, np_w: 245, tss: 88, if: 0.91, ftp_recorded: null, name: 'Sweet Spot' },
    { date: '2026-02-14', type: 'Ride', duration_min: 45, avg_power_w: 245, np_w: 274, tss: 70, if: 1.02, ftp_recorded: 274, name: 'FTP Ramp Test' },
    { date: '2026-02-22', type: 'Ride', duration_min: 80, avg_power_w: 205, np_w: 230, tss: 94, if: 0.84, ftp_recorded: null, name: 'Endurance Ride' },
  ],
  ftp_tests: [
    { date: '2025-08-15', ftp_w: 248, source: 'ramp_test' },
    { date: '2025-10-04', ftp_w: 255, source: 'ramp_test' },
    { date: '2025-12-10', ftp_w: 261, source: '20min_test' },
    { date: '2026-02-14', ftp_w: 274, source: 'ramp_test' },
  ],
  athlete: {
    weight_kg: 72,
    ftp_current: 274,
  },
};

function App() {
  const [platform, setPlatform] = useState<Platform | null>(null);
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRide, setSelectedRide] = useState<Activity | null>(null);

  // Real data hooks
  const { data: realData, isLoading, isSyncing, error, lastSyncMessage, sync, incrementalSync, clear } = useActivityData();
  const { connections, connect, disconnect } = useConnection();

  // Auto-sync connected platforms every 15 min
  useAutoSync(connections, incrementalSync);

  // Use real data if available, otherwise fall back to mock
  const displayData = realData ?? MOCK_DATA;

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // Handle platform selection with date range from ConnectModal
  const handlePlatformSelect = async (selectedPlatform: Platform, dateRange: DateRange) => {
    setPlatform(selectedPlatform);
    // Check if server + platform OAuth is configured before attempting redirect
    try {
      const res = await fetch(`/api/${selectedPlatform}/status`);
      if (res.ok) {
        const status = await res.json();
        if (status.configured) {
          // OAuth is configured — redirect to auth
          connect(selectedPlatform);
          localStorage.setItem('velopulse:pendingDateRange', JSON.stringify(dateRange));
          return; // Page will redirect
        }
      }
    } catch {
      // Server not running — fall through to mock data
    }
    // Not configured or server not running — use mock data
    console.log('[dev] Platform not configured, using mock data');
  };

  // Handle sync after OAuth callback
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const connected = params.get('connected') as Platform | null;
    if (connected && !realData) {
      setPlatform(connected);
      // Default to 90 days if no stored range
      const now = new Date();
      const threeMonthsAgo = new Date(now);
      threeMonthsAgo.setDate(now.getDate() - 90);
      sync(connected, {
        from: threeMonthsAgo.toISOString().slice(0, 10),
        to: now.toISOString().slice(0, 10),
      });
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <ThemeToggle theme={theme} onChange={setTheme} />
      <div className="iphone-frame">
        <div className="iphone-screen">
          {!platform ? (
            <PlatformSelector onSelect={handlePlatformSelect} />
          ) : (
            <>
              <div
                className="flex flex-col h-full transition-colors duration-300"
                style={{ color: 'var(--t-text)' }}
              >
                <div className="flex flex-col flex-1 px-4 pt-12 min-h-0">
                  <div className="shrink-0">
                    <AppBar
                      searchOpen={searchOpen}
                      searchQuery={searchQuery}
                      onSearchOpen={() => { setSearchOpen(true); setSearchQuery(''); setSelectedRide(null); }}
                      onSearchClose={() => { setSearchOpen(false); setSearchQuery(''); }}
                      onSearchChange={setSearchQuery}
                      isSyncing={isSyncing}
                    />
                  </div>

                  {/* Loading state */}
                  {isLoading && (
                    <div className="flex-1 flex flex-col items-center justify-center gap-3">
                      <div
                        className="w-8 h-8 rounded-full border-2 animate-spin"
                        style={{
                          borderColor: 'var(--t-bg-muted)',
                          borderTopColor: 'var(--t-primary)',
                        }}
                      />
                      <span style={{ fontSize: 13, color: 'var(--t-text-muted)', fontFamily: 'Inter, sans-serif' }}>
                        Importing rides...
                      </span>
                    </div>
                  )}

                  {/* Error state */}
                  {error && !isLoading && (
                    <div
                      className="shrink-0 rounded-xl px-3 py-2 mb-2"
                      style={{ background: 'var(--t-error)', opacity: 0.15 }}
                    >
                      <span style={{ fontSize: 12, color: 'var(--t-error)', fontFamily: 'Inter, sans-serif' }}>
                        {error}
                      </span>
                    </div>
                  )}

                  {/* Search overlay */}
                  {!isLoading && searchOpen && !selectedRide && (
                    <div className="flex-1 mt-1 min-h-0 overflow-y-auto">
                      <SearchOverlay
                        query={searchQuery}
                        activities={displayData.activities}
                        onSelect={(ride) => setSelectedRide(ride)}
                      />
                    </div>
                  )}

                  {/* Ride detail */}
                  {selectedRide && (
                    <div className="flex-1 mt-1 min-h-0 flex flex-col">
                      <RideDetail
                        ride={selectedRide}
                        onBack={() => {
                          setSelectedRide(null);
                          if (!searchOpen) setSearchOpen(false);
                        }}
                      />
                    </div>
                  )}

                  {/* Normal tab content */}
                  {!isLoading && !searchOpen && !selectedRide && activeTab === 'dashboard' && (
                    <>
                      <div className="shrink-0 mt-1">
                        <HeroAnalytics data={displayData} platform={platform} />
                      </div>
                      <div className="flex-1 mt-4 min-h-0 flex flex-col">
                        <FTPChart data={displayData} />
                      </div>
                    </>
                  )}
                  {!isLoading && !searchOpen && !selectedRide && activeTab === 'training' && (
                    <div className="flex-1 mt-3 min-h-0 flex flex-col">
                      <TrainingScreen activities={displayData.activities} />
                    </div>
                  )}
                  {!isLoading && !searchOpen && !selectedRide && activeTab === 'insights' && (
                    <div className="flex-1 mt-3 min-h-0 flex flex-col">
                      <InsightsScreen data={displayData} />
                    </div>
                  )}
                  {!isLoading && !searchOpen && !selectedRide && activeTab === 'profile' && (
                    <div className="flex-1 mt-3 min-h-0 flex flex-col">
                      <ProfileScreen
                        platform={platform}
                        athlete={displayData.athlete}
                        connections={connections}
                        isSyncing={isSyncing}
                        lastSyncMessage={lastSyncMessage}
                        onSyncNow={() => {
                          const connected = (Object.entries(connections) as [Platform, boolean][])
                            .filter(([, c]) => c).map(([p]) => p);
                          for (const p of connected) incrementalSync(p);
                        }}
                        onDeleteData={clear}
                        onDisconnect={async (p?: Platform) => {
                          if (p) {
                            await disconnect(p);
                            clear(p);
                          } else {
                            await disconnect(platform);
                            clear();
                            setPlatform(null);
                            setActiveTab('dashboard');
                          }
                        }}
                      />
                    </div>
                  )}
                </div>
                <BottomNav active={activeTab} onChange={setActiveTab} />
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}

export default App;
