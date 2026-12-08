export const dynamic = 'force-dynamic';
export const revalidate = 0;

import { query } from '@/../backend/database/db.js';

const CANONICAL_ORIGIN = 'https://www.digitalnawab.com';

const EXCLUDED_PATH_PREFIXES = [
  '/admin',
  '/api',
  '/blog-detail',
  '/package',
  '/ecommerce-marketing',
  '/mobile-application-development',
  '/thank-you',
];

/**
 * Resolves the canonical production origin (https://www.digitalnawab.com),
 * normalizing http/https and non-www/www and ignoring localhost overrides.
 */
function getCanonicalBaseUrl() {
  const raw = process.env.NEXT_PUBLIC_SITE_URL;
  if (!raw) return CANONICAL_ORIGIN;

  try {
    const parsed = new URL(raw.trim());
    const host = parsed.hostname.toLowerCase();
    if (!host || host === 'localhost' || host === '127.0.0.1') {
      return CANONICAL_ORIGIN;
    }
    const canonicalHost = host === 'digitalnawab.com' ? 'www.digitalnawab.com' : host;
    return `https://${canonicalHost}`;
  } catch {
    return CANONICAL_ORIGIN;
  }
}

/**
 * Safely parses a database date/timestamp, returning fallback for null/invalid dates.
 */
function toValidDate(value, fallback = new Date()) {
  if (!value) return fallback;
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime()) || date.getUTCFullYear() < 2000) {
    return fallback;
  }
  return date;
}

/**
 * Extracts a clean single-segment slug from raw DB values, stripping any
 * accidental full URLs, leading/trailing slashes, or redundant route prefixes.
 */
function extractCleanSlug(rawValue, prefixToStrip = '') {
  if (rawValue === null || rawValue === undefined) return null;
  let value = String(rawValue).trim();
  if (!value) return null;

  if (/^https?:\/\//i.test(value)) {
    try {
      value = new URL(value).pathname;
    } catch {
      return null;
    }
  }

  value = value.replace(/^\/+|\/+$/g, '');
  if (prefixToStrip) {
    const prefixRegex = new RegExp(`^${prefixToStrip}/+`, 'i');
    value = value.replace(prefixRegex, '');
  }

  value = value.replace(/^\/+|\/+$/g, '');

  // Reject empty, query/hash fragments, whitespace, or path traversal
  if (!value || /[?#\s\\]/.test(value) || value.includes('..') || value.includes('/')) {
    return null;
  }

  return encodeURIComponent(value);
}

/**
 * Checks whether a pathname belongs to redirect, admin, API, or noindex routes.
 */
function isExcludedPath(pathname) {
  const lower = pathname.toLowerCase();
  if (lower === '/package') return true;
  return EXCLUDED_PATH_PREFIXES.some(
    (prefix) => lower === prefix || lower.startsWith(`${prefix}/`)
  );
}

/**
 * Normalizes a candidate URL to canonical domain, protocol, casing, and trailing slash.
 */
function normalizeCanonicalUrl(rawUrl, baseUrl) {
  try {
    const parsed = new URL(rawUrl, baseUrl);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }

    const baseParsed = new URL(baseUrl);
    const pathname =
      parsed.pathname === '/'
        ? ''
        : parsed.pathname.replace(/\/+$/, '').toLowerCase();

    if (pathname && isExcludedPath(pathname)) {
      return null;
    }

    return `${baseParsed.origin}${pathname}`;
  } catch {
    return null;
  }
}

