export const dynamic = "force-dynamic";
export const revalidate = 0;

import JobDetailPageClient from "./JobDetailPageClient";
import { getCareerById } from "@/../backend/services/pageService.js";
import { getPageMeta } from '@/lib/getPageMeta';

export async function generateMetadata({ params }) {
  try {
    const resolvedParams = await params;
    const slug = resolvedParams?.slug;

    const adminMeta = await getPageMeta(`/job-detail/${slug}`);
    if (adminMeta && (adminMeta.title || adminMeta.description)) {
      return adminMeta;
    }

    const job = await getCareerById(slug);

    if (!job) {
      return {};
    }

    const title = job.title || job.desig || undefined;
    const description = job.about_role?.slice(0, 160) || undefined;

    return {
      ...(title ? { title } : {}),
      ...(description ? { description } : {}),
      alternates: {
        canonical: `https://www.digitalnawab.com/job-detail/${slug}`,
      },
      ...(title || description
        ? {
            openGraph: {
              ...(title ? { title } : {}),
              ...(description ? { description } : {}),
              url: `https://www.digitalnawab.com/job-detail/${slug}`,
              type: "website",
              locale: "en_US",
              siteName: "Digital Nawab",
            },
            twitter: {
              card: "summary_large_image",
              ...(title ? { title } : {}),
              ...(description ? { description } : {}),
            },
          }
        : {}),
    };
  } catch (err) {
    console.error("Error fetching job metadata:", err);
    return {};
  }
}

export default async function JobDetailPage({ params }) {
  const resolvedParams = await params;
  const slug = resolvedParams?.slug;
  const initialJob = slug ? await getCareerById(slug, { includeUnpublished: false }) : null;
  return <JobDetailPageClient slug={slug} initialJob={initialJob} />;
}
