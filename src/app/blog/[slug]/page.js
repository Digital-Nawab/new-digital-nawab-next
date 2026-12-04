export const dynamic = "force-dynamic";
export const revalidate = 0;

import BlogDetailPageClient from "./BlogDetailPageClient";
import { getBlogByUrl, getRecentBlogs } from "@/../backend/services/pageService.js";
import { getPageMeta } from '@/lib/getPageMeta';

// --- Metadata for SEO ---
export async function generateMetadata({ params }) {
  try {
    const resolvedParams = await params;
    const slug = resolvedParams?.slug;

    // Check if an admin tag exists for this specific blog page
    const adminMeta = await getPageMeta(`/blog/${slug}`);
    if (adminMeta && (adminMeta.title || adminMeta.description)) {
      return adminMeta;
    }

    const data = await getBlogByUrl(slug);

    if (!data) {
      return {};
    }

    const rawBanner = data.banner_img || data.card_img;
    const bannerUrl = rawBanner
      ? rawBanner.startsWith("http")
        ? rawBanner
        : `https://www.digitalnawab.com/${rawBanner.replace(/^\/+/, "")}`
      : null;

    const title = data.meta_key || data.title || undefined;
    const description =
      data.meta_desc ||
      (data.description
        ? data.description.replace(/<[^>]+>/g, "").slice(0, 160)
        : undefined);
    const keywords = Array.isArray(data.keyword)
      ? data.keyword.filter(Boolean).join(", ")
      : typeof data.keyword === "string" && data.keyword.trim()
      ? data.keyword
      : undefined;

    return {
      ...(title ? { title } : {}),
      ...(description ? { description } : {}),
      ...(keywords ? { keywords } : {}),
      alternates: {
        canonical: `https://www.digitalnawab.com/blog/${data.url}`,
      },
      openGraph: {
        ...(title ? { title } : {}),
        ...(description ? { description } : {}),
        url: `https://www.digitalnawab.com/blog/${data.url}`,
        type: "article",
        ...(data.author ? { authors: [data.author] } : {}),
        ...(data.published ? { publishedTime: data.published } : {}),
        ...(bannerUrl
          ? {
              images: [
                {
                  url: bannerUrl,
                  width: 1200,
                  height: 600,
                  ...(title ? { alt: title } : {}),
                },
              ],
            }
          : {}),
      },
      twitter: {
        card: "summary_large_image",
        ...(title ? { title } : {}),
        ...(description ? { description } : {}),
        ...(bannerUrl ? { images: [bannerUrl] } : {}),
      },
    };
  } catch (error) {
    console.error("Failed to fetch blog metadata:", error);
    return {};
  }
}

// --- Page Component (Server Fetch + Client Shell) ---
export default async function BlogDetailWrapper({ params }) {
  const resolvedParams = await params;
  const slug = resolvedParams?.slug;

  const [initialData, initialRecentBlogs] = await Promise.all([
    getBlogByUrl(slug),
    getRecentBlogs(10),
  ]);

  return (
    <BlogDetailPageClient
      params={slug}
      initialData={initialData}
      initialRecentBlogs={initialRecentBlogs}
    />
  );
}
