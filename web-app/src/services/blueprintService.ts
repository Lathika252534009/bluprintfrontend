import type { ApiResponse, BlueprintRecord } from '../types';
import { apiClient, requireSessionUserId } from './apiClient';
import { ENDPOINTS } from './endpoints';

export interface GeneratedBlueprintData {
  id: number;
  frequency: string;
  important: string;
  predicted: string;
}

/**
 * POST /api/generate_blueprint.php — JSON { user_id }
 * Backend reads the latest syllabus row and latest past_papers row for the user.
 */
export async function generateBlueprint(
  userId?: number
): Promise<{ pastPapersUsed: number; data: GeneratedBlueprintData; message?: string }> {
  const id = userId ?? requireSessionUserId();
  const { data } = await apiClient.post<ApiResponse<GeneratedBlueprintData>>(
    ENDPOINTS.GENERATE_BLUEPRINT,
    { user_id: id }
  );
  if (!data.data) {
    throw new Error(data.message || 'No blueprint data returned by server.');
  }
  return {
    pastPapersUsed: data.past_papers_used ?? 0,
    data: data.data,
    message: data.message,
  };
}

/**
 * GET /api/blueprints.php
 * NOTE: The PHP backend does NOT filter by user_id on GET list; pass `filterUserId`
 * if you want only the current user's blueprints on the client.
 */
export async function getBlueprints(filterUserId?: number): Promise<BlueprintRecord[]> {
  const { data } = await apiClient.get<ApiResponse<BlueprintRecord[]>>(ENDPOINTS.BLUEPRINTS);
  const rows = data.data ?? [];
  if (filterUserId) {
    return rows.filter((row) => Number(row.user_id) === filterUserId);
  }
  return rows;
}

/** GET /api/blueprints.php?id=<id> */
export async function getBlueprintById(blueprintId: number | string): Promise<BlueprintRecord> {
  const { data } = await apiClient.get<ApiResponse<BlueprintRecord>>(ENDPOINTS.BLUEPRINTS, {
    params: { id: blueprintId },
  });
  if (!data.data) {
    throw new Error(data.message || 'Blueprint not found.');
  }
  return data.data;
}

/** POST /api/blueprints.php — requires User-Id header + JSON { title, description } */
export async function createBlueprint(payload: {
  title: string;
  description?: string;
}): Promise<ApiResponse> {
  requireSessionUserId();
  const { data } = await apiClient.post<ApiResponse>(ENDPOINTS.BLUEPRINTS, payload);
  return data;
}

/** PUT /api/blueprints.php?id=<id> */
export async function updateBlueprint(
  blueprintId: number,
  payload: { title: string; description?: string }
): Promise<ApiResponse> {
  const { data } = await apiClient.put<ApiResponse>(ENDPOINTS.BLUEPRINTS, payload, {
    params: { id: blueprintId },
  });
  return data;
}

/** DELETE /api/blueprints.php?id=<id> */
export async function deleteBlueprint(blueprintId: number): Promise<ApiResponse> {
  const { data } = await apiClient.delete<ApiResponse>(ENDPOINTS.BLUEPRINTS, {
    params: { id: blueprintId },
  });
  return data;
}

/**
 * POST /api/upload_generated_pdf.php (multipart/form-data)
 * Required fields: user_id, title, frequency, important, predicted, file
 * Automatically inserts a matching 'pdf' record into saved_items on the backend.
 */
export async function uploadGeneratedPdf(
  params: {
    title: string;
    frequency: string;
    important: string;
    predicted: string;
    file: File | Blob;
    fileName?: string;
  },
  userId?: number,
  onProgress?: (percent: number) => void
): Promise<ApiResponse> {
  const id = userId ?? requireSessionUserId();
  const formData = new FormData();
  formData.append('user_id', String(id));
  formData.append('title', params.title);
  formData.append('frequency', params.frequency);
  formData.append('important', params.important);
  formData.append('predicted', params.predicted);
  formData.append(
    'file',
    params.file,
    params.fileName ?? (params.file instanceof File ? params.file.name : `Blueprint_${Date.now()}.pdf`)
  );

  const { data } = await apiClient.post<ApiResponse>(ENDPOINTS.UPLOAD_GENERATED_PDF, formData, {
    timeout: 60000,
    onUploadProgress: (evt) => {
      if (onProgress && evt.total) {
        onProgress(Math.round((evt.loaded / evt.total) * 100));
      }
    },
  });
  return data;
}
