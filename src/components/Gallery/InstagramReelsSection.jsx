"use client";

import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Film,
  Play,
  ExternalLink,
  X,
  RefreshCw,
  AlertCircle,
} from "lucide-react";
import { parseInstagramReelUrl } from "@/lib/instagramReel";

export default function InstagramReelsSection({ initialReels = [] }) {
  const [reels, setReels] = useState(initialReels);
  const [loading, setLoading] = useState(initialReels.length === 0);
  const [error, setError] = useState(null);
  const [activeReel, setActiveReel] = useState(null);

  const fetchReels = useCallback(async () => {
    setError(null);
    if (reels.length === 0) setLoading(true);
    try {
      const res = await fetch(`/api/getinstagramreels?t=${Date.now()}`, {
        cache: "no-store",
      });
      const json = await res.json();
      if (!res.ok || !json?.status) {
        throw new Error(json?.message || "Failed to load Instagram Reels");
      }
      setReels(Array.isArray(json.data) ? json.data : []);
    } catch (err) {
      console.error("Failed to fetch Instagram reels:", err);
      setError("Unable to load Instagram Reels right now.");
    } finally {
      setLoading(false);
    }
  }, [reels.length]);

  useEffect(() => {
    fetchReels();
    // Fetch fresh active reels once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!activeReel) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setActiveReel(null);
    };
    window.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [activeReel]);

  return (
    <section
      id="instagram-reels"
      aria-label="Instagram Reels"
      className="relative w-full bg-[#05040a] border-t border-white/[0.06] py-16 sm:py-20 lg:py-24 px-4 sm:px-6 lg:px-8 overflow-hidden"
    >
      {/* Subtle Ambient Glows */}
      <div className="pointer-events-none absolute top-12 -right-32 w-80 h-80 bg-[#C73673]/12 blur-[140px] rounded-full" />
      <div className="pointer-events-none absolute bottom-12 -left-32 w-80 h-80 bg-[#8F5AFF]/12 blur-[140px] rounded-full" />

      <div className="relative z-10 max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-14">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gradient-to-r from-pink-500/15 via-purple-500/15 to-blue-500/15 border border-pink-500/30 text-pink-300 text-xs sm:text-sm font-semibold tracking-wider uppercase mb-4">
            <Film className="w-3.5 h-3.5 text-pink-400" />
            <span>INSTAGRAM REELS</span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white mb-4 leading-tight tracking-tight">
            Watch Our{" "}
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-[#C73673] via-[#8F5AFF] to-[#FF6FD8]">
              Instagram Reels
            </span>
          </h2>

          <p className="text-gray-300 text-sm sm:text-base lg:text-lg leading-relaxed font-light">
            Step inside our daily creative energy, studio moments, and behind-the-scenes highlights straight from our Instagram Reels.
          </p>
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="flex flex-wrap justify-center gap-6 lg:gap-7">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                style={{ width: "100%", maxWidth: "330px", height: "585px" }}
                className="rounded-2xl bg-white/[0.04] border border-white/[0.08] animate-pulse"
              />
            ))}
          </div>
        ) : error && reels.length === 0 ? (
          /* Error State */
          <div className="max-w-xl mx-auto text-center py-16 px-6 rounded-3xl bg-[#0c0a15]/80 border border-red-500/20 backdrop-blur-md">
            <div className="w-14 h-14 rounded-2xl bg-red-500/10 border border-red-500/25 flex items-center justify-center mx-auto mb-4">
              <AlertCircle className="w-6 h-6 text-red-400" />
            </div>
            <h3 className="text-lg sm:text-xl font-bold text-white">{error}</h3>
            <p className="text-sm text-gray-400 mt-2 mb-6">
              Please check your connection and try loading the reels again.
            </p>
            <button
              type="button"
              onClick={fetchReels}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-gradient-to-r from-[#C73673] to-[#8F5AFF] text-white text-sm font-semibold hover:opacity-95 transition-opacity cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Retry</span>
            </button>
          </div>
        ) : reels.length === 0 ? (
          /* Empty State */
          <div className="max-w-xl mx-auto text-center py-16 px-6 rounded-3xl bg-[#0c0a15]/80 border border-white/10 backdrop-blur-md">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#C73673]/20 to-[#8F5AFF]/20 border border-purple-500/30 flex items-center justify-center mx-auto mb-4">
              <Film className="w-6 h-6 text-purple-300" />
            </div>
            <h3 className="text-lg sm:text-xl font-bold text-white">
              Instagram Reels Coming Soon
            </h3>
            <p className="text-sm text-gray-400 mt-2 leading-relaxed">
              Active Instagram Reels added from the Digital Nawab admin panel will appear here automatically.
            </p>
          </div>
        ) : (
          /* Reels Vertical 9:16 Cards (Centered, Matching Gallery Portrait Style) */
          <div className="flex flex-wrap justify-center gap-6 lg:gap-7">
            {reels.map((reel, idx) => {
              const parsed = parseInstagramReelUrl(reel.reel_url);
              if (!parsed.isValid) return null;

              return (
                <motion.article
                  key={reel.id}
                  initial={{ opacity: 0, y: 18, scale: 0.97 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{
                    duration: 0.35,
                    delay: Math.min(idx * 0.05, 0.25),
                  }}
                  style={{ width: "100%", maxWidth: "330px" }}
                  className="group relative rounded-2xl overflow-hidden bg-[#0e0c18] border border-white/10 hover:border-purple-400/50 shadow-[0_14px_38px_rgba(0,0,0,0.45)] hover:shadow-[0_22px_50px_rgba(143,90,255,0.2)] transition-all duration-500"
                >
                  {/* Full Vertical 9:16 Reel Embed */}
                  <div
                    style={{
                      position: "relative",
                      width: "100%",
                      height: "585px",
                      overflow: "hidden",
                      backgroundColor: "#080612",
                    }}
                  >
                    <iframe
                      src={parsed.embedUrl}
                      title={`Digital Nawab Instagram Reel ${reel.id}`}
                      style={{
                        position: "absolute",
                        top: 0,
                        left: 0,
                        width: "100%",
                        height: "100%",
                        border: 0,
                      }}
                      scrolling="no"
                      loading="lazy"
                      allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                      allowFullScreen
                    />
                  </div>

                  {/* Clean Sleek Footer Bar */}
                  <div className="px-4 py-3 bg-[#0b0915] border-t border-white/[0.06] flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setActiveReel({
                          ...reel,
                          embedUrl: parsed.embedUrl,
                          canonicalUrl: parsed.canonicalUrl,
                        })
                      }
                      className="inline-flex items-center gap-2 text-xs font-semibold text-gray-200 hover:text-pink-300 transition-colors cursor-pointer"
                    >
                      <span className="w-6 h-6 rounded-full bg-gradient-to-r from-[#C73673] to-[#8F5AFF] text-white flex items-center justify-center">
                        <Play className="w-3 h-3 fill-current ml-0.5" />
                      </span>
                      <span>Watch Reel</span>
                    </button>

                    <a
                      href={parsed.canonicalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.06] hover:bg-white/15 border border-white/10 text-[11px] font-semibold text-gray-300 hover:text-white transition-colors"
                      title="Open on Instagram"
                    >
                      <span>Instagram</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </div>

      {/* Reel Lightbox Modal */}
      <AnimatePresence>
        {activeReel && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-xl flex items-center justify-center p-4"
            onClick={() => setActiveReel(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.2 }}
              style={{ width: "100%", maxWidth: "360px" }}
              className="relative rounded-3xl overflow-hidden bg-[#0e0c18] border border-white/15 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 bg-white/[0.03]">
                <span className="inline-flex items-center gap-2 text-xs font-semibold text-pink-200">
                  <Film className="w-4 h-4 text-pink-400" />
                  Instagram Reel
                </span>
                <div className="flex items-center gap-2">
                  <a
                    href={activeReel.canonicalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-gradient-to-r from-[#C73673] to-[#8F5AFF] text-white text-xs font-semibold hover:opacity-90 transition-opacity"
                  >
                    <span>Instagram</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                  <button
                    type="button"
                    onClick={() => setActiveReel(null)}
                    className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                    aria-label="Close Reel Player"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div
                style={{
                  position: "relative",
                  width: "100%",
                  height: "585px",
                  maxHeight: "80vh",
                  overflow: "hidden",
                  backgroundColor: "#000000",
                }}
              >
                <iframe
                  src={activeReel.embedUrl}
                  title={`Instagram Reel Player ${activeReel.id}`}
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    width: "100%",
                    height: "100%",
                    border: 0,
                  }}
                  scrolling="no"
                  allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                  allowFullScreen
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
