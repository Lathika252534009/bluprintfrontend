import type { ApiResponse, SavedItemRecord } from '../types';
import { resolvePdfUrl } from '../utils';
import { apiClient, requireSessionUserId } from './apiClient';
import { ENDPOINTS } from './endpoints';

/**
 * GET /api/saved.php — requires User-Id header (or ?user_id=).
 * Normalizes backend's `file_url` (which contains duplicated `../uploads/generated_pdfs/`
 * and hardcoded `http://localhost/blueprint/`).
 * NOTE: Backend timestamp column is `saved_at` (not `created_at`).
 */
export async function getSavedItems(userId?: number): Promise<SavedItemRecord[]> {
  const id = userId ?? requireSessionUserId();
  const { data } = await apiClient.get<ApiResponse<SavedItemRecord[]>>(ENDPOINTS.SAVED, {
    params: { user_id: id },
  });
  return (data.data ?? []).map((item) => ({
    ...item,
    file_url: item.file_url ? resolvePdfUrl(item.file_url) : null,
  }));
}

/** POST /api/saved.php — requires User-Id header + JSON { item_type, item_id } */
export async function saveItem(
  itemType: 'blueprint' | 'paper' | 'pdf',
  itemId: number
): Promise<ApiResponse> {
  requireSessionUserId();
  const { data } = await apiClient.post<ApiResponse>(ENDPOINTS.SAVED, {
    item_type: itemType,
    item_id: itemId,
  });
  return data;
}

/** DELETE /api/saved.php?id=<id> — requires User-Id header */
export async function unsaveItem(savedItemId: number): Promise<ApiResponse> {
  requireSessionUserId();
  const { data } = await apiClient.delete<ApiResponse>(ENDPOINTS.SAVED, {
    params: { id: savedItemId },
  });
  return data;
}
