import type { ApiResponse, UserProfile } from '../types';
import { resolveAvatarUrl } from '../utils';
import { apiClient, requireSessionUserId } from './apiClient';
import { ENDPOINTS } from './endpoints';

export interface UpdateProfilePayload {
  username?: string;
  email?: string;
  phone?: string;
  institution?: string;
  class_department?: string;
  academic_year?: string;
  bio?: string;
  avatar_path?: string | null;
  preferences?: Record<string, unknown>;
}

/** GET /api/profile.php?user_id=<id> (also sends User-Id header via interceptor) */
export async function getProfile(userId?: number): Promise<UserProfile> {
  const id = userId ?? requireSessionUserId();
  const { data } = await apiClient.get<ApiResponse<UserProfile>>(ENDPOINTS.PROFILE, {
    params: { user_id: id },
  });
  if (!data.data) {
    throw new Error(data.message || 'Profile data not returned.');
  }
  return data.data;
}

/**
 * PUT /api/profile.php?user_id=<id>
 * NOTE: PHP always overwrites user_profiles.avatar_path with the submitted value
 * (empty string becomes NULL). Callers MUST pass the existing avatar_path when unchanged.
 */
export async function updateProfile(
  payload: UpdateProfilePayload,
  userId?: number
): Promise<ApiResponse> {
  const id = userId ?? requireSessionUserId();
  const { data } = await apiClient.put<ApiResponse>(ENDPOINTS.PROFILE, payload, {
    params: { user_id: id },
  });
  return data;
}

/**
 * POST /api/upload_profile_image.php (multipart/form-data: user_id, file)
 * Does NOT update user_profiles in MySQL itself — chain with updateProfile({ avatar_path }).
 */
export async function uploadProfileImage(
  file: File,
  userId?: number,
  onProgress?: (percent: number) => void
): Promise<{ filePath: string; resolvedUrl: string | null }> {
  const id = userId ?? requireSessionUserId();
  const formData = new FormData();
  formData.append('user_id', String(id));
  formData.append('file', file);

  const { data } = await apiClient.post<ApiResponse>(ENDPOINTS.UPLOAD_PROFILE_IMAGE, formData, {
    onUploadProgress: (evt) => {
      if (onProgress && evt.total) {
        onProgress(Math.round((evt.loaded / evt.total) * 100));
      }
    },
  });

  const filePath = data.file_path ?? '';
  return {
    filePath,
    resolvedUrl: resolveAvatarUrl(filePath),
  };
}
