"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Scissors,
  Stethoscope,
  GraduationCap,
  Building2,
  ShoppingBag,
  UtensilsCrossed,
  Briefcase,
  Compass,
  ArrowRight,
  Sparkles,
} from "lucide-react";

const INDUSTRIES = [
  {
    id: "salon-beauty",
    title: "Salon & Beauty",
    tag: "Lifestyle & Wellness",
    description:
      "Booking-ready websites, Instagram visual storytelling, and local search visibility to keep appointment calendars full.",
    solutions: ["Booking Sites", "Social Branding", "Local SEO"],
    icon: Scissors,
    gradient: "from-rose-500/20 via-pink-500/10 to-transparent",
    iconBox: "bg-rose-500/15 border-rose-400/30 text-rose-300",
    borderHover: "hover:border-rose-400/50",
    glow: "group-hover:shadow-rose-500/15",
    accentBar: "from-rose-500 to-pink-500",
    tagColor: "text-rose-300",
  },
  {
    id: "healthcare-medical",
    title: "Healthcare & Medical",
    tag: "Clinics & Hospitals",
    description:
      "Trust-first medical portals, doctor profiles, patient appointment flows, and compliant local clinic SEO strategies.",
    solutions: ["Patient Portals", "Clinic SEO", "Google Maps"],
    icon: Stethoscope,
    gradient: "from-emerald-500/20 via-teal-500/10 to-transparent",
    iconBox: "bg-emerald-500/15 border-emerald-400/30 text-emerald-300",
    borderHover: "hover:border-emerald-400/50",
    glow: "group-hover:shadow-emerald-500/15",
    accentBar: "from-emerald-400 to-teal-500",
    tagColor: "text-emerald-300",
  },
  {
    id: "education-institutes",
    title: "Education & Institutes",
    tag: "Schools & EdTech",
    description:
      "Online admission portals, course discovery platforms, and admission-focused performance marketing campaigns.",
    solutions: ["Admission Systems", "Course Portals", "Lead Ads"],
    icon: GraduationCap,
    gradient: "from-blue-500/20 via-indigo-500/10 to-transparent",
    iconBox: "bg-blue-500/15 border-blue-400/30 text-blue-300",
    borderHover: "hover:border-blue-400/50",
    glow: "group-hover:shadow-blue-500/15",
    accentBar: "from-blue-500 to-indigo-500",
    tagColor: "text-blue-300",
  },
  {
    id: "real-estate-construction",
    title: "Real Estate & Construction",
    tag: "Developers & Builders",
    description:
      "High-converting property showcase portals, project microsites, and geo-targeted buyer enquiry generation funnels.",
    solutions: ["Property Showcases", "Meta & Search Ads", "CRM Leads"],
    icon: Building2,
    gradient: "from-amber-500/20 via-orange-500/10 to-transparent",
    iconBox: "bg-amber-500/15 border-amber-400/30 text-amber-300",
    borderHover: "hover:border-amber-400/50",
    glow: "group-hover:shadow-amber-500/15",
    accentBar: "from-amber-400 to-orange-500",
    tagColor: "text-amber-300",
  },
  {
    id: "ecommerce-retail",
    title: "E-commerce & Retail",
    tag: "D2C & Online Stores",
    description:
      "Scalable online storefronts, checkout & payment integration, product SEO, and full-funnel shopping ad campaigns.",
    solutions: ["Custom Stores", "Product SEO", "Shopping Ads"],
    icon: ShoppingBag,
    gradient: "from-purple-500/20 via-fuchsia-500/10 to-transparent",
    iconBox: "bg-purple-500/15 border-purple-400/30 text-purple-300",
    borderHover: "hover:border-purple-400/50",
    glow: "group-hover:shadow-purple-500/15",
    accentBar: "from-purple-500 to-fuchsia-500",
    tagColor: "text-purple-300",
  },
  {
    id: "restaurants-hospitality",
    title: "Restaurants & Hospitality",
    tag: "Dining & Venues",
    description:
      "Interactive digital menus, table reservation flows, visual campaign creatives, and high-visibility local discovery.",
    solutions: ["Menu & Booking", "Reels & Creatives", "Local Reach"],
    icon: UtensilsCrossed,
    gradient: "from-orange-500/20 via-red-500/10 to-transparent",
    iconBox: "bg-orange-500/15 border-orange-400/30 text-orange-300",
    borderHover: "hover:border-orange-400/50",
    glow: "group-hover:shadow-orange-500/15",
    accentBar: "from-orange-500 to-red-500",
    tagColor: "text-orange-300",
  },
  {
    id: "corporate-business",
    title: "Corporate & Business",
    tag: "B2B & Enterprises",
    description:
      "Enterprise-grade web architecture, authoritative brand positioning, and B2B lead pipelines tailored for scale.",
    solutions: ["Web Engineering", "Brand Identity", "B2B Funnels"],
    icon: Briefcase,
    gradient: "from-cyan-500/20 via-sky-500/10 to-transparent",
    iconBox: "bg-cyan-500/15 border-cyan-400/30 text-cyan-300",
    borderHover: "hover:border-cyan-400/50",
    glow: "group-hover:shadow-cyan-500/15",
    accentBar: "from-cyan-400 to-sky-500",
    tagColor: "text-cyan-300",
  },
  {
    id: "travel-tourism",
    title: "Travel & Tourism",
    tag: "Agencies & Stays",
    description:
      "Engaging itinerary portals, direct booking websites, seasonal promotional reels, and targeted destination search ads.",
    solutions: ["Tour Portals", "Direct Bookings", "Promo Campaigns"],
    icon: Compass,
    gradient: "from-violet-500/20 via-pink-500/10 to-transparent",
    iconBox: "bg-violet-500/15 border-violet-400/30 text-violet-300",
    borderHover: "hover:border-violet-400/50",
    glow: "group-hover:shadow-violet-500/15",
    accentBar: "from-violet-500 to-pink-500",
    tagColor: "text-violet-300",
  },
];