export default async function sitemap() {
  const baseUrl = getCanonicalBaseUrl();
  const now = new Date();

  // 1. Core Static Pages (Canonical Only - Excludes redirect & noindex routes)
  const staticRoutes = [
    { path: '', priority: 1.0, changeFrequency: 'daily' },
    { path: '/about-us', priority: 0.8, changeFrequency: 'monthly' },
    { path: '/packages', priority: 0.9, changeFrequency: 'weekly' },
    { path: '/blog', priority: 0.9, changeFrequency: 'daily' },
    { path: '/career', priority: 0.8, changeFrequency: 'weekly' },
    { path: '/contact-us', priority: 0.8, changeFrequency: 'monthly' },
    { path: '/portfolio', priority: 0.8, changeFrequency: 'weekly' },
    { path: '/gallery', priority: 0.8, changeFrequency: 'weekly' },
    { path: '/technology', priority: 0.8, changeFrequency: 'monthly' },
    { path: '/privacy-policy', priority: 0.5, changeFrequency: 'yearly' },
    { path: '/term-condition', priority: 0.5, changeFrequency: 'yearly' },
    { path: '/refund-cancellation', priority: 0.5, changeFrequency: 'yearly' },
    // Core Services (Canonical paths matching navbar & footer)
    { path: '/service/direct-marketing', priority: 0.8, changeFrequency: 'monthly' },
    { path: '/service/ecommerce-marketing', priority: 0.8, changeFrequency: 'monthly' },
    { path: '/service/graphic-designing-services', priority: 0.8, changeFrequency: 'monthly' },
    { path: '/service/mobile-application-development', priority: 0.8, changeFrequency: 'monthly' },
    { path: '/service/pay-per-click-services', priority: 0.8, changeFrequency: 'monthly' },
    { path: '/service/seo-company-in-lucknow', priority: 0.9, changeFrequency: 'weekly' },
    { path: '/service/social-media-marketing', priority: 0.8, changeFrequency: 'monthly' },
    { path: '/service/website-design-and-development', priority: 0.8, changeFrequency: 'monthly' },
  ].map((item) => ({
    url: `${baseUrl}${item.path}`,
    lastModified: now,
    changeFrequency: item.changeFrequency,
    priority: item.priority,
  }));

  // 2. Dynamic Blog Detail Pages (/blog/[slug])
  let blogRoutes = [];
  try {
    const blogs = await query(
      `SELECT url, updated_at, created_at, published
       FROM blogs
       WHERE url IS NOT NULL AND TRIM(url) != ''
       ORDER BY COALESCE(updated_at, created_at, published) DESC, id DESC`
    );
    if (Array.isArray(blogs)) {
      blogRoutes = blogs
        .map((b) => {
          const slug = extractCleanSlug(b?.url, 'blog');
          if (!slug) return null;
          return {
            url: `${baseUrl}/blog/${slug}`,
            lastModified: toValidDate(b.updated_at || b.created_at || b.published, now),
            changeFrequency: 'weekly',
            priority: 0.7,
          };
        })
        .filter(Boolean);
    }
  } catch (error) {
    console.error('Sitemap dynamic blog query error:', error);
  }

  // 3. Dynamic Active City Landing Pages (/city/[slug])
  let cityRoutes = [];
  try {
    const cities = await query(
      `SELECT slug, updated_at, created_at
       FROM cities
       WHERE (is_active = 1 OR is_active IS NULL)
         AND slug IS NOT NULL AND TRIM(slug) != ''
       ORDER BY id ASC`
    );
    if (Array.isArray(cities)) {
      cityRoutes = cities
        .map((c) => {
          const slug = extractCleanSlug(c?.slug, 'city');
          if (!slug) return null;
          return {
            url: `${baseUrl}/city/${slug}`,
            lastModified: toValidDate(c.updated_at || c.created_at, now),
            changeFrequency: 'weekly',
            priority: 0.8,
          };
        })
        .filter(Boolean);
    }
  } catch (error) {
    console.error('Sitemap dynamic city query error:', error);
  }

  // 4. Dynamic Career/Job Detail Pages (/job-detail/[id])
  let careerRoutes = [];
  try {
    const careers = await query(
      `SELECT id, updated_at, created_at
       FROM careers
       WHERE id IS NOT NULL
       ORDER BY id DESC`
    );
    if (Array.isArray(careers)) {
      careerRoutes = careers
        .map((job) => {
          const jobId = extractCleanSlug(job?.id);
          if (!jobId) return null;
          return {
            url: `${baseUrl}/job-detail/${jobId}`,
            lastModified: toValidDate(job.updated_at || job.created_at, now),
            changeFrequency: 'monthly',
            priority: 0.6,
          };
        })
        .filter(Boolean);
    }
  } catch (error) {
    console.error('Sitemap dynamic career query error:', error);
  }

  // 5. Strict Canonical Normalization & Deduplication
  const allRoutes = [...staticRoutes, ...blogRoutes, ...cityRoutes, ...careerRoutes];
  const seenUrls = new Set();
  const uniqueRoutes = [];

  for (const route of allRoutes) {
    if (!route || !route.url) continue;
    const canonicalUrl = normalizeCanonicalUrl(route.url, baseUrl);
    if (!canonicalUrl) continue;

    if (!seenUrls.has(canonicalUrl)) {
      seenUrls.add(canonicalUrl);
      uniqueRoutes.push({
        ...route,
        url: canonicalUrl,
      });
    }
  }

  return uniqueRoutes;
}
