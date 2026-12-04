export const dynamic = "force-dynamic";
export const revalidate = 0;

import React from "react";
import GalleryPageClient from "@/components/Gallery/GalleryPageClient";
import { getPageMeta } from "@/lib/getPageMeta";
import { query } from "@/../backend/database/db.js";
import { ensureGalleryTable } from "@/../backend/helpers/gallery-table.js";

export async function generateMetadata() {
  return await getPageMeta("/gallery");
}

export default async function GalleryPage() {
  let initialItems = [];
  try {
    await ensureGalleryTable();
    const rows = await query(
      "SELECT id, title, category, description, image, alt_text, sort_order, is_active, created_at FROM `gallery` WHERE is_active = 1 ORDER BY sort_order ASC, id DESC"
    );
    initialItems = Array.isArray(rows)
      ? rows.map((r) => ({
          ...r,
          created_at: r.created_at ? new Date(r.created_at).toISOString() : null,
        }))
      : [];
  } catch (err) {
    console.error("Gallery SSR fetch error:", err);
  }

  return <GalleryPageClient initialItems={initialItems} />;
}
