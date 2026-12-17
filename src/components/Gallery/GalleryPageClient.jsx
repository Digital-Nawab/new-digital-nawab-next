"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  ZoomIn,
  ZoomOut,
  X,
  ChevronLeft,
  ChevronRight,
  Images,
  Layers,
  Users,
  Lightbulb,
  TrendingUp,
  PartyPopper,
  ArrowRight,
  ArrowDown,
  Plus,
  CheckCircle2,
} from "lucide-react";
import { resolveAssetUrl } from "@/lib/resolveAssetUrl";
import InstagramReelsSection from "./InstagramReelsSection";

const ITEMS_PER_PAGE = 12;

const cultureCards = [
  {
    title: "Teamwork",
    description: "Collaboration and shared ideas that bring better results.",
    icon: Users,
    accent: "text-pink-400",
    iconBg: "bg-pink-500/10 border-pink-500/25",
    hoverBorder: "hover:border-pink-500/45",
    glow: "from-[#C73673]/15 via-transparent to-transparent",
  },
  {
    title: "Creativity",
    description:
      "Exploring new ideas and creative approaches to digital challenges.",
    icon: Lightbulb,
    accent: "text-purple-400",
    iconBg: "bg-purple-500/10 border-purple-500/25",
    hoverBorder: "hover:border-purple-500/45",
    glow: "from-[#8F5AFF]/15 via-transparent to-transparent",
  },
  {
    title: "Learning & Growth",
    description:
      "Building knowledge, improving skills and growing together.",
    icon: TrendingUp,
    accent: "text-cyan-400",
    iconBg: "bg-cyan-500/10 border-cyan-500/25",
    hoverBorder: "hover:border-cyan-500/45",
    glow: "from-[#00F0FF]/15 via-transparent to-transparent",
  },
  {
    title: "Celebrations",
    description:
      "Appreciating milestones and creating memorable moments together.",
    icon: PartyPopper,
    accent: "text-amber-400",
    iconBg: "bg-amber-500/10 border-amber-500/25",
    hoverBorder: "hover:border-amber-500/45",
    glow: "from-amber-500/15 via-transparent to-transparent",
  },
];

