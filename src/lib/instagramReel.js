/**
 * Parses and normalizes an Instagram Reel URL into canonical & embed URLs.
 * Supports:
 * - https://www.instagram.com/reel/<shortcode>/
 * - https://instagram.com/reels/<shortcode>/
 * - https://www.instagram.com/<username>/reel/<shortcode>/
 * - https://www.instagram.com/p/<shortcode>/
 * - https://www.instagram.com/tv/<shortcode>/
 */
export function parseInstagramReelUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') {
    return { isValid: false, error: 'Instagram Reel URL is required.' };
  }

  let trimmed = rawUrl.trim();
  if (!trimmed) {
    return { isValid: false, error: 'Instagram Reel URL is required.' };
  }

  if (!/^https?:\/\//i.test(trimmed)) {
    if (/^(www\.|m\.)?instagram\.com\//i.test(trimmed)) {
      trimmed = `https://${trimmed}`;
    } else {
      return {
        isValid: false,
        error: 'Please enter a valid Instagram Reel URL starting with https://www.instagram.com/...',
      };
    }
  }

  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { isValid: false, error: 'Invalid URL format.' };
  }

  const host = parsed.hostname.toLowerCase();
  if (
    host !== 'instagram.com' &&
    host !== 'www.instagram.com' &&
    host !== 'm.instagram.com'
  ) {
    return {
      isValid: false,
      error: 'URL must be from instagram.com (e.g. https://www.instagram.com/reel/...).',
    };
  }

  const segments = parsed.pathname
    .split('/')
    .map((s) => s.trim())
    .filter(Boolean);

  let mediaType = null;
  let shortcode = null;

  // Format: /reel/<shortcode> or /reels/<shortcode> or /p/<shortcode> or /tv/<shortcode>
  if (segments.length >= 2 && /^(reel|reels|p|tv)$/i.test(segments[0])) {
    mediaType = segments[0].toLowerCase() === 'reels' ? 'reel' : segments[0].toLowerCase();
    shortcode = segments[1];
  } else if (segments.length >= 3 && /^(reel|reels|p|tv)$/i.test(segments[1])) {
    // Format: /<username>/reel/<shortcode>
    mediaType = segments[1].toLowerCase() === 'reels' ? 'reel' : segments[1].toLowerCase();
    shortcode = segments[2];
  }

  if (!mediaType || !shortcode || !/^[A-Za-z0-9_-]{4,60}$/.test(shortcode)) {
    return {
      isValid: false,
      error: 'Please enter a valid Instagram Reel link (e.g. https://www.instagram.com/reel/ABC123xyz/).',
    };
  }

  const canonicalUrl = `https://www.instagram.com/${mediaType}/${shortcode}/`;
  const embedUrl = `https://www.instagram.com/${mediaType}/${shortcode}/embed/`;

  return {
    isValid: true,
    type: mediaType,
    shortcode,
    canonicalUrl,
    embedUrl,
  };
}
