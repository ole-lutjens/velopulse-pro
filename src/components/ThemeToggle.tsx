import { Moon, Sun } from 'lucide-react';

interface Props {
  theme: 'dark' | 'light';
  onChange: (theme: 'dark' | 'light') => void;
}

export default function ThemeToggle({ theme, onChange }: Props) {
  return (
    <div className="theme-panel">
      <h3>Theme</h3>
      <button
        className={`theme-btn ${theme === 'dark' ? 'active' : ''}`}
        onClick={() => onChange('dark')}
      >
        <Moon size={18} />
        Dark
      </button>
      <button
        className={`theme-btn ${theme === 'light' ? 'active' : ''}`}
        onClick={() => onChange('light')}
      >
        <Sun size={18} />
        Light
      </button>
    </div>
  );
}
