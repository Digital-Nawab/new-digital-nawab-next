export const dynamic = 'force-dynamic';
export const revalidate = 0;

import { NextResponse } from 'next/server';
import { getCareerById } from '@/../backend/services/pageService.js';

const NO_CACHE_HEADERS = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
  'Pragma': 'no-cache',
  'Expires': '0',
};

export async function GET(req, { params }) {
  try {
    const { id } = await params;
    const career = await getCareerById(id, { includeUnpublished: false });

    if (!career) {
      return NextResponse.json(
        { status: false, data: null, msg: 'Career not found or closed' },
        { status: 404, headers: NO_CACHE_HEADERS }
      );
    }

    return NextResponse.json(
      {
        status: true,
        data: career,
        msg: 'Getting data successfully',
      },
      { headers: NO_CACHE_HEADERS }
    );
  } catch (error) {
    console.error('careerdetail error:', error);
    return NextResponse.json(
      { status: false, data: null, msg: error.message },
      { status: 500, headers: NO_CACHE_HEADERS }
    );
  }
}
