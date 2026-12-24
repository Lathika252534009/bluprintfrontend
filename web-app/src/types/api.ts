export interface ApiResponse<T = unknown> {
  status: 'success' | 'error';
  message?: string;
  user_id?: number;
  id?: number;
  forum_id?: number;
  pdf_id?: number;
  file_path?: string;
  data?: T;
  errors?: string[];
  liked?: boolean;
  like_count?: number;
  likes_count?: number;
  past_papers_used?: number;
}

export interface UserProfile {
  id: number;
  username: string;
  email: string;
  phone: string | null;
  institution: string | null;
  class_department: string | null;
  academic_year: string | null;
  bio: string | null;
  avatar_path: string | null;
  preferences: Record<string, unknown> | string | null;
}

export interface ScannedText {
  id: number;
  user_id: number;
  content: string;
  created_at: string;
}

export interface SyllabusRecord {
  id: number;
  user_id: number;
  file_name: string;
  file_path: string;
  syllabus_text: string;
  frequency_analysis: string | null;
  important_analysis: string | null;
  predicted_analysis: string | null;
  uploaded_at: string;
}

export interface PastPaperRecord {
  id: number;
  user_id: number;
  file_name: string;
  file_path: string;
  ocr_text: string;
  analysis_result: string | null;
  uploaded_at: string;
}

export interface BlueprintRecord {
  id: number;
  user_id?: number;
  title: string;
  description: string | null;
  frequency: string | null;
  important: string | null;
  predicted: string | null;
  created_at: string;
  items?: Array<Record<string, unknown>>;
}

export interface SavedItemRecord {
  id: number;
  user_id: number;
  item_type: 'blueprint' | 'paper' | 'pdf';
  item_id: number;
  item_title: string | null;
  file_url: string | null;
  frequency: string | null;
  important: string | null;
  predicted: string | null;
  saved_at: string;
}

export interface ForumReply {
  id: number;
  forum_id: number;
  user_id: number;
  username: string;
  content: string;
  likes_count: number | null;
  liked: boolean;
  created_at: string;
}

export interface ForumPost {
  id: number;
  user_id: number;
  username: string;
  title: string;
  content: string;
  view_count: number;
  like_count: number | null;
  replies_count: number;
  liked: boolean;
  created_at: string;
  updated_at?: string;
  replies?: ForumReply[];
}

export interface LocalStats {
  blueprintCount: number;
  scanCount: number;
  daysActive: number;
  lastLoginDate: string | null;
}
