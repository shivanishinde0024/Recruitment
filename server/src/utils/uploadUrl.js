const path = require('path');

/**
 * Normalize a stored file path (e.g. "uploads\\docs\\2026\\12\\abc.png" or "./uploads/logos/abc.png")
 * into a browser-accessible URL path ("/uploads/docs/2026/12/abc.png").
 * External http(s) URLs are returned as-is.
 */
function toPublicUploadUrl(rawPath) {
  if (!rawPath || typeof rawPath !== 'string') return null;
  const trimmed = rawPath.trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (trimmed.startsWith('/api/')) return trimmed;

  const normalized = trimmed.replace(/\\/g, '/');
  const uploadsIdx = normalized.toLowerCase().lastIndexOf('uploads/');
  if (uploadsIdx !== -1) {
    return `/${normalized.slice(uploadsIdx)}`;
  }

  const clean = path.posix.normalize(normalized).replace(/^\.?\//, '');
  return clean.startsWith('uploads/') ? `/${clean}` : `/uploads/${clean}`;
}

module.exports = { toPublicUploadUrl };
