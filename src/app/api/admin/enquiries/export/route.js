export const dynamic = 'force-dynamic';
export const revalidate = 0;

import { NextResponse } from 'next/server';
import { query } from '@/../backend/database/db.js';
import { authorizeRequest } from '@/../backend/middleware/auth.js';

function escapeCsvCell(value) {
  const str = String(value ?? '').replace(/"/g, '""');
  return `"${str}"`;
}

export async function GET(req) {
  try {
    const auth = await authorizeRequest(req, { permissions: ['enquiries.download'] });
    if (!auth.allowed) return auth.response;

    const enquiries = await query(
      `SELECT e.*, s.name as service_name, sub.name as subservice_name
       FROM enquiries e
       LEFT JOIN services s ON e.service_id = s.id
       LEFT JOIN subservices sub ON e.subservice_id = sub.id
       WHERE e.isDeleted = 0 OR e.isDeleted IS NULL
       ORDER BY e.created_at DESC`
    );

    const headers = [
      'ID',
      'Name',
      'Email',
      'Phone',
      'City',
      'Service',
      'Sub-Service',
      'Message',
      'Status',
      'Added By',
      'Source',
      'Created At',
    ];

    const rows = enquiries.map((e) =>
      [
        e.id,
        e.name || '',
        e.email || '',
        e.number || '',
        e.city || '',
        e.service_name || '',
        e.subservice_name || '',
        e.message || '',
        e.status || 'new',
        e.addedBy || 'User',
        e.source || 'Website',
        e.created_at ? new Date(e.created_at).toISOString() : '',
      ]
        .map(escapeCsvCell)
        .join(',')
    );

    const csv = [headers.join(','), ...rows].join('\n');

    return new NextResponse(csv, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="enquiries-${new Date().toISOString().split('T')[0]}.csv"`,
        'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
      },
    });
  } catch (error) {
    console.error('enquiries export error:', error);
    return NextResponse.json({ status: false, message: error.message }, { status: 500 });
  }
}
