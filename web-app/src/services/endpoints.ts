/**
 * Verified PHP backend endpoints (exact paths in C:\xampp\htdocs\blueprint).
 * Do not add unverified/assumed endpoints here.
 */
export const ENDPOINTS = {
  // Authentication
  LOGIN: '/login.php',
  SIGNUP: '/signup.php',
  CHANGE_PASSWORD: '/api/change_password.php',

  // Profile
  PROFILE: '/api/profile.php',
  UPLOAD_PROFILE_IMAGE: '/api/upload_profile_image.php',

  // Scanning & Uploads
  SCAN: '/api/scan.php',
  SYLLABUS_UPLOAD: '/api/syllabus_upload.php',
  PAST_PAPERS: '/api/past_papers.php',

  // Blueprints & Saved Library
  GENERATE_BLUEPRINT: '/api/generate_blueprint.php',
  BLUEPRINTS: '/api/blueprints.php',
  UPLOAD_GENERATED_PDF: '/api/upload_generated_pdf.php',
  SAVED: '/api/saved.php',

  // Community Forum
  FORUMS: '/api/forums.php',
  REPLIES: '/api/replies.php',

  // Schedules
  SCHEDULES: '/api/schedules.php',

  // Existing PHP -> Django ML bridge endpoints (port 8000 must be running separately)
  ML_FREQUENT: '/api/frequent_questions.php',
  ML_IMPORTANT: '/api/important_questions.php',
  ML_PREDICT: '/api/predict.php',
} as const;
