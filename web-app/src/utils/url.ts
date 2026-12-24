export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '/blueprint').replace(/\/+$/, '');

/**
 * Normalizes backend-returned asset paths (profile avatars, PDFs, uploads).
 * Works around known PHP backend quirks without touching any PHP files:
 * - Relative paths like "uploads/profile_images/x.jpg"
 * - Leading "../uploads/..." stored by upload_generated_pdf.php / syllabus_upload.php / past_papers.php
 * - Duplicated "/uploads/generated_pdfs/../uploads/generated_pdfs/" concatenated by api/saved.php
 * - Hardcoded LAN/localhost origins (http://localhost/blueprint/, http://10.x.x.x/blueprint/)
 */
export function resolveBackendAssetUrl(rawPath?: string | null): string | null {
  if (!rawPath) return null;

  let normalized = rawPath.trim();
  if (!normalized) return null;

  // Normalize Windows backslashes if present
  normalized = normalized.replace(/\\/g, '/');

  // Fix duplicated generated_pdfs path bug in api/saved.php
  normalized = normalized.replace(
    /\/uploads\/generated_pdfs\/\.\.\/uploads\/generated_pdfs\//gi,
    '/uploads/generated_pdfs/'
  );

  // Strip local/LAN backend origins so browser routes through API_BASE_URL / Vite proxy
  const stripped = normalized.replace(
    /^https?:\/\/(localhost|127\.0\.0\.1|10\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+)(:\d+)?\/blueprint\//i,
    ''
  );
  if (stripped !== normalized) {
    return `${API_BASE_URL}/${stripped.replace(/^(\.\.\/)+/, '').replace(/^\/+/, '')}`;
  }

  // External URLs pass through unchanged
  if (/^https?:\/\//i.test(normalized) || normalized.startsWith('data:') || normalized.startsWith('blob:')) {
    return normalized;
  }

  const cleaned = normalized.replace(/^(\.\.\/)+/, '').replace(/^\/+/, '');
  return `${API_BASE_URL}/${cleaned}`;
}

export function resolveAvatarUrl(avatarPath?: string | null, cacheBust = false): string | null {
  const url = resolveBackendAssetUrl(avatarPath);
  if (!url) return null;
  if (!cacheBust) return url;
  return `${url}${url.includes('?') ? '&' : '?'}t=${Date.now()}`;
}

export function resolvePdfUrl(fileUrlOrPath?: string | null): string | null {
  return resolveBackendAssetUrl(fileUrlOrPath);
}

export function resolveUploadUrl(filePath?: string | null): string | null {
  return resolveBackendAssetUrl(filePath);
}
