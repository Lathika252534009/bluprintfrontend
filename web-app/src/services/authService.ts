import type { ApiResponse } from '../types';
import { apiClient } from './apiClient';
import { ENDPOINTS } from './endpoints';

export interface LoginPayload {
  email: string;
  password: string;
}

export interface SignupPayload {
  username: string;
  email: string;
  password: string;
  phone?: string;
  institution?: string;
  class_department?: string;
  academic_year?: string;
}

export interface ChangePasswordPayload {
  user_id: number;
  current_password: string;
  new_password: string;
  confirm_password?: string;
}

/** POST /login.php — expects JSON { email, password }, returns { status, message, user_id } */
export async function login(payload: LoginPayload): Promise<ApiResponse> {
  const { data } = await apiClient.post<ApiResponse>(ENDPOINTS.LOGIN, payload);
  return data;
}

/** POST /signup.php — returns 201 { status, message, user_id } */
export async function signup(payload: SignupPayload): Promise<ApiResponse> {
  const { data } = await apiClient.post<ApiResponse>(ENDPOINTS.SIGNUP, payload);
  return data;
}

/** POST /api/change_password.php — HTTP 401 on wrong current password (does not expire session) */
export async function changePassword(payload: ChangePasswordPayload): Promise<ApiResponse> {
  const { data } = await apiClient.post<ApiResponse>(ENDPOINTS.CHANGE_PASSWORD, payload);
  return data;
}
