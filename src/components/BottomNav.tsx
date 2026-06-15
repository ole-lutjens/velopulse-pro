import { LayoutDashboard, Bike, Sparkles, User } from 'lucide-react';

export type NavTab = 'dashboard' | 'training' | 'insights' | 'profile';

interface Props {
  active: NavTab;
  onChange: (tab: NavTab) => void;
}

const tabs: { id: NavTab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'DASHBOARD', icon: LayoutDashboard },
  { id: 'training', label: 'TRAINING', icon: Bike },
  { id: 'insights', label: 'INSIGHTS', icon: Sparkles },
  { id: 'profile', label: 'PROFILE', icon: User },
];

export default function BottomNav({ active, onChange }: Props) {
  return (
    <nav
      className="w-full flex items-end justify-center shrink-0"
      style={{ zIndex: 50 }}
    >
      <div
        className="w-full flex items-center justify-around px-2 pt-1.5 pb-7"
        style={{ background: 'var(--t-bg)' }}
      >
        {tabs.map((tab) => {
          const isActive = tab.id === active;
          const Icon = tab.icon;

          return (
            <button
              key={tab.id}
              onClick={() => onChange(tab.id)}
              className="flex flex-col items-center gap-1 px-4 py-2 rounded-2xl transition-all active:scale-95"
              style={{
                background: isActive ? 'var(--t-primary-glow-soft)' : 'transparent',
                minWidth: 72,
              }}
            >
              <Icon
                size={20}
                strokeWidth={isActive ? 2.2 : 1.8}
                style={{ color: isActive ? 'var(--t-primary)' : 'var(--t-text-muted)' }}
              />
              <span
                className="font-bold"
                style={{
                  fontSize: 10,
                  letterSpacing: '0.08em',
                  color: isActive ? 'var(--t-primary)' : 'var(--t-text-muted)',
                  fontFamily: 'Inter, sans-serif',
                }}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
