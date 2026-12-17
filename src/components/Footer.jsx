"use client";
import Image from 'next/image'

import { Clock, Mail, MapPin, Phone, Smartphone } from "lucide-react";
import React from "react";
import ColourfulText from "@/components/ui/colourful-text";
import Link from "next/link";

const LEGAL_LINKS = [
  { label: "Terms & Conditions", href: "/term-condition" },
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Refund & Cancellation Policy", href: "/refund-cancellation" },
];

const Footer = () => {
  return (
    <footer className="bg-black text-white">
      {/* Top strip */}
      <div className="w-full h-1 bg-[#b7337c]" />
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 lg:grid-cols-[1.15fr_1.2fr_1fr_0.95fr_1.3fr] gap-6 lg:gap-8">
          {/* Column 1: Company Info */}
          <div>
            <div className="flex items-center mb-4">
              <h3 className="text-xl custom-bold">
                <img src="/assets/logo.png" alt="Digital Nawab logo" width={120} height={55} className="h-auto w-auto object-contain" />
              </h3>
            </div>
            <p className="text-gray-300 text-sm leading-relaxed">
              Digital Nawab is a digital marketing company that believes in
              bringing solutions and growth-hacking answers for our end-clients.
            </p>
          </div>

          {/* Column 2: Our Digital Marketing Services */}
          <div>
            <h4 className="text-[#b7337c] custom-bold mb-4">
              <ColourfulText text="Our Digital Marketing Services" />
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link
                  href="/service/seo-company-in-lucknow"
                  className="text-gray-300 hover:text-white transition-colors"
                >
                  SEO Services in Lucknow
                </Link>
              </li>
              <li>
                <Link
                  href="/service/pay-per-click-services"
                  className="text-gray-300 hover:text-white transition-colors"
                >
                  Google Ads & PPC Management
                </Link>
              </li>
              <li>
                <Link
                  href="/service/social-media-marketing"
                  className="text-gray-300 hover:text-white transition-colors"
                >
                  Social Media Marketing
                </Link>
              </li>
              <li>
                <Link
                  href="/service/ecommerce-marketing"
                  className="text-gray-300 hover:text-white transition-colors"
                >
                  Ecommerce Marketing
                </Link>
              </li>
              <li>
                <Link
                  href="/service/graphic-designing-services"
                  className="text-gray-300 hover:text-white transition-colors"
                >
                  Graphic Design & Branding
                </Link>
              </li>
              <li>
                <Link
                  href="/service/website-design-and-development"
                  className="text-gray-300 hover:text-white transition-colors"
                >
                  Website Design & Development

                </Link>
              </li>
              <li>
                <Link
                  href="/service/mobile-application-development"
                  className="text-gray-300 hover:text-white transition-colors"
                >
                  Mobile App Development

                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Explore Digital Nawab */}
          <div>
            <h4 className="text-[#b7337c] custom-bold mb-4">
              <ColourfulText text="Explore Digital Nawab" />
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link
                  href="/about-us"
                  className="text-gray-300 hover:text-white transition-colors"
                >
                  About Us
                </Link>
              </li>
              <li>
                <Link
                  href="/packages"
                  className="text-gray-300 hover:text-white transition-colors flex items-center gap-1.5 font-medium"
                >
                  <span>Our Packages</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">Plans</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/portfolio"
                  className="text-gray-300 hover:text-white transition-colors"
                >
                  Portfolio
                </Link>
              </li>
              <li>
                <Link
                  href="/gallery"
                  className="text-gray-300 hover:text-white transition-colors"
                >
                  Gallery
                </Link>
              </li>
              <li>
                <Link
                  href="/blog"
                  className="text-gray-300 hover:text-white transition-colors"
                >
                  Blogs
                </Link>
              </li>
              <li>
                <Link
                  href="/career"
                  className="text-gray-300 hover:text-white transition-colors"
                >
                  Career
                </Link>
              </li>
              <li>
                <Link
                  href="/contact-us"
                  className="text-gray-300 hover:text-white transition-colors"
                >
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Legal & Policies */}
          <div>
            <h4 className="text-[#b7337c] custom-bold mb-4">
              <ColourfulText text="Legal & Policies" />
            </h4>
            <ul className="space-y-2 text-sm">
              {LEGAL_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-gray-300 hover:text-white transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 5: Contact Digital Nawab */}
          <div>
            <h4 className="text-[#b7337c] custom-bold mb-4">
              <ColourfulText text="Contact Digital Nawab" />
            </h4>
            <div className="space-y-3 text-sm">
              <div className="flex items-start">
                <div className="w-6 h-6 bg-[#b7337c] rounded-full flex items-center justify-center mr-3 mt-0.5 flex-shrink-0">
                  <MapPin className="text-black w-3 h-3" />
                </div>
                <div className="text-gray-300">
                  <p>B12 A, L Road, Mahanagar, Lucknow, Uttar Pradesh 226006, India</p>
                </div>
              </div>

              <div className="flex items-center">
                <div className="w-6 h-6 bg-[#b7337c] rounded-full flex items-center justify-center mr-3 flex-shrink-0">
                  <Phone className="text-black w-3 h-3" />
                </div>
                <a href="tel:+919936663337" className="text-gray-300 hover:text-white">
                  +91 99366 63337
                </a>
              </div>

              <div className="flex items-center">
                <div className="w-6 h-6 bg-[#b7337c] rounded-full flex items-center justify-center mr-3 flex-shrink-0">
                  <Smartphone className="text-black w-3 h-3" />
                </div>
                <a href="tel:+918860757649" className="text-gray-300 hover:text-white">
                  +91 88607 57649
                </a>
              </div>

              <div className="flex items-center">
                <div className="w-6 h-6 bg-[#b7337c] rounded-full flex items-center justify-center mr-3 flex-shrink-0">
                  <Mail className="text-black w-3 h-3" />
                </div>
                <div className="flex flex-col">
                  <a
                    href="mailto:wedigitalnawab@gmail.com"
                    className="text-gray-300 hover:text-white"
                  >
                    wedigitalnawab@gmail.com
                  </a>
                  <a
                    href="mailto:hello@digitalnawab.com"
                    className="text-gray-300 hover:text-white"
                  >
                    hello@digitalnawab.com
                  </a>
                </div>
              </div>

              <div className="flex items-start">
                <div className="w-6 h-6 bg-[#b7337c] rounded-full flex items-center justify-center mr-3 mt-0.5 flex-shrink-0">
                  <Clock className="text-black w-3 h-3" />
                </div>
                <p className="text-gray-300">Monday – Saturday: 10:00 AM – 6:30 PM</p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 pt-8 border-t border-gray-700">
          <div className="flex flex-col md:flex-row justify-between items-center gap-2 text-sm text-gray-400">
            <p>© 2026 Digital Nawab. All Rights Reserved.</p>
            <p>Digital Marketing Agency in Lucknow, India</p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