export default function GalleryPageClient({ initialItems = [], initialReels = [] }) {
  const [items, setItems] = useState(initialItems);
  const [loading, setLoading] = useState(initialItems.length === 0);
  const [activeCategory, setActiveCategory] = useState("All");
  const [visibleCount, setVisibleCount] = useState(ITEMS_PER_PAGE);
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [isZoomed, setIsZoomed] = useState(false);

  useEffect(() => {
    let active = true;
    const fetchGallery = async () => {
      try {
        const res = await fetch(`/api/getgallery?t=${Date.now()}`, {
          cache: "no-store",
        });
        const json = await res.json();
        if (active && json?.status && Array.isArray(json.data)) {
          setItems(json.data);
        }
      } catch (err) {
        console.error("Failed to fetch gallery items:", err);
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchGallery();
    return () => {
      active = false;
    };
  }, []);

  const categories = useMemo(() => {
    const counts = new Map();
    items.forEach((item) => {
      const cat = (item.category || "").trim();
      if (cat) {
        counts.set(cat, (counts.get(cat) || 0) + 1);
      }
    });
    return [
      { name: "All", count: items.length },
      ...Array.from(counts.entries()).map(([name, count]) => ({ name, count })),
    ];
  }, [items]);

  const filteredItems = useMemo(() => {
    if (activeCategory === "All") return items;
    return items.filter(
      (item) =>
        (item.category || "").trim().toLowerCase() ===
        activeCategory.toLowerCase()
    );
  }, [items, activeCategory]);

  const visibleItems = useMemo(() => {
    return filteredItems.slice(0, visibleCount);
  }, [filteredItems, visibleCount]);

  const hasMore = filteredItems.length > visibleCount;

  const selectedItem =
    lightboxIndex !== null && filteredItems[lightboxIndex]
      ? filteredItems[lightboxIndex]
      : null;

  const openLightbox = (index) => {
    setIsZoomed(false);
    setLightboxIndex(index);
  };

  const closeLightbox = useCallback(() => {
    setIsZoomed(false);
    setLightboxIndex(null);
  }, []);

  const showPrev = useCallback(() => {
    if (filteredItems.length === 0) return;
    setIsZoomed(false);
    setLightboxIndex((prev) =>
      prev === null
        ? 0
        : (prev - 1 + filteredItems.length) % filteredItems.length
    );
  }, [filteredItems.length]);

  const showNext = useCallback(() => {
    if (filteredItems.length === 0) return;
    setIsZoomed(false);
    setLightboxIndex((prev) =>
      prev === null ? 0 : (prev + 1) % filteredItems.length
    );
  }, [filteredItems.length]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") showPrev();
      if (e.key === "ArrowRight") showNext();
    };
    window.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [lightboxIndex, closeLightbox, showPrev, showNext]);

  // Reset active category if it no longer exists after updates
  useEffect(() => {
    if (
      activeCategory !== "All" &&
      !categories.some(
        (c) => c.name.toLowerCase() === activeCategory.toLowerCase()
      )
    ) {
      setActiveCategory("All");
    }
  }, [categories, activeCategory]);

  return (
    <main className="w-full min-h-screen bg-[#05040a] text-white overflow-x-clip selection:bg-purple-500 selection:text-white">
      {/* =================================================================== */}
      {/* 1. HERO SECTION                                                     */}
      {/* =================================================================== */}
      <section
        className="relative w-full pt-32 pb-20 lg:pt-40 lg:pb-24 px-4 sm:px-6 lg:px-8 overflow-hidden border-b border-white/[0.06]"
        aria-label="Gallery Hero"
      >
        {/* Background Existing Team Image + Atmospheric Dark Overlay */}
        <div className="pointer-events-none absolute inset-0">
          <img
            src="/assets/images/about/about-office.webp"
            alt="Digital Nawab Team Workspace"
            className="w-full h-full object-cover object-center opacity-20 scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#05040a]/90 via-[#05040a]/80 to-[#05040a]" />
        </div>

        {/* Subtle Brand Ambient Glows */}
        <div className="pointer-events-none absolute -top-28 left-1/2 -translate-x-1/2 w-[620px] h-[420px] bg-gradient-to-b from-[#8F5AFF]/20 via-[#C73673]/15 to-transparent blur-[140px] rounded-full" />
        <div className="pointer-events-none absolute bottom-0 -right-32 w-[360px] h-[360px] bg-[#00F0FF]/10 blur-[130px] rounded-full" />

        {/* Architectural Grid Overlay */}
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#ffffff06_1px,transparent_1px),linear-gradient(to_bottom,#ffffff06_1px,transparent_1px)] bg-[size:3.5rem_3.5rem] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_40%,#000_65%,transparent_100%)]" />

        <div className="relative z-10 max-w-5xl mx-auto text-center">
          {/* Breadcrumb Pill */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/[0.05] border border-white/10 backdrop-blur-md mb-6 shadow-lg shadow-purple-500/10"
          >
            <Link
              href="/"
              className="text-xs sm:text-sm font-medium text-gray-400 hover:text-white transition-colors"
            >
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-gray-500" />
            <span className="text-xs sm:text-sm font-semibold text-transparent bg-clip-text bg-gradient-to-r from-pink-400 to-purple-300">
              Gallery
            </span>
          </motion.div>

          {/* Eyebrow Badge */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.06 }}
            className="flex justify-center mb-6"
          >
            <div className="inline-flex items-center gap-2.5 px-4 sm:px-5 py-1.5 sm:py-2 rounded-full bg-gradient-to-r from-purple-500/15 via-pink-500/15 to-blue-500/15 border border-purple-500/30 text-purple-200 text-xs sm:text-sm font-semibold uppercase tracking-widest backdrop-blur-md">
              <span className="w-2 h-2 rounded-full bg-[#C73673] animate-pulse" />
              <Sparkles className="w-3.5 h-3.5 text-purple-400" />
              <span>INSIDE DIGITAL NAWAB</span>
            </div>
          </motion.div>

          {/* Main Heading */}
          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.12 }}
            className="text-3xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-[1.12] mb-6"
          >
            A Glimpse Into Our{" "}
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-[#C73673] via-[#8F5AFF] to-[#FF6FD8]">
              Creative World
            </span>
          </motion.h1>

          {/* Description */}
          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.18 }}
            className="text-gray-300 text-base sm:text-lg lg:text-xl font-normal leading-relaxed max-w-3xl mx-auto mb-9"
          >
            Discover the people, creativity and moments behind Digital Nawab.
            Explore our workplace, team collaborations, celebrations and
            memorable experiences that reflect our passion for digital
            innovation and growth.
          </motion.p>

          {/* Subtle Action + Live Stats */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.24 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6"
          >
            <a
              href="#gallery-showcase"
              className="group inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-gradient-to-r from-[#C73673] via-[#8F5AFF] to-[#FF6FD8] text-white font-bold text-sm sm:text-base transition-all duration-300 hover:scale-[1.03] shadow-lg shadow-[#C73673]/25"
            >
              <span>Browse Gallery</span>
              <ArrowDown className="w-4 h-4 group-hover:translate-y-0.5 transition-transform" />
            </a>

            <div className="flex items-center gap-5 px-5 py-3 rounded-full bg-white/[0.04] border border-white/10 backdrop-blur-md text-xs sm:text-sm text-gray-300">
              <span className="flex items-center gap-2">
                <Images className="w-4 h-4 text-pink-400" />
                <strong className="text-white">{items.length}</strong>{" "}
                {items.length === 1 ? "Photo" : "Photos"}
              </span>
              <span className="w-1 h-1 rounded-full bg-white/25" />
              <span className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-purple-400" />
                <strong className="text-white">
                  {Math.max(categories.length - 1, 0)}
                </strong>{" "}
                {categories.length - 1 === 1 ? "Category" : "Categories"}
              </span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* 2. GALLERY INTRODUCTION, FILTERS & MASONRY GALLERY                  */}
      {/* =================================================================== */}
      <section
        id="gallery-showcase"
        className="relative z-10 py-16 sm:py-20 lg:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto"
      >
        {/* Section 2: Gallery Introduction */}
        <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/[0.04] border border-white/10 text-pink-300 text-xs sm:text-sm font-semibold tracking-wider uppercase mb-4">
            <Images className="w-3.5 h-3.5 text-pink-400" />
            <span>LIFE AT DIGITAL NAWAB</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white mb-4 leading-tight tracking-tight">
            Explore{" "}
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-[#C73673] via-[#8F5AFF] to-[#FF6FD8]">
              Our Gallery
            </span>
          </h2>
          <p className="text-gray-300 text-sm sm:text-base lg:text-lg leading-relaxed font-light">
            Every picture captures a moment, and every moment tells a story. Our
            gallery offers a closer look at life at Digital Nawab, showcasing our
            workplace, team activities, celebrations and memorable experiences.
            Take a look at the people and moments that make our journey
            meaningful.
          </p>
        </div>

        {/* Category Filter Tabs */}
        {items.length > 0 && (
          <div className="mb-10 sm:mb-12">
            <div className="flex items-center justify-start sm:justify-center gap-2.5 overflow-x-auto pb-2 no-scrollbar">
              {categories.map((cat) => {
                const isActive =
                  activeCategory.toLowerCase() === cat.name.toLowerCase();
                return (
                  <button
                    key={cat.name}
                    type="button"
                    onClick={() => {
                      setActiveCategory(cat.name);
                      setVisibleCount(ITEMS_PER_PAGE);
                      setLightboxIndex(null);
                    }}
                    className={`relative shrink-0 px-5 py-2.5 rounded-full text-xs sm:text-sm font-medium tracking-wide transition-colors duration-200 border cursor-pointer ${isActive
                        ? "text-white border-purple-400/60"
                        : "text-gray-300 border-white/10 bg-white/[0.04] hover:bg-white/[0.09] hover:text-white hover:border-white/25"
                      }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="activeGalleryTab"
                        transition={{
                          type: "spring",
                          stiffness: 380,
                          damping: 30,
                        }}
                        className="absolute inset-0 rounded-full bg-gradient-to-r from-[#C73673] to-[#8F5AFF] shadow-lg shadow-purple-500/25"
                      />
                    )}
                    <span className="relative z-10 flex items-center gap-2 font-semibold">
                      <span>{cat.name}</span>
                      <span
                        className={`text-[11px] px-2 py-0.5 rounded-full ${isActive
                            ? "bg-black/25 text-white"
                            : "bg-white/10 text-gray-400"
                          }`}
                      >
                        {cat.count}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Masonry Image Grid */}
        {loading ? (
          <div className="columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-5 lg:gap-6">
            {[280, 350, 240, 310, 295, 255, 335, 285].map((h, i) => (
              <div
                key={i}
                style={{ height: `${h}px` }}
                className="mb-5 lg:mb-6 break-inside-avoid rounded-2xl bg-white/[0.04] border border-white/[0.08] animate-pulse"
              />
            ))}
          </div>
        ) : visibleItems.length === 0 ? (
          <div className="max-w-xl mx-auto text-center py-20 px-6 rounded-3xl bg-[#0c0a15]/80 border border-white/10 backdrop-blur-md">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#C73673]/20 to-[#8F5AFF]/20 border border-purple-500/30 flex items-center justify-center mx-auto mb-5">
              <Images className="w-7 h-7 text-purple-300" />
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white">
              {items.length === 0
                ? "Gallery Showcase Coming Soon"
                : `No Photos in "${activeCategory}"`}
            </h2>
            <p className="text-sm text-gray-400 mt-2.5 leading-relaxed">
              {items.length === 0
                ? "Photos uploaded from the Digital Nawab admin panel will appear here automatically."
                : "Select another category above to explore more moments."}
            </p>
          </div>
        ) : (
          <>
            <motion.div
              layout
              className="columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-5 lg:gap-6"
            >
              <AnimatePresence mode="popLayout">
                {visibleItems.map((item, idx) => {
                  const imgSrc = resolveAssetUrl(item.image);
                  return (
                    <motion.article
                      key={item.id}
                      layout
                      initial={{ opacity: 0, y: 18, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{
                        duration: 0.35,
                        delay: Math.min(idx * 0.03, 0.2),
                      }}
                      onClick={() => openLightbox(idx)}
                      className="group relative mb-5 lg:mb-6 break-inside-avoid rounded-2xl overflow-hidden bg-[#0e0c18] border border-white/10 hover:border-purple-400/50 shadow-[0_14px_38px_rgba(0,0,0,0.45)] hover:shadow-[0_22px_50px_rgba(143,90,255,0.16)] transition-all duration-500 cursor-pointer"
                    >
                      <div className="relative overflow-hidden">
                        <img
                          src={imgSrc}
                          alt={item.alt_text || item.title}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-auto block object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                        />

                        {/* Vignette Overlay */}
                        <div className="absolute inset-0 bg-gradient-to-t from-[#05040a]/95 via-[#05040a]/25 to-transparent opacity-50 group-hover:opacity-95 transition-opacity duration-300" />

                        {/* Top Bar: Category & Zoom Icon */}
                        <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
                          <span className="px-3 py-1 rounded-full text-[11px] font-semibold tracking-wide uppercase bg-black/65 text-purple-200 border border-purple-400/30 backdrop-blur-md">
                            {item.category}
                          </span>
                          <span className="w-8 h-8 rounded-full bg-black/60 border border-white/20 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 -translate-y-1 group-hover:translate-y-0 transition-all duration-300 backdrop-blur-md">
                            <ZoomIn className="w-4 h-4" />
                          </span>
                        </div>

                        {/* Bottom Title & Caption */}
                        <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-5 translate-y-1.5 group-hover:translate-y-0 transition-transform duration-300">
                          <h3 className="text-base sm:text-lg font-bold text-white leading-snug">
                            {item.title}
                          </h3>
                          {item.description && (
                            <p className="text-xs sm:text-[13px] text-gray-300 mt-1.5 line-clamp-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 leading-relaxed">
                              {item.description}
                            </p>
                          )}
                        </div>
                      </div>
                    </motion.article>
                  );
                })}
              </AnimatePresence>
            </motion.div>

            {/* Load More Button */}
            {hasMore && (
              <div className="mt-12 flex justify-center">
                <button
                  type="button"
                  onClick={() =>
                    setVisibleCount((prev) => prev + ITEMS_PER_PAGE)
                  }
                  className="group inline-flex items-center gap-2.5 px-8 py-3.5 rounded-full bg-white/[0.06] hover:bg-gradient-to-r hover:from-[#C73673] hover:to-[#8F5AFF] border border-white/15 hover:border-transparent text-white font-semibold text-sm sm:text-base transition-all duration-300 shadow-lg cursor-pointer"
                >
                  <Plus className="w-4 h-4 group-hover:rotate-90 transition-transform duration-300" />
                  <span>
                    Load More ({filteredItems.length - visibleCount} remaining)
                  </span>
                </button>
              </div>
            )}
          </>
        )}
      </section>

      {/* =================================================================== */}
      {/* 2.5 INSTAGRAM REELS SECTION                                         */}
      {/* =================================================================== */}
      <InstagramReelsSection initialReels={initialReels} />

      {/* =================================================================== */}
      {/* 3. SECTION A: MORE THAN JUST WORK (OUR CULTURE)                     */}
      {/* =================================================================== */}
      <section className="relative w-full bg-[#080612] border-t border-white/[0.06] py-20 lg:py-24 px-4 sm:px-6 lg:px-8 overflow-hidden">
        <div className="pointer-events-none absolute top-1/4 -left-32 w-80 h-80 bg-[#8F5AFF]/10 blur-[140px] rounded-full" />
        <div className="pointer-events-none absolute bottom-10 right-0 w-80 h-80 bg-[#C73673]/10 blur-[140px] rounded-full" />

        <div className="relative z-10 max-w-7xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-14 sm:mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gradient-to-r from-purple-500/15 via-pink-500/15 to-blue-500/15 border border-purple-500/30 text-purple-300 text-xs sm:text-sm font-semibold tracking-wider uppercase mb-5">
              <Sparkles className="w-3.5 h-3.5 text-pink-400" />
              <span>OUR CULTURE</span>
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white mb-5 leading-tight tracking-tight">
              More Than Just Work,{" "}
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-purple-400 via-pink-400 to-[#FF6FD8]">
                It&apos;s Our Culture
              </span>
            </h2>

            <p className="text-gray-300 text-base sm:text-lg leading-relaxed font-light">
              At Digital Nawab, creativity goes beyond the screen. Our journey
              is shaped by teamwork, shared ideas, continuous learning and the
              people who make every experience meaningful.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {cultureCards.map((card, idx) => {
              const Icon = card.icon;
              return (
                <motion.div
                  key={card.title}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: idx * 0.08 }}
                  className={`group relative rounded-3xl p-7 bg-[#0c0a16]/85 border border-white/[0.08] ${card.hoverBorder} hover:bg-[#120e22]/90 transition-all duration-300 shadow-xl overflow-hidden flex flex-col justify-between`}
                >
                  <div
                    className={`absolute inset-0 bg-gradient-to-b ${card.glow} opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none`}
                  />
                  <div className="relative z-10">
                    <div
                      className={`w-12 h-12 rounded-2xl border ${card.iconBg} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}
                    >
                      <Icon className={`w-6 h-6 ${card.accent}`} />
                    </div>
                    <h3 className="text-xl font-bold text-white mb-3 group-hover:text-purple-200 transition-colors">
                      {card.title}
                    </h3>
                    <p className="text-gray-400 text-sm sm:text-[15px] leading-relaxed font-light">
                      {card.description}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* 4. BOTTOM CTA SECTION                                               */}
      {/* =================================================================== */}
      <section className="relative w-full bg-[#05040a] py-20 lg:py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto">
          <div className="relative p-[1px] rounded-[2rem] bg-gradient-to-r from-[#C73673]/55 via-[#8F5AFF]/50 to-[#00F0FF]/45 shadow-[0_24px_80px_rgba(143,90,255,0.18)]">
            <div className="relative rounded-[calc(2rem-1px)] px-6 py-12 sm:px-12 sm:py-16 lg:px-16 lg:py-20 bg-[#0b0816] overflow-hidden text-center">
              {/* Atmospheric Glows & Grid Texture */}
              <div className="pointer-events-none absolute -top-24 left-1/4 w-80 h-80 bg-[#C73673]/20 blur-[120px] rounded-full" />
              <div className="pointer-events-none absolute -bottom-24 right-1/4 w-80 h-80 bg-[#8F5AFF]/20 blur-[120px] rounded-full" />
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(#ffffff10_1px,transparent_1px)] [background-size:24px_24px] opacity-40" />

              <div className="relative z-10 max-w-3xl mx-auto">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/[0.06] border border-white/15 text-purple-200 text-xs sm:text-sm font-semibold uppercase tracking-widest mb-6 backdrop-blur-md">
                  <Sparkles className="w-3.5 h-3.5 text-pink-400" />
                  <span>Partner With Digital Nawab</span>
                </div>

                <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white leading-[1.15] tracking-tight mb-5">
                  Let&apos;s Create Something{" "}
                  <span className="bg-clip-text text-transparent bg-gradient-to-r from-[#FF6FD8] via-[#8F5AFF] to-[#00F0FF]">
                    Amazing Together
                  </span>
                </h2>

                <p className="text-gray-300 text-base sm:text-lg leading-relaxed font-light max-w-2xl mx-auto mb-9">
                  Have an idea or looking to grow your business online?
                  Let&apos;s discuss how Digital Nawab can help you achieve your
                  digital goals.
                </p>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                  <Link
                    href="/contact-us"
                    className="group w-full sm:w-auto inline-flex items-center justify-center gap-3 px-9 py-4 rounded-full bg-gradient-to-r from-[#C73673] via-[#8F5AFF] to-[#FF6FD8] text-white font-bold text-sm sm:text-base transition-all duration-300 hover:scale-[1.03] shadow-xl shadow-[#C73673]/30 hover:shadow-[#8F5AFF]/40"
                  >
                    <span>Let&apos;s Talk</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </Link>

                  <Link
                    href="/portfolio"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-full bg-white/[0.05] hover:bg-white/[0.1] border border-white/15 hover:border-purple-400/50 text-gray-200 hover:text-white font-semibold text-sm sm:text-base transition-all backdrop-blur-md"
                  >
                    <span>View Our Portfolio</span>
                  </Link>
                </div>

                <div className="mt-10 pt-7 border-t border-white/[0.08] flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-xs sm:text-sm text-gray-400">
                  <span className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    Dedicated Strategy Team
                  </span>
                  <span className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-pink-400" />
                    Result-Driven Execution
                  </span>
                  <span className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-purple-400" />
                    End-to-End Digital Growth
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* LUXURY LIGHTBOX MODAL                                               */}
      {/* =================================================================== */}
      <AnimatePresence>
        {selectedItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeLightbox}
            className="fixed inset-0 z-[100] bg-black/92 backdrop-blur-xl flex flex-col justify-between p-4 sm:p-6 lg:p-8"
          >
            {/* Top Bar */}
            <div
              className="flex items-center justify-between gap-4 max-w-6xl w-full mx-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center gap-3">
                <span className="px-3.5 py-1 rounded-full text-xs font-semibold tracking-wider uppercase bg-purple-500/20 text-purple-200 border border-purple-400/35">
                  {selectedItem.category}
                </span>
                <span className="text-xs text-gray-400 font-medium">
                  {lightboxIndex + 1} / {filteredItems.length}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsZoomed((z) => !z)}
                  className="p-2.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white transition-colors cursor-pointer"
                  aria-label={isZoomed ? "Zoom out" : "Zoom in"}
                  title={isZoomed ? "Zoom Out" : "Zoom In"}
                >
                  {isZoomed ? (
                    <ZoomOut className="w-4 h-4" />
                  ) : (
                    <ZoomIn className="w-4 h-4" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={closeLightbox}
                  className="p-2.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white transition-colors cursor-pointer"
                  aria-label="Close lightbox"
                  title="Close (Esc)"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Image Stage */}
            <div
              className="relative flex-1 flex items-center justify-center my-4 overflow-auto"
              onClick={(e) => e.stopPropagation()}
            >
              {filteredItems.length > 1 && (
                <button
                  type="button"
                  onClick={showPrev}
                  className="fixed left-3 sm:left-6 top-1/2 -translate-y-1/2 z-20 p-3 rounded-full bg-black/70 hover:bg-[#8F5AFF] text-white border border-white/20 hover:border-purple-400 transition-all backdrop-blur-md cursor-pointer"
                  aria-label="Previous image"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
              )}

              <motion.img
                key={selectedItem.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: isZoomed ? 1.55 : 1 }}
                transition={{ duration: 0.28 }}
                src={resolveAssetUrl(selectedItem.image)}
                alt={selectedItem.alt_text || selectedItem.title}
                onClick={() => setIsZoomed((z) => !z)}
                className={`max-h-[72vh] max-w-[90vw] object-contain rounded-2xl shadow-2xl border border-white/10 select-none ${isZoomed ? "cursor-zoom-out" : "cursor-zoom-in"
                  }`}
              />

              {filteredItems.length > 1 && (
                <button
                  type="button"
                  onClick={showNext}
                  className="fixed right-3 sm:right-6 top-1/2 -translate-y-1/2 z-20 p-3 rounded-full bg-black/70 hover:bg-[#8F5AFF] text-white border border-white/20 hover:border-purple-400 transition-all backdrop-blur-md cursor-pointer"
                  aria-label="Next image"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              )}
            </div>

            {/* Bottom Caption */}
            <div
              className="max-w-3xl w-full mx-auto text-center pb-1"
              onClick={(e) => e.stopPropagation()}
            >
              <h2 className="text-lg sm:text-xl font-bold text-white">
                {selectedItem.title}
              </h2>
              {selectedItem.description && (
                <p className="text-xs sm:text-sm text-gray-400 mt-1.5 leading-relaxed">
                  {selectedItem.description}
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
