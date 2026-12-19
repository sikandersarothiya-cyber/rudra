export type ThemeId = 'cobalt' | 'coral' | 'emerald' | 'violet';

export interface ThemePalette {
  id: ThemeId;
  label: string;
  swatch: string;
  primary: string;
  primaryHover: string;
  ring: string;
  ringComplete: string;
  secondary: string;
  charts: string[];
  themeColor: string;
}

export const THEME_PALETTES: Record<ThemeId, ThemePalette> = {
  cobalt: {
    id: 'cobalt',
    label: 'Cobalt & Coral',
    swatch: '#2563eb',
    primary: '#2563eb',
    primaryHover: '#1d4ed8',
    ring: '#3b82f6',
    ringComplete: '#f97316',
    secondary: '#f97316',
    charts: ['#2563eb', '#0ea5e9', '#f97316', '#6366f1', '#14b8a6', '#1d4ed8'],
    themeColor: '#2563eb',
  },
  coral: {
    id: 'coral',
    label: 'Sunset Coral',
    swatch: '#ea580c',
    primary: '#ea580c',
    primaryHover: '#c2410c',
    ring: '#f97316',
    ringComplete: '#fbbf24',
    secondary: '#f59e0b',
    charts: ['#ea580c', '#f97316', '#f59e0b', '#e11d48', '#fb923c', '#c2410c'],
    themeColor: '#ea580c',
  },
  violet: {
    id: 'violet',
    label: 'Electric Violet',
    swatch: '#7c3aed',
    primary: '#7c3aed',
    primaryHover: '#6d28d9',
    ring: '#8b5cf6',
    ringComplete: '#22d3ee',
    secondary: '#06b6d4',
    charts: ['#7c3aed', '#6366f1', '#06b6d4', '#a855f7', '#ec4899', '#5b21b6'],
    themeColor: '#7c3aed',
  },
  emerald: {
    id: 'emerald',
    label: 'Forest Emerald',
    swatch: '#059669',
    primary: '#059669',
    primaryHover: '#047857',
    ring: '#10b981',
    ringComplete: '#34d399',
    secondary: '#0d9488',
    charts: ['#059669', '#10b981', '#14b8a6', '#0f766e', '#34d399', '#047857'],
    themeColor: '#059669',
  },
};

export const THEME_LIST: ThemePalette[] = [
  THEME_PALETTES.cobalt,
  THEME_PALETTES.coral,
  THEME_PALETTES.violet,
  THEME_PALETTES.emerald,
];

const THEME_KEY = 'fitstreak_theme_v1';

export function loadSavedTheme(): ThemeId {
  try {
    const raw = localStorage.getItem(THEME_KEY);
    if (raw === 'cobalt' || raw === 'coral' || raw === 'violet' || raw === 'emerald') {
      return raw;
    }
  } catch {
    // Ignore storage errors
  }
  return 'cobalt';
}

export function applyTheme(themeId: ThemeId): void {
  const palette = THEME_PALETTES[themeId];
  document.documentElement.setAttribute('data-theme', themeId);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute('content', palette.themeColor);
  }
  try {
    localStorage.setItem(THEME_KEY, themeId);
  } catch {
    // Ignore storage errors
  }
}

export type ColorMode = 'light' | 'dark';

const COLOR_MODE_KEY = 'fitstreak_color_mode_v1';

export function loadColorMode(): ColorMode {
  try {
    const raw = localStorage.getItem(COLOR_MODE_KEY);
    if (raw === 'dark' || raw === 'light') {
      return raw;
    }
  } catch {
    // Ignore storage errors
  }
  return 'light';
}

export function applyColorMode(mode: ColorMode): void {
  if (mode === 'dark') {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }
  try {
    localStorage.setItem(COLOR_MODE_KEY, mode);
  } catch {
    // Ignore storage errors
  }
}
