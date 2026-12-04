export const dynamic = "force-dynamic";
export const revalidate = 0;

import React from "react";
import CityPageClient from "@/components/City/CityPageClient";
import { getCityCompleteData } from "@/../backend/services/pageService.js";
import { getPageMeta } from '@/lib/getPageMeta';

export async function generateMetadata({ params }) {
  const resolvedParams = await params;
  const slug = resolvedParams?.slug;

  const adminMeta = await getPageMeta(`/city/${slug}`);
  if (adminMeta && (adminMeta.title || adminMeta.description)) {
    return adminMeta;
  }

  const data = await getCityCompleteData(slug);
  const city = data?.city;

  if (!city) {
    return {};
  }

  return {
    ...(city.meta_title ? { title: city.meta_title } : {}),
    ...(city.meta_description ? { description: city.meta_description } : {}),
    alternates: {
      canonical: `https://www.digitalnawab.com/city/${city.slug}`,
    },
  };
}

export default async function CityPage({ params }) {
  const resolvedParams = await params;
  const slug = resolvedParams?.slug;
  const data = await getCityCompleteData(slug);

  return (
    <CityPageClient
      city={data?.city || null}
      allCities={data?.allCities || []}
      slug={slug}
      approaches={data?.approaches}
      strategic={data?.strategic}
      services={data?.services}
      pricing={data?.pricing}
      howWeWork={data?.howWeWork}
      projects={data?.projects}
      whyChooseUs={data?.whyChooseUs}
      faqs={data?.faqs}
      testimonials={data?.testimonials}
    />
  );
}
