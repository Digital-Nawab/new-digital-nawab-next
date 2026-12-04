/**
 * Resolves an admin-uploaded or relative asset path to a root-relative URL
 * preserving the exact uploaded filename and path.
 * Local files in /public/assets/* are served directly, and missing legacy
 * files are resolved via /assets/[...path]/route.js remote fallback.
 */
export function resolveAssetUrl(rawPath, fallback = "") {
  if (!rawPath || typeof rawPath !== "string") return fallback;
  const trimmed = rawPath.trim();
  if (!trimmed) return fallback;
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://") || trimmed.startsWith("data:")) {
    return trimmed;
  }
  const clean = trimmed.replace(/^\/+/, "");
  return `/${clean}`;
}
