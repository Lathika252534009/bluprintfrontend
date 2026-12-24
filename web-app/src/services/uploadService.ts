import type { ApiResponse, PastPaperRecord, SyllabusRecord } from '../types';
import { apiClient, requireSessionUserId } from './apiClient';
import { ENDPOINTS } from './endpoints';

/** GET /api/syllabus_upload.php?user_id=<id> */
export async function getSyllabi(userId?: number): Promise<SyllabusRecord[]> {
  const id = userId ?? requireSessionUserId();
  const { data } = await apiClient.get<ApiResponse<SyllabusRecord[]>>(ENDPOINTS.SYLLABUS_UPLOAD, {
    params: { user_id: id },
  });
  return data.data ?? [];
}

/** POST /api/syllabus_upload.php (multipart/form-data: user_id, syllabus_text, file) */
export async function uploadSyllabus(
  file: File,
  syllabusText: string,
  userId?: number,
  onProgress?: (percent: number) => void
): Promise<ApiResponse> {
  const id = userId ?? requireSessionUserId();
  const formData = new FormData();
  formData.append('user_id', String(id));
  formData.append('syllabus_text', syllabusText);
  formData.append('file', file);

  const { data } = await apiClient.post<ApiResponse>(ENDPOINTS.SYLLABUS_UPLOAD, formData, {
    timeout: 60000,
    onUploadProgress: (evt) => {
      if (onProgress && evt.total) {
        onProgress(Math.round((evt.loaded / evt.total) * 100));
      }
    },
  });
  return data;
}

/** GET /api/past_papers.php?user_id=<id> */
export async function getPastPapers(userId?: number): Promise<PastPaperRecord[]> {
  const id = userId ?? requireSessionUserId();
  const { data } = await apiClient.get<ApiResponse<PastPaperRecord[]>>(ENDPOINTS.PAST_PAPERS, {
    params: { user_id: id },
  });
  return data.data ?? [];
}

/** POST /api/past_papers.php (multipart/form-data: user_id, ocr_text, file) */
export async function uploadPastPaper(
  file: File,
  ocrText: string,
  userId?: number,
  onProgress?: (percent: number) => void
): Promise<ApiResponse> {
  const id = userId ?? requireSessionUserId();
  const formData = new FormData();
  formData.append('user_id', String(id));
  formData.append('ocr_text', ocrText);
  formData.append('file', file);

  const { data } = await apiClient.post<ApiResponse>(ENDPOINTS.PAST_PAPERS, formData, {
    timeout: 60000,
    onUploadProgress: (evt) => {
      if (onProgress && evt.total) {
        onProgress(Math.round((evt.loaded / evt.total) * 100));
      }
    },
  });
  return data;
}
