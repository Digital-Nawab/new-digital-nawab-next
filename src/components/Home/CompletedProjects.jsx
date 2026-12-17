"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import { resolveAssetUrl } from "@/lib/resolveAssetUrl";

const CARD_THEMES = [
  {
    accent: "from-pink-500 to-purple-500",
    badgeCls: "bg-pink-50 text-pink-700 border-pink-200",
  },
  {
    accent: "from-indigo-500 to-blue-500",
    badgeCls: "bg-indigo-50 text-indigo-700 border-indigo-200",
  },
  {
    accent: "from-teal-500 to-emerald-500",
    badgeCls: "bg-teal-50 text-teal-700 border-teal-200",
  },
  {
    accent: "from-amber-500 to-yellow-500",
    badgeCls: "bg-amber-50 text-amber-800 border-amber-200",
  },
  {
    accent: "from-rose-500 to-pink-500",
    badgeCls: "bg-rose-50 text-rose-700 border-rose-200",
  },
  {
    accent: "from-slate-700 to-purple-600",
    badgeCls: "bg-purple-50 text-purple-700 border-purple-200",
  },
];

export default function CompletedProjects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const loadProjects = async () => {
      try {
        const res = await fetch(`/api/gethomeprojects?t=${Date.now()}`, {
          cache: "no-store",
        });
        const json = await res.json();
        if (active && json?.status && Array.isArray(json.data)) {
          setProjects(json.data.slice(0, 6));
        }
      } catch (err) {
        console.error("Failed to fetch completed projects:", err);
      } finally {
        if (active) setLoading(false);
      }
    };
    loadProjects();
    return () => {
      active = false;
    };
  }, []);

  if (!loading && projects.length === 0) {
    return null;
  }

  return (
    <section
      id="completed-projects"
      className="relative w-full bg-[#f8f9fc] text-gray-900 py-20 lg:py-28 px-4 sm:px-6 lg:px-8 overflow-hidden border-y border-gray-200/80"
    >
      {/* Subtle architectural dot backdrop */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:24px_24px] opacity-70" />
      <div className="pointer-events-none absolute top-12 right-1/4 w-[420px] h-[420px] bg-purple-500/10 blur-[140px] rounded-full" />
      <div className="pointer-events-none absolute bottom-12 left-1/4 w-[420px] h-[420px] bg-pink-500/10 blur-[140px] rounded-full" />

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Centered Editorial Header */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5 }}
          className="text-center max-w-3xl mx-auto mb-14 lg:mb-16"
        >
          <div className="inline-flex items-center gap-2 bg-white border border-purple-200/80 px-5 py-2 rounded-full shadow-xs mb-5">
            <span className="w-2.5 h-2.5 rounded-full bg-gradient-to-r from-[#FF1F6D] to-[#C73673] animate-pulse" />
            <span className="text-xs sm:text-sm font-semibold tracking-wider uppercase text-purple-700">
              OUR PORTFOLIO
            </span>
            <Sparkles className="w-3.5 h-3.5 text-[#C73673]" />
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl custom-bold tracking-tight text-gray-950 leading-tight">
            Completed{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#C73673] via-[#8F5AFF] to-[#FF1F6D]">
              Projects
            </span>
          </h2>

          <p className="text-gray-600 text-base sm:text-lg mt-4 leading-relaxed">
            A curated glimpse of websites, e-commerce platforms, and digital
            brand work engineered by Digital Nawab to drive real business
            growth.
          </p>
        </motion.div>

        {/* Dynamic Featured Project Cards */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 lg:gap-8">
            {[0, 1, 2, 3, 4, 5].map((idx) => (
              <div
                key={idx}
                className="rounded-3xl bg-white border border-gray-200/90 shadow-sm overflow-hidden animate-pulse"
              >
                <div className="aspect-video w-full bg-gray-200" />
                <div className="p-6 sm:p-7 space-y-3">
                  <div className="h-5 w-32 rounded-full bg-gray-200" />
                  <div className="h-6 w-3/4 rounded-lg bg-gray-200" />
                  <div className="h-4 w-full rounded bg-gray-100" />
                  <div className="h-4 w-5/6 rounded bg-gray-100" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 lg:gap-8">
            {projects.map((project, idx) => {
              const theme = CARD_THEMES[idx % CARD_THEMES.length];
              return (
                <motion.article
                  key={project.id}
                  initial={{ opacity: 0, y: 22 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.12 }}
                  transition={{ duration: 0.45, delay: Math.min(idx, 5) * 0.06 }}
                  className="group relative rounded-3xl bg-white border border-gray-200/90 shadow-sm hover:shadow-2xl hover:border-purple-300 transition-all duration-300 hover:-translate-y-1.5 flex flex-col overflow-hidden"
                >
                  {/* Top gradient hover bar */}
                  <div
                    className={`absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r ${theme.accent} opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-20`}
                  />

                  {/* Crisp 16:9 Showcase Image */}
                  <div className="relative aspect-video w-full overflow-hidden bg-gray-100 border-b border-gray-100">
                    <img
                      src={resolveAssetUrl(project.image)}
                      alt={project.title}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>

                  {/* Project Info */}
                  <div className="p-6 sm:p-7 space-y-3 flex-1">
                    {project.category && (
                      <span
                        className={`inline-flex items-center px-3 py-1 rounded-full text-[11px] font-semibold border ${theme.badgeCls}`}
                      >
                        {project.category}
                      </span>
                    )}

                    <h3 className="text-xl font-bold text-gray-950 group-hover:text-purple-700 transition-colors leading-snug">
                      {project.title}
                    </h3>

                    <p className="text-sm text-gray-600 leading-relaxed">
                      {project.description}
                    </p>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}

        {/* Bottom Centered View More CTA redirecting to /portfolio */}
        <div className="mt-12 lg:mt-14 text-center">
          <Link
            href="/portfolio"
            style={{ color: "#ffffff" }}
            className="inline-flex items-center justify-center gap-2.5 px-9 py-4 rounded-full bg-gradient-to-r from-[#FF1F6D] via-[#C73673] to-[#8F5AFF] text-white! font-bold text-sm sm:text-base shadow-xl shadow-purple-600/25 hover:shadow-2xl hover:shadow-pink-600/30 hover:-translate-y-0.5 transition-all duration-300"
          >
            <span style={{ color: "#ffffff" }}>View More</span>
            <ArrowRight className="w-4 h-4 text-white" />
          </Link>
        </div>
      </div>
    </section>
  );
}
