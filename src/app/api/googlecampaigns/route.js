export const dynamic = 'force-dynamic';
export const revalidate = 0;

import { NextResponse } from 'next/server';
import { query } from '@/../backend/database/db.js';

export async function GET() {
  try {
    const data = await query('SELECT * FROM google_compaigns ORDER BY id ASC');
    return NextResponse.json({ message: 'Getting data sucessfully', data }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ message: error.message, data: [] }, { status: 500 });
  }
}
