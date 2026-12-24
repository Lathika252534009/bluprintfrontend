import type { LocalStats } from '../types';
import { STORAGE_KEYS } from './storage';

const DEFAULT_STATS: LocalStats = {
  blueprintCount: 0,
  scanCount: 0,
  daysActive: 0,
  lastLoginDate: null,
};

function readAllStats(): Record<string, LocalStats> {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.LOCAL_STATS);
    return raw ? (JSON.parse(raw) as Record<string, LocalStats>) : {};
  } catch {
    return {};
  }
}

function writeAllStats(all: Record<string, LocalStats>): void {
  localStorage.setItem(STORAGE_KEYS.LOCAL_STATS, JSON.stringify(all));
}

export function getLocalStats(userId: number): LocalStats {
  const all = readAllStats();
  return all[String(userId)] ?? { ...DEFAULT_STATS };
}

/**
 * Mirrors Android LoginActivity's daily active counter (since api/profile.php
 * does not return days_active, blueprint_count, or scan_count).
 */
export function recordLoginDay(userId: number): LocalStats {
  const all = readAllStats();
  const key = String(userId);
  const current = all[key] ?? { ...DEFAULT_STATS };
  const today = new Date().toISOString().slice(0, 10);

  if (current.lastLoginDate !== today) {
    current.daysActive += 1;
    current.lastLoginDate = today;
    all[key] = current;
    writeAllStats(all);
  }
  return current;
}

export function incrementLocalStat(
  userId: number,
  field: 'blueprintCount' | 'scanCount'
): LocalStats {
  const all = readAllStats();
  const key = String(userId);
  const current = all[key] ?? { ...DEFAULT_STATS };
  current[field] += 1;
  all[key] = current;
  writeAllStats(all);
  return current;
}
