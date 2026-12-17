export const dynamic = 'force-dynamic';
export const revalidate = 0;

import { NextResponse } from 'next/server';
import { getAllCareers, getCareerFilterOptions } from '@/../backend/services/pageService.js';

const NO_CACHE_HEADERS = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
  'Pragma': 'no-cache',
  'Expires': '0',
};

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const filters = {
      department_id: searchParams.get('department_id') || '',
      position_id: searchParams.get('position_id') || '',
      experience_level_id: searchParams.get('experience_level_id') || '',
      location: searchParams.get('location') || '',
      work_mode: searchParams.get('work_mode') || '',
      job_type: searchParams.get('job_type') || '',
      search: searchParams.get('search') || '',
    };

    const hasFilters = Object.values(filters).some((v) => String(v).trim() !== '');

    const [careers, filterOptions, allPublished] = await Promise.all([
      getAllCareers(filters),
      getCareerFilterOptions(),
      hasFilters ? getAllCareers({}) : Promise.resolve(null),
    ]);

    return NextResponse.json(
      {
        status: true,
        data: careers,
        vacancies: allPublished || careers,
        filters: filterOptions,
        msg: 'Data get successfully',
      },
      { headers: NO_CACHE_HEADERS }
    );
  } catch (error) {
    console.error('getcareer error:', error);
    return NextResponse.json(
      {
        status: false,
        data: [],
        vacancies: [],
        filters: { departments: [], positions: [], experienceLevels: [], locations: [] },
        msg: error.message,
      },
      { status: 500, headers: NO_CACHE_HEADERS }
    );
  }
}