export default function IndustriesWeServe() {
  return (
    <section
      id="our-expertise"
      className="relative w-full bg-[#06070c] text-white py-20 lg:py-28 px-4 sm:px-6 lg:px-8 overflow-hidden border-t border-white/5"
    >
      {/* Subtle ambient background glows matching homepage dark aesthetic */}
      <div className="pointer-events-none absolute -top-24 left-1/4 w-[480px] h-[480px] rounded-full bg-purple-600/10 blur-[140px]" />
      <div className="pointer-events-none absolute -bottom-24 right-1/4 w-[480px] h-[480px] rounded-full bg-pink-600/10 blur-[140px]" />

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55 }}
          className="text-center max-w-3xl mx-auto mb-14 lg:mb-16"
        >
          <div className="inline-flex items-center gap-2 bg-white/5 border border-white/10 px-5 py-2 rounded-full mb-6 backdrop-blur-md">
            <span className="w-2.5 h-2.5 rounded-full bg-gradient-to-r from-[#FF1F6D] to-[#8F5AFF] animate-pulse" />
            <span className="text-xs sm:text-sm font-semibold tracking-widest uppercase text-gray-200">
              OUR EXPERTISE
            </span>
            <Sparkles className="w-3.5 h-3.5 text-pink-400" />
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl custom-bold tracking-tight text-white mb-4 leading-tight">
            Industries{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FF1F6D] via-[#C73673] to-[#8F5AFF]">
              We Serve
            </span>
          </h2>

          <p className="text-gray-300 text-base sm:text-lg leading-relaxed max-w-2xl mx-auto">
            Every sector has a distinct customer journey. Digital Nawab crafts
            tailored websites, web platforms, and performance-driven digital
            solutions built around each industry&apos;s commercial goals.
          </p>
        </motion.div>

        {/* Responsive 8-Industry Bento/Card Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6">
          {INDUSTRIES.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.45, delay: idx * 0.05 }}
                className={`group relative rounded-2xl p-6 bg-[#0d101b] border border-white/10 ${item.borderHover} transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl ${item.glow} flex flex-col justify-between overflow-hidden`}
              >
                {/* Hover gradient wash */}
                <div
                  className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${item.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-300`}
                />
                {/* Top accent bar */}
                <div
                  className={`absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r ${item.accentBar} scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-300`}
                />

                <div className="relative z-10 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <div
                      className={`w-12 h-12 rounded-xl border flex items-center justify-center transition-transform duration-300 group-hover:scale-110 ${item.iconBox}`}
                    >
                      <Icon className="w-6 h-6" />
                    </div>
                    <span
                      className={`text-[11px] font-semibold uppercase tracking-wider ${item.tagColor}`}
                    >
                      {item.tag}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-lg font-bold text-white mb-2 group-hover:text-white transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-gray-400 group-hover:text-gray-300 leading-relaxed transition-colors">
                      {item.description}
                    </p>
                  </div>
                </div>

                <div className="relative z-10 pt-5 mt-5 border-t border-white/10 flex flex-wrap gap-1.5">
                  {item.solutions.map((tag) => (
                    <span
                      key={tag}
                      className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-white/[0.04] border border-white/10 text-gray-300"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Clean CTA Strip */}
        <div className="mt-12 lg:mt-14 rounded-2xl p-6 sm:p-8 bg-gradient-to-r from-white/[0.04] via-purple-950/20 to-white/[0.04] border border-white/10 flex flex-col md:flex-row items-center justify-between gap-5">
          <div className="text-center md:text-left">
            <h3 className="text-lg sm:text-xl font-bold text-white">
              Looking for a custom digital roadmap for your industry?
            </h3>
            <p className="text-xs sm:text-sm text-gray-400 mt-1">
              Explore service-specific packages or share your business goals with
              our strategy team.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
            <Link
              href="/packages"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-[#FF1F6D] via-[#C73673] to-[#8F5AFF] text-white text-xs sm:text-sm font-semibold hover:opacity-95 transition-all shadow-lg shadow-pink-600/25"
            >
              <span>Explore Packages</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/contact-us"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white/5 hover:bg-white/10 border border-white/15 text-white text-xs sm:text-sm font-semibold transition-all"
            >
              <span>Talk to Our Team</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
