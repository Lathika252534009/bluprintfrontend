const KEYS = {
  USER_ID: 'blueprint_user_id',
  THEME: 'blueprint_theme',
  LOCAL_STATS: 'blueprint_local_stats',
  SYLLABUS_LOADED: 'blueprint_syllabus_loaded',
  HOURLY_COMPLETED: 'blueprint_hourly_completed',
} as const;

export function getStoredUserId(): number | null {
  const raw = localStorage.getItem(KEYS.USER_ID);
  if (!raw) return null;
  const parsed = Number(raw);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
}

export function setStoredUserId(userId: number | null): void {
  if (userId && userId > 0) {
    localStorage.setItem(KEYS.USER_ID, String(userId));
  } else {
    localStorage.removeItem(KEYS.USER_ID);
  }
}

export function clearSessionStorage(): void {
  localStorage.removeItem(KEYS.USER_ID);
}

export function getStoredTheme(): 'light' | 'dark' {
  const raw = localStorage.getItem(KEYS.THEME);
  return raw === 'dark' ? 'dark' : 'light';
}

export function setStoredTheme(theme: 'light' | 'dark'): void {
  localStorage.setItem(KEYS.THEME, theme);
}

export { KEYS as STORAGE_KEYS };
