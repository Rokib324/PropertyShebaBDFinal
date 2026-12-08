/**
 * Normalize image URLs for next/image across uploads, public assets, and remote URLs.
 */
export function normalizeImageUrl(url, fallback = "/logo.png") {
  if (!url || typeof url !== "string") {
    return fallback;
  }

  const trimmed = url.trim();
  if (!trimmed) {
    return fallback;
  }

  if (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("data:") ||
    trimmed.startsWith("blob:")
  ) {
    return trimmed;
  }

  if (trimmed.startsWith("/api/uploads/")) {
    return trimmed;
  }

  if (trimmed.startsWith("/uploads/")) {
    return `/api/uploads/${trimmed.slice("/uploads/".length)}`;
  }

  if (trimmed.startsWith("uploads/")) {
    return `/api/uploads/${trimmed.slice("uploads/".length)}`;
  }

  if (trimmed.startsWith("/")) {
    return trimmed;
  }

  return `/api/uploads/${trimmed}`;
}
