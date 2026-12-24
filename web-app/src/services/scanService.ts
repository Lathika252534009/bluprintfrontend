import type { ApiResponse, ScannedText } from '../types';
import { apiClient, requireSessionUserId } from './apiClient';
import { ENDPOINTS } from './endpoints';

/** GET /api/scan.php?user_id=<id> — returns scanned texts ordered newest first */
export async function getScannedTexts(userId?: number): Promise<ScannedText[]> {
  const id = userId ?? requireSessionUserId();
  const { data } = await apiClient.get<ApiResponse<ScannedText[]>>(ENDPOINTS.SCAN, {
    params: { user_id: id },
  });
  return data.data ?? [];
}

/** POST /api/scan.php — JSON { user_id, content } */
export async function uploadScannedText(content: string, userId?: number): Promise<ApiResponse> {
  const id = userId ?? requireSessionUserId();
  const { data } = await apiClient.post<ApiResponse>(ENDPOINTS.SCAN, {
    user_id: id,
    content,
  });
  return data;
}

/** PUT /api/scan.php — JSON { id, user_id, content } */
export async function editScannedText(
  scanId: number,
  content: string,
  userId?: number
): Promise<ApiResponse> {
  const id = userId ?? requireSessionUserId();
  const { data } = await apiClient.put<ApiResponse>(ENDPOINTS.SCAN, {
    id: scanId,
    user_id: id,
    content,
  });
  return data;
}
