export const dynamic = 'force-dynamic';
export const revalidate = 0;

import Career from '@/components/carrer/Career';
import React from 'react';
import { getPageMeta } from '@/lib/getPageMeta';
import { getAllCareers, getCareerFilterOptions } from '@/../backend/services/pageService.js';

export async function generateMetadata() {
  return await getPageMeta('/career');
}

const page = async () => {
  const [initialJobs, initialFilters] = await Promise.all([
    getAllCareers(),
    getCareerFilterOptions(),
  ]);

  return (
    <div>
      <Career initialJobs={initialJobs} initialFilters={initialFilters} />
    </div>
  );
};

export default page;
