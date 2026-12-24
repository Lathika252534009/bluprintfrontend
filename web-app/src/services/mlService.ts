import { apiClient } from './apiClient';
import { ENDPOINTS } from './endpoints';

/**
 * Calls the 3 existing PHP -> Django ML bridge endpoints in C:\xampp\htdocs\blueprint\api\.
 * NOTE: These endpoints forward requests to http://127.0.0.1:8000/api/... via cURL.
 * If the Django server is not running, PHP returns HTTP 200 with { status: "error", message: "Django API not reachable" },
 * which apiClient automatically normalizes into an ApiError.
 */
export async function getFrequentQuestions(subject: string): Promise<unknown> {
  const { data } = await apiClient.get(ENDPOINTS.ML_FREQUENT, {
    params: { subject: subject.trim() },
    timeout: 15000,
  });
  return data;
}

export async function getImportantQuestions(subject: string): Promise<unknown> {
  const { data } = await apiClient.get(ENDPOINTS.ML_IMPORTANT, {
    params: { subject: subject.trim() },
    timeout: 15000,
  });
  return data;
}

export async function predictQuestion(question: string): Promise<unknown> {
  const { data } = await apiClient.get(ENDPOINTS.ML_PREDICT, {
    params: { question: question.trim() },
    timeout: 15000,
  });
  return data;
}
