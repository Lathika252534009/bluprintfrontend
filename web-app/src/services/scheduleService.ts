import type { ApiResponse } from '../types';
import { apiClient, requireSessionUserId } from './apiClient';
import { ENDPOINTS } from './endpoints';

/**
 * NOTE: The Android Retrofit interfaces referenced `schedules.php`, `api/schedule.php`,
 * and `api/update_schedule_status.php` (none of which exist). The ONLY actual backend
 * schedule endpoint is `api/schedules.php`.
 */
export async function getSchedule<T = unknown[]>(scheduleType: string): Promise<T | null> {
  requireSessionUserId();
  const { data } = await apiClient.get<ApiResponse<T>>(ENDPOINTS.SCHEDULES, {
    params: { type: scheduleType },
  });
  return data.data ?? null;
}

export async function saveSchedule(
  scheduleType: string,
  scheduleData: unknown[]
): Promise<ApiResponse> {
  requireSessionUserId();
  const { data } = await apiClient.post<ApiResponse>(ENDPOINTS.SCHEDULES, {
    type: scheduleType,
    data: scheduleData,
  });
  return data;
}
