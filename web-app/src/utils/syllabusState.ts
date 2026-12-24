import { STORAGE_KEYS } from './storage';

/**
 * Mirrors Android ScanActivity's SharedPreferences ("SyllabusState" -> "isSyllabusLoaded")
 * so users see a clear indicator when a syllabus is loaded and can reset it anytime.
 */
export function isSyllabusLoaded(userId?: number | null): boolean {
  const key = userId ? `${STORAGE_KEYS.SYLLABUS_LOADED}_${userId}` : STORAGE_KEYS.SYLLABUS_LOADED;
  return localStorage.getItem(key) === 'true';
}

export function setSyllabusLoaded(loaded: boolean, userId?: number | null): void {
  const key = userId ? `${STORAGE_KEYS.SYLLABUS_LOADED}_${userId}` : STORAGE_KEYS.SYLLABUS_LOADED;
  if (loaded) {
    localStorage.setItem(key, 'true');
  } else {
    localStorage.removeItem(key);
  }
}

export function getLastPastPaperText(userId?: number | null): string {
  const key = userId ? `blueprint_last_past_paper_${userId}` : 'blueprint_last_past_paper';
  return localStorage.getItem(key) ?? '';
}

export function setLastPastPaperText(text: string, userId?: number | null): void {
  const key = userId ? `blueprint_last_past_paper_${userId}` : 'blueprint_last_past_paper';
  localStorage.setItem(key, text);
}
