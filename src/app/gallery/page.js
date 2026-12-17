export const dynamic = "force-dynamic";
export const revalidate = 0;

import React from "react";
import GalleryPageClient from "@/components/Gallery/GalleryPageClient";
import { getPageMeta } from "@/lib/getPageMeta";
import { query } from "@/../backend/database/db.js";
import { ensureGalleryTable } from "@/../backend/helpers/gallery-table.js";
import { ensureInstagramReelsTable } from "@/../backend/helpers/instagram-reels-table.js";

export async function generateMetadata() {
  return await getPageMeta("/gallery");
}

export default async function GalleryPage() {
  let initialItems = [];
  let initialReels = [];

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

  try {
    await ensureInstagramReelsTable();
    const reelRows = await query(
      "SELECT id, reel_url, is_active, created_at FROM `instagram_reels` WHERE is_active = 1 ORDER BY id DESC"
    );
    initialReels = Array.isArray(reelRows)
      ? reelRows.map((r) => ({
        ...r,
        created_at: r.created_at ? new Date(r.created_at).toISOString() : null,
      }))
      : [];
  } catch (err) {
    console.error("Instagram Reels SSR fetch error:", err);
  }

  return <GalleryPageClient initialItems={initialItems} initialReels={initialReels} />;
}
