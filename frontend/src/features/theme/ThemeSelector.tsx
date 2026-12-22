import { Monitor, Moon, Sun } from 'lucide-react';
import { useEffect, useState } from 'react';

import {
  applyTheme,
  getStoredTheme,
  storeTheme,
  type ThemePreference,
} from '@/lib/theme';

const themeOptions: Array<{
  value: ThemePreference;
  label: string;
}> = [
  { value: 'system', label: 'System' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];

// Theme selector. Defaults to the system preference until the user picks light or dark.
export function ThemeSelector() {
  const [theme, setTheme] = useState<ThemePreference>(() => getStoredTheme());

  useEffect(() => {
    applyTheme(theme);

    if (theme !== 'system') {
      return;
    }

    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = () => {
      applyTheme('system');
    };

    media.addEventListener('change', handleChange);
    return () => {
      media.removeEventListener('change', handleChange);
    };
  }, [theme]);

  const Icon = theme === 'dark' ? Moon : theme === 'light' ? Sun : Monitor;

  return (
    <label className="no-print flex items-center gap-2 text-sm">
      <span className="sr-only">Theme</span>
      <Icon className="size-4 text-muted-foreground" aria-hidden="true" />
      <select
        className="h-8 rounded-lg border border-input bg-background px-2 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        value={theme}
        onChange={(event) => {
          const nextTheme = event.target.value as ThemePreference;
          setTheme(nextTheme);
          storeTheme(nextTheme);
        }}
      >
        {themeOptions.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
