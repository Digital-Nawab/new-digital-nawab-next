"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Check,
  CheckCircle2,
  X,
  ArrowRight,
  Sparkles,
  TrendingUp,
  Target,
  ShieldCheck,
  Layers,
  Search,
  MousePointerClick,
  Globe,
  Building2,
  ShoppingBag,
  GraduationCap,
  HeartPulse,
  Compass,
  Factory,
  ChevronDown,
  Phone,
  Mail,
  MapPin,
  Briefcase,
  HelpCircle,
  Send,
  FileText,
  BarChart3,
  Clock,
  Star,
  Laptop,
  Palette,
  DollarSign,
  Megaphone,
  UserCheck,
  MessageSquare,
  Award,
  Zap,
  Store,
  SlidersHorizontal,
  Rocket,
  Crown,
  Flame,
} from "lucide-react";
import axios from "axios";
import toast, { Toaster } from "react-hot-toast";
import ContactPopup from "@/components/ContactPopup";

const PACKAGE_SERVICE_OPTIONS = [
  "SEO Services",
  "Local SEO",
  "Google Ads",
  "Meta Ads",
  "Social Media Marketing",
  "Website Development",
  "Ecommerce Marketing",
  "Graphic Design & Video Editing",
  "Mobile App Development",
  "Complete Digital Marketing",
  "Custom Requirements",
];

export default function PackagesPage() {
  // Active Package Category for Section 05 tabs
  const [activeCategory, setActiveCategory] = useState("seo");

  // State for active FAQ accordion (first open by default)
  const [openFaqs, setOpenFaqs] = useState({ 0: true });

  // Form State
  const [formData, setFormData] = useState({
    fullName: "",
    businessName: "",
    email: "",
    countryCode: "+91",
    phone: "",
    websiteUrl: "",
    businessLocation: "",
    budget: "",
    adBudget: "",
    services: [],
    requirements: "",
    privacyConsent: false,
  });

  const [formErrors, setFormErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const normalizeServiceToOption = (packageName, serviceName) => {
    if (packageName?.toLowerCase().includes("local seo")) return "Local SEO";
    switch (serviceName) {
      case "SEO":
      case "SEO Packages":
      case "SEO Services":
        return "SEO Services";
      case "Local SEO":
        return "Local SEO";
      case "Google Ads / PPC":
      case "Google Ads Packages":
      case "Google Ads":
        return "Google Ads";
      case "Meta Ads (Facebook & Instagram)":
      case "Meta Ads Packages":
      case "Meta Ads":
        return "Meta Ads";
      case "Social Media Marketing":
      case "Social Media Packages":
        return "Social Media Marketing";
      case "Website Design and Development":
      case "Website Development Packages":
      case "Website Development":
        return "Website Development";
      case "Ecommerce Marketing":
        return "Ecommerce Marketing";
      case "Graphic Design & Branding":
      case "Graphic Design & Video Editing":
        return "Graphic Design & Video Editing";
      case "Mobile App Development":
        return "Mobile App Development";
      case "Complete Marketing Packages":
      case "Complete Digital Marketing":
        return "Complete Digital Marketing";
      default:
        return "Custom Requirements";
    }
  };

  // Select package and scroll to form
  const selectPackageAndEnquire = (packageName, serviceName) => {
    const mappedOption = normalizeServiceToOption(packageName, serviceName);
    const interestLine = `Interested in: ${packageName}`;

    setFormData((prev) => ({
      ...prev,
      services: prev.services.includes(mappedOption)
        ? prev.services
        : [...prev.services, mappedOption],
      requirements: prev.requirements.includes(interestLine)
        ? prev.requirements
        : prev.requirements
        ? `${prev.requirements}\n${interestLine}`
        : interestLine,
    }));
    if (formErrors.services) {
      setFormErrors((prev) => ({ ...prev, services: "" }));
    }
    scrollTo("packages-contact-form");
  };

  const toggleFaq = (index) => {
    setOpenFaqs((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  };

  // Handle Form Change
  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
    if (formErrors[name]) {
      setFormErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const toggleServiceSelection = (serviceOption) => {
    setFormData((prev) => {
      const exists = prev.services.includes(serviceOption);
      return {
        ...prev,
        services: exists
          ? prev.services.filter((item) => item !== serviceOption)
          : [...prev.services, serviceOption],
      };
    });
    if (formErrors.services) {
      setFormErrors((prev) => ({ ...prev, services: "" }));
    }
  };

  // Map service selection to admin database service_id and subservice_id
  const getServiceMapping = (selectedServices) => {
    const primary = Array.isArray(selectedServices)
      ? selectedServices[0] || ""
      : selectedServices || "";
    switch (primary) {
      case "SEO Services":
      case "Local SEO":
        return { service_id: 4, subservice_id: 12 };
      case "Social Media Marketing":
      case "Complete Digital Marketing":
        return { service_id: 4, subservice_id: 3 };
      case "Meta Ads":
        return { service_id: 4, subservice_id: 11 };
      case "Google Ads":
        return { service_id: 5, subservice_id: 14 };
      case "Website Development":
        return { service_id: 6, subservice_id: 22 };
      case "Ecommerce Marketing":
      case "Mobile App Development":
        return { service_id: 6, subservice_id: 26 };
      case "Graphic Design & Video Editing":
        return { service_id: 7, subservice_id: 31 };
      default:
        return { service_id: 4, subservice_id: 3 };
    }
  };

  // Form Submission directly to /api/post_enquiry
  const handleSubmit = async (e) => {
    e.preventDefault();
    const errors = {};

    if (!formData.fullName.trim()) errors.fullName = "Full name is required";
    if (!formData.businessName.trim()) {
      errors.businessName = "Business name is required";
    }
    if (!formData.email.trim()) {
      errors.email = "Email address is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      errors.email = "Please enter a valid email address";
    }
    const phoneDigits = formData.phone.replace(/\D/g, "");
    if (!formData.phone.trim()) {
      errors.phone = "Phone number is required";
    } else if (phoneDigits.length < 7 || phoneDigits.length > 15) {
      errors.phone = "Please enter a valid phone number (7–15 digits)";
    }
    if (!formData.businessLocation.trim()) {
      errors.businessLocation = "Business location is required";
    }
    if (!formData.services || formData.services.length === 0) {
      errors.services = "Please select at least one service";
    }
    if (!formData.privacyConsent) {
      errors.privacyConsent = "Please agree to the privacy policy";
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      toast.error("Please complete all required fields.");
      return;
    }

    setIsSubmitting(true);
    try {
      const { service_id, subservice_id } = getServiceMapping(formData.services);

      const formattedMessage = [
        `Biz: ${formData.businessName.trim()}`,
        `Services: ${formData.services.join(", ")}`,
        formData.budget ? `Mktg: ${formData.budget}` : null,
        formData.adBudget ? `Ads: ${formData.adBudget}` : null,
        formData.websiteUrl.trim() ? `Web: ${formData.websiteUrl.trim()}` : null,
        formData.requirements.trim()
          ? `Notes: ${formData.requirements.trim()}`
          : null,
      ]
        .filter(Boolean)
        .join(" | ")
        .slice(0, 250);

      const payload = {
        name: formData.fullName.trim(),
        email: formData.email.trim(),
        number: `${formData.countryCode} ${formData.phone.trim()}`.trim(),
        city: formData.businessLocation.trim(),
        service_id,
        subservice_id,
        message: formattedMessage,
        source: "Packages Page",
      };

      const response = await axios.post("/api/post_enquiry", payload, {
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
      });

      if (response.data?.status) {
        setSubmitSuccess(true);
        setFormData({
          fullName: "",
          businessName: "",
          email: "",
          countryCode: "+91",
          phone: "",
          websiteUrl: "",
          businessLocation: "",
          budget: "",
          adBudget: "",
          services: [],
          requirements: "",
          privacyConsent: false,
        });
        setFormErrors({});
        toast.success("Quotation request submitted successfully!");
        if (typeof window !== "undefined") {
          window.location.replace("/thank-you");
        }
      } else {
        toast.error(
          response.data?.message || "Failed to submit enquiry. Please try again."
        );
      }
    } catch (err) {
      console.error("Submission error:", err);
      toast.error(
        err.response?.data?.message ||
          "Unable to submit your enquiry right now. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // Smooth scroll helper
  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  // Comparison Table Data
  const comparisonRows = [
    {
      feature: "SEO",
      starter: "Basic SEO Scope",
      business: "Expanded SEO",
      advanced: "Advanced SEO",
    },
    {
      feature: "Local SEO",
      starter: "Where relevant",
      business: "Included",
      advanced: "Advanced",
    },
    {
      feature: "Social Media",
      starter: "Basic Content Support",
      business: "Regular Management",
      advanced: "Expanded Management",
    },
    {
      feature: "Google Ads",
      starter: "Optional",
      business: "As agreed",
      advanced: "Multi-campaign",
    },
    {
      feature: "Meta Ads",
      starter: "Optional",
      business: "As agreed",
      advanced: "Advanced Campaigns",
    },
    {
      feature: "Content & Creatives",
      starter: "Defined Scope",
      business: "Expanded Scope",
      advanced: "Custom Scope",
    },
    {
      feature: "Reporting",
      starter: "Monthly",
      business: "Monthly",
      advanced: "Agreed Reporting",
    },
    {
      feature: "Strategy Review",
      starter: "Periodic",
      business: "Monthly",
      advanced: "Regular Review",
    },
    {
      feature: "Pricing",
      starter: "Custom Quote",
      business: "Custom Quote",
      advanced: "Custom Quote",
    },
  ];

  // 12 FAQs Data
  const faqs = [
    {
      q: "What are digital marketing packages?",
      a: "Digital marketing packages are structured service bundles combining key digital capabilities—such as SEO, Google Ads (PPC), social media marketing, content planning, and website optimization—into a predictable monthly roadmap. They provide businesses with defined deliverables, specialized multi-channel expertise, and disciplined execution.",
    },
    {
      q: "How much do digital marketing packages cost?",
      a: "Package costs vary based on your business stage, target market, competitive difficulty, and agreed service scope. Digital Nawab provides custom, transparent quotations based on your specific deliverables and objectives rather than rigid one-size-fits-all pricing.",
    },
    {
      q: "Which digital marketing package is suitable for a small business?",
      a: "For startups and small businesses, the Business Starter Plan or service-specific starter packages are typically optimal. They focus on core local SEO, Google Business Profile visibility, baseline social media presence, and website performance to generate immediate local awareness on a comfortable budget.",
    },
    {
      q: "Can I choose only SEO services?",
      a: "Yes, absolutely. We offer dedicated, service-specific SEO packages covering technical audits, on-page optimization, content strategy, and local or ecommerce SEO if organic Google rankings are your primary goal.",
    },
    {
      q: "Do digital marketing packages include Google Ads?",
      a: "Our multi-channel packages (such as Business Growth Plan and Business Performance Plan) include Google Ads management, search campaigns, and conversion tracking. We also provide standalone Google Ads management packages.",
    },
    {
      q: "Can I customise a digital marketing package?",
      a: "Yes. Every business has distinct requirements. We regularly build customized packages combining specific services (for example, Ecommerce SEO + Meta Ads, or Web Development + Google Ads) to suit your unique commercial timeline and budget.",
    },
    {
      q: "How long does SEO take to show results?",
      a: "Organic SEO typically generates measurable ranking and crawl improvements within 60 to 90 days, with significant traffic and lead compounding across 4 to 6 months. Timelines depend on domain age, current technical health, and competitive keyword landscape.",
    },
    {
      q: "Are digital marketing packages available monthly?",
      a: "Yes. Our digital marketing packages operate on flexible monthly retainer cycles. We believe in earning your partnership every month through verifiable results and transparent reporting rather than enforcing restrictive long-term lock-ins.",
    },
    {
      q: "Can I upgrade my package later?",
      a: "Certainly. As your business scales and requires broader geographical reach, higher ad spend management, or multi-channel expansion, you can upgrade your package at the start of any billing month.",
    },
    {
      q: "Do you guarantee Google rankings or leads?",
      a: "No ethical agency can guarantee specific #1 Google rankings or exact lead volumes, as search algorithms and market conditions are governed by hundreds of independent factors. Digital Nawab guarantees disciplined white-hat execution, agreed deliverables, transparent analytics, and continuous optimization to maximize qualified customer enquiries.",
    },
    {
      q: "Is advertising budget included in Google Ads management fees?",
      a: "No. Our package fees cover professional management, campaign strategy, audience testing, ad copy, and daily performance tuning. The media advertising spend is paid directly by you to Google or Meta through your own card, ensuring total financial transparency.",
    },
    {
      q: "How can I get a quotation from Digital Nawab?",
      a: "You can submit the enquiry form below, call our team directly at +91 88607 57649 / +91 99366 63337, email wedigitalnawab@gmail.com, or reach out via WhatsApp. Our team will review your requirements and share a tailored quotation.",
    },
  ];

  return (
    <div className="bg-[#07090e] text-white min-h-screen selection:bg-purple-500/30 selection:text-purple-200">
      {/* =========================================================
          SECTION 02 – HERO SECTION
      ========================================================= */}
      <section className="relative pt-32 pb-20 md:pt-40 md:pb-28 overflow-hidden border-b border-white/5">
        {/* Ambient Lights */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[650px] h-[650px] bg-gradient-to-tr from-purple-600/20 via-pink-600/15 to-blue-600/15 rounded-full blur-[140px] pointer-events-none -z-10" />
        <div className="absolute bottom-10 right-10 w-80 h-80 bg-orange-600/10 rounded-full blur-[120px] pointer-events-none -z-10" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            {/* Left Column */}
            <motion.div
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="lg:col-span-7 space-y-6 text-center lg:text-left"
            >
              {/* Eyebrow Label */}
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 backdrop-blur-md text-xs sm:text-sm font-semibold text-purple-300">
                <span className="w-2 h-2 rounded-full bg-purple-400 animate-pulse" />
                <span>DIGITAL MARKETING SOLUTIONS</span>
                <Sparkles className="w-3.5 h-3.5 text-purple-300" />
              </div>

              {/* Single H1 */}
              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-[56px] font-black tracking-tight text-white leading-[1.14]">
                Digital Marketing Packages for{" "}
                <span className="bg-gradient-to-r from-purple-400 via-pink-400 to-orange-400 bg-clip-text text-transparent">
                  Every Business
                </span>
              </h1>

              {/* Paragraphs */}
              <div className="space-y-3 text-base sm:text-lg text-gray-300 max-w-2xl mx-auto lg:mx-0 leading-relaxed font-normal">
                <p>
                  Choose the right digital marketing package to improve your
                  online visibility, reach potential customers and generate
                  quality business enquiries. Digital Nawab offers flexible
                  marketing solutions for startups, small businesses,
                  established brands and growing companies across India.
                </p>
                <p>
                  From SEO and Google Ads to social media marketing, website
                  development and ecommerce growth, our packages are designed
                  around your business objectives, target audience and marketing
                  requirements.
                </p>
              </div>

              {/* Buttons */}
              <div className="pt-2 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
                <button
                  onClick={() => scrollTo("main-packages")}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full bg-gradient-to-r from-purple-600 via-pink-600 to-orange-500 text-white font-bold text-sm sm:text-base hover:opacity-95 transition-all shadow-xl shadow-purple-600/30 cursor-pointer"
                >
                  <span>Explore Our Packages</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  onClick={() => scrollTo("packages-contact-form")}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full bg-white/5 hover:bg-white/10 border border-white/15 text-white font-semibold text-sm sm:text-base transition-all backdrop-blur-md cursor-pointer"
                >
                  <span>Get a Free Consultation</span>
                </button>
              </div>

              {/* Breadcrumb strip */}
              <div className="pt-4 flex items-center justify-center lg:justify-start gap-2 text-xs text-gray-400">
                <Link href="/" className="hover:text-white transition">Home</Link>
                <span>/</span>
                <span className="text-purple-300 font-medium">Packages</span>
              </div>
            </motion.div>

            {/* Right Column: 3D Marketing Graphic / Analytics Dashboard Mockup */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, delay: 0.15 }}
              className="lg:col-span-5 relative"
            >
              <div className="relative mx-auto max-w-md lg:max-w-none rounded-3xl p-1 bg-gradient-to-b from-purple-500/30 via-orange-500/20 to-blue-500/30 shadow-2xl shadow-purple-500/20">
                <div className="rounded-[22px] bg-[#0c101c] border border-white/10 p-6 sm:p-7 space-y-6">
                  {/* Dashboard Header */}
                  <div className="flex items-center justify-between pb-4 border-b border-white/10">
                    <div className="flex items-center gap-2.5">
                      <div className="w-3 h-3 rounded-full bg-rose-500/90" />
                      <div className="w-3 h-3 rounded-full bg-amber-500/90" />
                      <div className="w-3 h-3 rounded-full bg-emerald-500/90" />
                      <span className="ml-2 text-xs font-mono text-gray-400">digitalnawab-growth-engine</span>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> Multi-Channel Live
                    </span>
                  </div>

                  {/* Top Capability Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div className="rounded-xl bg-white/[0.03] border border-white/5 p-4">
                      <div className="flex items-center justify-between text-xs text-gray-400 mb-1.5">
                        <span>Organic Search</span>
                        <TrendingUp className="w-4 h-4 text-purple-400" />
                      </div>
                      <div className="text-base font-bold text-white">SEO Strategy</div>
                      <div className="text-[11px] text-purple-300 mt-1">
                        Search visibility &amp; keyword planning
                      </div>
                    </div>

                    <div className="rounded-xl bg-white/[0.03] border border-white/5 p-4">
                      <div className="flex items-center justify-between text-xs text-gray-400 mb-1.5">
                        <span>Paid Advertising</span>
                        <Target className="w-4 h-4 text-orange-400" />
                      </div>
                      <div className="text-base font-bold text-white">Campaign Management</div>
                      <div className="text-[11px] text-orange-300 mt-1">
                        Targeted ad campaign execution
                      </div>
                    </div>
                  </div>

                  {/* Performance Tracking Chart Visual */}
                  <div className="rounded-xl bg-gradient-to-br from-purple-950/40 via-blue-950/20 to-transparent border border-white/5 p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-white">Conversion Growth</span>
                      <span className="text-purple-300 font-medium">Performance Tracking</span>
                    </div>
                    <div className="flex items-end gap-2 h-20 pt-2">
                      {[40, 58, 48, 70, 65, 84, 76, 92, 88, 100].map((val, idx) => (
                        <div key={idx} className="flex-1 bg-white/5 rounded-t hover:bg-purple-500/40 transition-colors h-full flex items-end">
                          <div
                            style={{ height: `${val}%` }}
                            className="w-full bg-gradient-to-t from-purple-600 via-pink-500 to-orange-400 rounded-t"
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Social Media Highlight */}
                  <div className="rounded-xl bg-white/[0.03] border border-white/5 p-4 flex items-center justify-between gap-3">
                    <div>
                      <div className="text-xs text-gray-400">Social Media</div>
                      <div className="text-base font-bold text-white mt-0.5">Brand Visibility</div>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-[11px] font-semibold text-blue-300">
                      Multi-Platform Reach
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* =========================================================
          SECTION 02 – WHY CHOOSE OUR PACKAGES
      ========================================================= */}
      <section className="py-16 md:py-20 border-b border-white/5 bg-[#0a0d16]/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-3 mb-12">
            <span className="text-xs font-semibold tracking-widest text-purple-400 uppercase">
              WHY CHOOSE OUR PACKAGES
            </span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white tracking-tight">
              Digital Marketing Packages Based on Your Business Requirements
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: Target,
                color: "text-purple-400 bg-purple-500/10 border-purple-500/20",
                title: "Goal-Based Strategies",
                desc: "Marketing plans aligned with your business objectives.",
              },
              {
                icon: SlidersHorizontal,
                color: "text-pink-400 bg-pink-500/10 border-pink-500/20",
                title: "Flexible Packages",
                desc: "Solutions based on your requirements and budget.",
              },
              {
                icon: ShieldCheck,
                color: "text-blue-400 bg-blue-500/10 border-blue-500/20",
                title: "Clear Deliverables",
                desc: "Defined activities, scope and service expectations.",
              },
              {
                icon: BarChart3,
                color: "text-orange-400 bg-orange-500/10 border-orange-500/20",
                title: "Performance Monitoring",
                desc: "Regular monitoring and reporting of agreed activities.",
              },
            ].map((card, idx) => {
              const Icon = card.icon;
              return (
                <div
                  key={idx}
                  className="rounded-2xl p-6 bg-gradient-to-b from-white/[0.04] to-white/[0.01] border border-white/10 hover:border-purple-500/30 transition-all duration-300 hover:-translate-y-1"
                >
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center border mb-4 ${card.color}`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold text-white mb-2">{card.title}</h3>
                  <p className="text-sm text-gray-400 leading-relaxed">{card.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* =========================================================
          SECTION 03 – EXPLORE OUR PACKAGES
      ========================================================= */}
      <section id="package-categories" className="py-20 md:py-28 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
            <span className="text-xs font-semibold tracking-widest text-purple-400 uppercase">
              EXPLORE OUR PACKAGES
            </span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white tracking-tight">
              Explore Digital Marketing Packages
            </h2>
            <p className="text-gray-300 text-base sm:text-lg leading-relaxed">
              Explore service-specific packages designed to support different
              business requirements, from improving search visibility to building
              a stronger online presence and generating enquiries.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[
              {
                key: "seo",
                targetId: "main-packages",
                icon: Search,
                borderColor: "hover:border-cyan-500/50",
                iconColor: "text-cyan-400",
                title: "SEO Packages",
                desc: "Improve organic search visibility, keyword rankings and relevant website traffic.",
                ctaText: "Explore SEO Packages →",
              },
              {
                key: "social",
                targetId: "main-packages",
                icon: Megaphone,
                borderColor: "hover:border-pink-500/50",
                iconColor: "text-pink-400",
                title: "Social Media Marketing Packages",
                desc: "Build brand awareness through creative content, social media management and audience engagement.",
                ctaText: "Explore Social Media Packages →",
              },
              {
                key: "google-ads",
                targetId: "main-packages",
                icon: MousePointerClick,
                borderColor: "hover:border-orange-500/50",
                iconColor: "text-orange-400",
                title: "Google Ads Packages",
                desc: "Reach potential customers through targeted search, display and shopping campaigns.",
                ctaText: "Explore Google Ads Packages →",
              },
              {
                key: "web-dev",
                targetId: "main-packages",
                icon: Laptop,
                borderColor: "hover:border-teal-500/50",
                iconColor: "text-teal-400",
                title: "Website Development Packages",
                desc: "Build responsive, user-friendly websites designed around your business requirements.",
                ctaText: "Explore Website Packages →",
              },
              {
                key: "meta-ads",
                targetId: "main-packages",
                icon: Target,
                borderColor: "hover:border-cyan-500/50",
                iconColor: "text-cyan-400",
                title: "Meta Ads Packages",
                desc: "Generate relevant enquiries through Facebook and Instagram advertising campaigns.",
                ctaText: "Explore Meta Ads Packages →",
              },
              {
                key: "ecommerce",
                targetId: "main-packages",
                icon: ShoppingBag,
                borderColor: "hover:border-amber-500/50",
                iconColor: "text-amber-400",
                title: "Ecommerce Marketing Packages",
                desc: "Improve online store visibility, product discovery and customer acquisition.",
                ctaText: "Explore Ecommerce Packages →",
              },
              {
                key: "graphic-video",
                targetId: "main-packages",
                icon: Palette,
                borderColor: "hover:border-purple-500/50",
                iconColor: "text-purple-400",
                title: "Graphic Design & Video Editing Packages",
                desc: "Create a strong brand identity with professional graphic designs, engaging social media creatives and promotional videos.",
                ctaText: "Explore Graphic Design & Video Editing Packages →",
              },
            ].map((cat, idx) => {
              const Icon = cat.icon;
              return (
                <a
                  key={idx}
                  href={`#${cat.targetId}`}
                  onClick={(e) => {
                    e.preventDefault();
                    if (cat.key) {
                      setActiveCategory(cat.key);
                    }
                    scrollTo(cat.targetId);
                  }}
                  className={`rounded-2xl p-6 bg-gradient-to-b from-white/[0.04] to-transparent border border-white/10 ${cat.borderColor} flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 group cursor-pointer`}
                >
                  <div className="space-y-4">
                    <div className={`w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center ${cat.iconColor}`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <h3 className="text-lg font-bold text-white group-hover:text-cyan-300 transition-colors">
                      {cat.title}
                    </h3>
                    <p className="text-xs text-gray-300 leading-relaxed font-normal">
                      {cat.desc}
                    </p>
                  </div>

                  <div className="pt-5 mt-5 border-t border-white/5">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-400 hover:text-cyan-300 transition-colors group-hover:translate-x-1 duration-200">
                      <span>{cat.ctaText}</span>
                    </span>
                  </div>
                </a>
              );
            })}
          </div>
        </div>
      </section>

      {/* =========================================================
          SECTIONS 04 TO 11 – PACKAGES DISPLAY (TABBED WITH ALL CATEGORIES)
      ========================================================= */}
      <section id="main-packages" className="py-20 md:py-28 bg-[#07090e] border-y border-white/5 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* Top Bar: All Category Tabs */}
          <div className="flex justify-center max-w-full py-2 mb-6">
            <div className="inline-flex flex-wrap justify-center p-1.5 rounded-2xl bg-white/5 border border-white/10 gap-1.5 sm:gap-2">
              {[
                { key: "seo", title: "SEO Packages", icon: Search },
                { key: "social", title: "Social Media Packages", icon: Megaphone },
                { key: "google-ads", title: "Google Ads Packages", icon: MousePointerClick },
                { key: "web-dev", title: "Website Development Packages", icon: Laptop },
                { key: "meta-ads", title: "Meta Ads Packages", icon: Target },
                { key: "graphic-video", title: "Graphic Design & Video Editing", icon: Palette },
                { key: "ecommerce", title: "Ecommerce Marketing", icon: ShoppingBag },
                { key: "complete", title: "Complete Digital Marketing", icon: Layers },
              ].map((tab) => {
                const TabIcon = tab.icon;
                const isActive = activeCategory === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setActiveCategory(tab.key)}
                    className={`px-3.5 sm:px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap ${isActive
                      ? "bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-md shadow-cyan-500/25"
                      : "text-gray-400 hover:text-white hover:bg-white/5"
                      }`}
                  >
                    <TabIcon className="w-4 h-4" />
                    <span>{tab.title}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* TAB 7: ECOMMERCE MARKETING PACKAGES (No invented deliverables) */}
          {activeCategory === "ecommerce" ? (
            <div id="ecommerce-marketing-packages" className="max-w-4xl mx-auto">
              <div className="rounded-3xl p-8 sm:p-12 bg-gradient-to-br from-cyan-500/10 via-[#0b0f19] to-blue-600/10 border border-cyan-500/30 text-center space-y-6">
                <div className="w-14 h-14 rounded-2xl bg-cyan-500/10 border border-cyan-500/25 text-cyan-400 mx-auto flex items-center justify-center">
                  <ShoppingBag className="w-7 h-7" />
                </div>
                <div className="space-y-3">
                  <span className="text-xs font-semibold tracking-widest text-cyan-400 uppercase block">
                    ECOMMERCE GROWTH SOLUTIONS
                  </span>
                  <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
                    Ecommerce Marketing Packages for Online Stores
                  </h2>
                  <p className="text-sm sm:text-base text-gray-300 max-w-2xl mx-auto leading-relaxed">
                    Improve online store visibility, product discovery and customer acquisition through Ecommerce SEO, product advertising, shopping campaigns and other relevant digital marketing activities.
                  </p>
                </div>
                <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-4">
                  <Link
                    href="/service/ecommerce-marketing"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-gradient-to-r from-cyan-400 to-blue-500 text-black font-bold text-sm hover:opacity-95 transition-all shadow-lg shadow-cyan-500/25"
                  >
                    <span>Explore Ecommerce Marketing</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => selectPackageAndEnquire("Ecommerce Marketing Packages", "Ecommerce Marketing")}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-white/10 hover:bg-white/15 border border-white/15 text-white font-semibold text-sm transition-all cursor-pointer"
                  >
                    <span>Get a Custom Quote</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            (() => {
              const TAB_CONTENT = {
                seo: {
                  sectionId: "seo-packages",
                  label: "SEARCH ENGINE OPTIMIZATION",
                  title: "Search Engine Optimization (SEO) Packages",
                  intro: "Improve your search visibility through structured SEO strategies designed for local businesses, growing companies, ecommerce stores and international brands.",
                  gridCols: "md:grid-cols-2 lg:grid-cols-4",
                  plans: [
                    {
                      id: "local-seo-starter",
                      title: "Local SEO Starter",
                      badge: "Best For: Local Businesses",
                      popular: false,
                      icon: MapPin,
                      price: { INR: "₹10,000", USD: "$120" },
                      period: "/month",
                      retainerNote: "Monthly retainer • No lock-in",
                      serviceName: "SEO",
                      cta: "Get Local SEO Quote",
                      deliverables: [
                        "Target locations: 1–2 cities",
                        "Website optimization: Up to 10 agreed pages",
                        "Local keyword research",
                        "On-page SEO optimization",
                        "Basic technical SEO audit",
                        "Google Business Profile optimization",
                        "Local business citations",
                        "Monthly performance report",
                      ],
                    },
                    {
                      id: "business-seo-growth",
                      title: "Business SEO Growth",
                      badge: "Recommended",
                      popular: true,
                      icon: TrendingUp,
                      price: { INR: "₹20,000", USD: "$240" },
                      period: "/month",
                      retainerNote: "Monthly retainer • No lock-in",
                      serviceName: "SEO",
                      cta: "Get Business SEO Quote",
                      deliverables: [
                        "Target locations: Multiple cities or national",
                        "Website optimization: Up to 20 agreed pages",
                        "Competitor and keyword research",
                        "Advanced on-page SEO",
                        "Technical SEO audit and prioritized fixes",
                        "Internal linking strategy",
                        "Content optimization",
                        "Local SEO and citation management, where relevant",
                        "Monthly performance reporting",
                      ],
                    },
                    {
                      id: "ecommerce-seo-growth",
                      title: "Ecommerce SEO Growth",
                      badge: "Best For: Online Stores",
                      popular: false,
                      icon: Store,
                      price: { INR: "₹35,000", USD: "$420" },
                      period: "/month",
                      retainerNote: "Monthly retainer • No lock-in",
                      serviceName: "SEO",
                      cta: "Get Ecommerce SEO Quote",
                      deliverables: [
                        "Product and category keyword research",
                        "Product page optimization",
                        "Category page optimization",
                        "Ecommerce technical SEO",
                        "Product and relevant structured data",
                        "Internal linking and crawl optimization",
                        "Organic content strategy",
                        "Ecommerce search performance reporting",
                      ],
                    },
                    {
                      id: "enterprise-international-seo",
                      title: "Enterprise & International SEO",
                      badge: "Best For: Large and Global Businesses",
                      popular: false,
                      icon: Globe,
                      price: { INR: "₹50,000", USD: "$600" },
                      period: "+/month",
                      retainerNote: "Monthly retainer • No lock-in",
                      serviceName: "SEO",
                      cta: "Request Enterprise SEO Proposal",
                      deliverables: [
                        "Multi-country keyword research",
                        "International SEO strategy",
                        "Hreflang implementation planning",
                        "Large-scale technical SEO",
                        "Website architecture optimization",
                        "Content and competitor analysis",
                        "Advanced reporting and monitoring",
                        "Strategic SEO consultation",
                      ],
                    },
                  ],
                },
                social: {
                  sectionId: "social-media-packages",
                  label: "SOCIAL MEDIA MANAGEMENT",
                  title: "Social Media Marketing Packages for Business Growth",
                  intro: "Build a consistent and engaging social media presence with creative content, strategic planning, and performance-focused campaigns. Digital Nawab helps businesses connect with their target audience through Instagram, Facebook, LinkedIn, and other relevant social media platforms.",
                  gridCols: "md:grid-cols-3",
                  plans: [
                    {
                      id: "social-media-starter",
                      title: "Social Media Starter",
                      subtitle: "Build Your Brand's Social Media Presence",
                      popular: false,
                      icon: Sparkles,
                      price: { INR: "₹12,000", USD: "$145" },
                      period: "/month",
                      retainerNote: "Monthly retainer • No lock-in",
                      targetAudience: "Startups, local businesses, clinics, consultants, and service providers.",
                      serviceName: "Social Media Marketing",
                      cta: "Get a Custom Quote",
                      deliverables: [
                        "12 Creative Posts / Month",
                        "Platforms: Instagram and Facebook",
                        "Content Writing: Captions, post descriptions and call-to-actions",
                        "Hashtag Research",
                        "Story Content: 4 stories per month",
                        "Monthly Content Calendar",
                        "Monthly Performance Report",
                      ],
                    },
                    {
                      id: "social-media-growth",
                      title: "Social Media Growth",
                      subtitle: "Increase Engagement and Strengthen Your Brand",
                      badge: "MOST POPULAR",
                      popular: true,
                      icon: TrendingUp,
                      price: { INR: "₹22,000", USD: "$265" },
                      period: "/month",
                      retainerNote: "Monthly retainer • No lock-in",
                      targetAudience: "Growing businesses, D2C brands, retailers, educational institutes, and B2B companies.",
                      serviceName: "Social Media Marketing",
                      cta: "Get a Custom Quote",
                      deliverables: [
                        "20 Creative Posts / Month",
                        "4 Reels / Month",
                        "Platforms: Instagram, Facebook and LinkedIn",
                        "Platform-specific captions and call-to-actions",
                        "Story Content: 8 stories per month",
                        "Basic Community Management",
                        "Monthly Content Calendar",
                        "Monthly Performance Review",
                      ],
                    },
                    {
                      id: "social-media-brand-authority",
                      title: "Social Media Brand Authority",
                      subtitle: "Strengthen Brand Recognition Across Multiple Platforms",
                      popular: false,
                      icon: Crown,
                      price: { INR: "₹38,000", USD: "$455" },
                      period: "/month",
                      retainerNote: "Monthly retainer • No lock-in",
                      targetAudience: "Established businesses, growing enterprises, personal brands, and founders.",
                      serviceName: "Social Media Marketing",
                      cta: "Get a Custom Quote",
                      deliverables: [
                        "30 Content Pieces / Month",
                        "8 Reels / Month",
                        "Instagram, Facebook, LinkedIn and other suitable platforms",
                        "Founder Branding",
                        "Monthly Content Strategy",
                        "Community Management",
                        "Campaign Planning",
                        "Monthly Performance Reporting",
                      ],
                    },
                  ],
                },
                "google-ads": {
                  sectionId: "google-ads-packages",
                  label: "PAID SEARCH ADVERTISING",
                  title: "Google Ads Management Packages for Business Growth",
                  intro: "Reach potential customers when they are actively searching for your products or services. Digital Nawab provides Google Ads management focused on relevant traffic, qualified enquiries, and measurable campaign performance.",
                  note: "Note: Google advertising spend is separate from the agency management fee.",
                  gridCols: "md:grid-cols-3",
                  plans: [
                    {
                      id: "google-ads-search-starter",
                      title: "Google Ads Search Starter",
                      subtitle: "Reach Customers Actively Searching for Your Services",
                      popular: false,
                      icon: MousePointerClick,
                      price: { INR: "₹12,000", USD: "$145" },
                      period: "/month",
                      retainerNote: "Management Fee + Ad Spend",
                      targetAudience: "Local service businesses, clinics, consultants, professional services, and small businesses.",
                      serviceName: "Google Ads / PPC",
                      cta: "Get a Custom Quote",
                      deliverables: [
                        "Google Search campaign setup",
                        "Keyword research and match type planning",
                        "Negative keyword planning",
                        "Responsive Search Ads copywriting",
                        "Relevant ad assets",
                        "Conversion tracking setup or review",
                        "City-level and location targeting",
                        "Regular campaign optimization",
                        "Monthly performance reporting",
                      ],
                    },
                    {
                      id: "google-ads-growth",
                      title: "Google Ads Growth",
                      subtitle: "Improve Lead Quality and Scale Campaign Performance",
                      badge: "MOST POPULAR",
                      popular: true,
                      icon: Zap,
                      price: { INR: "₹22,000", USD: "$265" },
                      period: "/month",
                      retainerNote: "Management Fee + Ad Spend",
                      targetAudience: "Growing businesses, real estate companies, B2B businesses, education providers, and established service brands.",
                      serviceName: "Google Ads / PPC",
                      cta: "Get a Custom Quote",
                      deliverables: [
                        "Google Search and Display Remarketing campaigns, based on requirements",
                        "Advanced keyword research",
                        "Ad copy optimization",
                        "Suitable automated bidding strategies",
                        "Audience and remarketing planning",
                        "Relevant Google ad assets",
                        "Landing page review",
                        "Conversion tracking review",
                        "Regular campaign optimization",
                        "Monthly performance reporting",
                      ],
                    },
                    {
                      id: "google-ads-advanced",
                      title: "Google Ads Advanced",
                      subtitle: "Scale Advertising Across Google's Relevant Channels",
                      popular: false,
                      icon: Flame,
                      price: { INR: "₹38,000", USD: "$455" },
                      period: "/month",
                      retainerNote: "Management Fee + Ad Spend",
                      targetAudience: "Ecommerce businesses, multi-location companies, established brands, and businesses looking to scale paid advertising.",
                      serviceName: "Google Ads / PPC",
                      cta: "Get a Custom Quote",
                      deliverables: [
                        "Performance Max, Search, Shopping and YouTube campaigns, where suitable",
                        "Google Merchant Center setup or review",
                        "Product feed optimization",
                        "Shopping campaign optimization",
                        "Creative asset planning",
                        "Audience signals, where applicable",
                        "Remarketing strategy",
                        "Enhanced and offline conversion tracking, where supported",
                        "Budget and bidding optimization",
                        "Dedicated campaign management",
                        "Advanced monthly reporting",
                      ],
                    },
                  ],
                },
                "web-dev": {
                  sectionId: "website-development-packages",
                  label: "WEBSITE DESIGN & DEVELOPMENT",
                  title: "Website Development Packages for Business Growth",
                  intro: "Get a professional website designed around your business goals, customer experience, and online growth. Digital Nawab develops responsive, user-friendly, and search-engine-friendly websites based on your requirements and future growth plans.",
                  gridCols: "md:grid-cols-3",
                  plans: [
                    {
                      id: "business-starter-website",
                      title: "Business Starter Website",
                      subtitle: "Build a Professional Online Presence",
                      popular: false,
                      icon: Laptop,
                      price: { INR: "₹25,000", USD: "$300" },
                      period: "One-Time",
                      retainerNote: "Fixed Project Scope • No Recurring Dev Fee",
                      targetAudience: "Startups, local businesses, consultants, clinics, and independent professionals.",
                      serviceName: "Website Design and Development",
                      cta: "Get a Custom Quote",
                      deliverables: [
                        "5–8 standard website pages",
                        "Responsive design",
                        "Custom UI design",
                        "WordPress or custom development",
                        "Contact forms",
                        "WhatsApp integration",
                        "Technical SEO foundation",
                        "SSL and essential security setup",
                        "Google Analytics 4 and Google Search Console, where access is provided",
                        "Website testing and deployment",
                        "1 month post-launch support",
                      ],
                    },
                    {
                      id: "business-growth-website",
                      title: "Business Growth Website",
                      subtitle: "Create a Scalable Website with Dynamic Content Management",
                      badge: "MOST POPULAR",
                      popular: true,
                      icon: Building2,
                      price: { INR: "₹45,000", USD: "$550" },
                      period: "One-Time",
                      retainerNote: "Milestone-Based Delivery • Fully Custom",
                      targetAudience: "Growing SMEs, B2B companies, healthcare providers, educational institutes, and established service businesses.",
                      serviceName: "Website Design and Development",
                      cta: "Get a Custom Quote",
                      deliverables: [
                        "10–18 pages based on approved scope",
                        "Custom UI/UX design",
                        "Content Management System",
                        "Dynamic blog functionality",
                        "Responsive development",
                        "Custom functionality",
                        "Contact forms and WhatsApp integration",
                        "Suitable CRM integrations",
                        "Technical SEO foundation",
                        "Performance optimization",
                        "Analytics integration",
                        "Testing and deployment",
                        "3 months of agreed maintenance and technical support",
                      ],
                    },
                    {
                      id: "ecommerce-website-development",
                      title: "Ecommerce Website Development",
                      subtitle: "Launch an Online Store Built for Sales and Growth",
                      popular: false,
                      icon: ShoppingBag,
                      price: { INR: "₹75,000", USD: "$900" },
                      period: "One-Time",
                      retainerNote: "Turnkey Ecom Delivery • Scalable Store",
                      targetAudience: "D2C brands, retailers, manufacturers, wholesalers, and businesses selling products online.",
                      serviceName: "Website Design and Development",
                      cta: "Get a Custom Quote",
                      deliverables: [
                        "Shopify, WooCommerce or custom Ecommerce development",
                        "Responsive store design",
                        "Product and category management according to agreed scope",
                        "Shopping cart and checkout",
                        "Supported payment gateway integration",
                        "Shipping integration",
                        "Order management",
                        "Ecommerce SEO foundation",
                        "Analytics and Ecommerce event tracking",
                        "Store testing",
                        "Admin training",
                        "3 months of agreed technical support and maintenance",
                      ],
                    },
                  ],
                },
                "meta-ads": {
                  sectionId: "meta-ads-packages",
                  label: "META PERFORMANCE ADVERTISING",
                  title: "Meta Ads Management Packages for Business Growth",
                  intro: "Reach your target audience and promote your products or services through Facebook and Instagram advertising. Digital Nawab plans and manages Meta Ads campaigns focused on brand awareness, lead generation, website traffic, and online sales.",
                  note: "Note: Meta advertising spend is separate from the agency management fee.",
                  gridCols: "md:grid-cols-3",
                  plans: [
                    {
                      id: "meta-ads-starter",
                      title: "Meta Ads Starter",
                      subtitle: "Build Your Brand Presence and Generate Relevant Enquiries",
                      popular: false,
                      icon: Target,
                      price: { INR: "₹10,000", USD: "$120" },
                      period: "/month",
                      retainerNote: "Management Fee + Ad Spend",
                      targetAudience: "Startups, local businesses, clinics, consultants, and emerging brands.",
                      serviceName: "Meta Ads (Facebook & Instagram)",
                      cta: "Get a Custom Quote",
                      deliverables: [
                        "Facebook and Instagram campaign setup",
                        "Up to 6 static ad creatives per month",
                        "Facebook and Instagram placements",
                        "Location, demographic and interest targeting",
                        "Ad copywriting",
                        "Meta Pixel setup and basic event tracking, where applicable",
                        "Campaign optimization",
                        "Monthly performance reporting",
                      ],
                    },
                    {
                      id: "meta-ads-growth",
                      title: "Meta Ads Growth",
                      subtitle: "Improve Lead Generation and Increase Online Sales Opportunities",
                      badge: "MOST POPULAR",
                      popular: true,
                      icon: Zap,
                      price: { INR: "₹20,000", USD: "$240" },
                      period: "/month",
                      retainerNote: "Management Fee + Ad Spend",
                      targetAudience: "Growing businesses, D2C brands, Ecommerce stores, real estate companies, and lead generation businesses.",
                      serviceName: "Meta Ads (Facebook & Instagram)",
                      cta: "Get a Custom Quote",
                      deliverables: [
                        "Lead generation, traffic and sales campaigns",
                        "Up to 12 creative assets per month",
                        "Custom audience planning",
                        "Retargeting campaigns",
                        "Lookalike audiences, where suitable",
                        "Meta Pixel and event tracking",
                        "Conversions API, where applicable",
                        "Ad copy testing",
                        "Campaign optimization",
                        "Monthly performance reporting",
                      ],
                    },
                    {
                      id: "meta-ads-advanced",
                      title: "Meta Ads Advanced",
                      subtitle: "Scale Customer Acquisition and Ecommerce Advertising",
                      popular: false,
                      icon: Flame,
                      price: { INR: "₹35,000", USD: "$420" },
                      period: "/month",
                      retainerNote: "Management Fee + Ad Spend",
                      targetAudience: "Established Ecommerce brands, scaling D2C businesses, multi-location companies, and high-growth brands.",
                      serviceName: "Meta Ads (Facebook & Instagram)",
                      cta: "Get a Custom Quote",
                      deliverables: [
                        "Advanced campaign strategy",
                        "Up to 20 creative assets per month",
                        "Suitable Advantage+ campaign formats",
                        "Product catalog ads, where applicable",
                        "Advanced retargeting",
                        "Customer retention campaign planning",
                        "Meta Pixel and Conversions API, where applicable",
                        "Creative testing",
                        "Campaign optimization",
                        "Dedicated campaign management",
                        "Advanced monthly reporting",
                      ],
                    },
                  ],
                },
                "graphic-video": {
                  sectionId: "graphic-design-video-packages",
                  label: "CREATIVE DESIGN & VIDEO PRODUCTION",
                  title: "Graphic Design & Video Editing Packages for Businesses",
                  intro: "Create a strong visual identity and engaging digital content with professional graphic design and video editing solutions. Digital Nawab helps businesses communicate their brand message through creative graphics, promotional videos, social media content, and motion graphics.",
                  gridCols: "md:grid-cols-3",
                  plans: [
                    {
                      id: "creative-starter",
                      title: "Creative Starter",
                      subtitle: "Build a Consistent Visual Presence",
                      popular: false,
                      icon: Palette,
                      targetAudience: "Startups, local businesses, consultants, and small brands.",
                      serviceName: "Graphic Design & Branding",
                      cta: "Get a Custom Quote",
                      deliverables: [
                        "Up to 12 custom graphic designs per month",
                        "Up to 2 short-form videos per month",
                        "Instagram and Facebook design formats",
                        "Reels and short promotional video formats",
                        "Basic image editing",
                        "Basic video editing",
                        "Brand colour and font consistency",
                      ],
                    },
                    {
                      id: "creative-growth",
                      title: "Creative Growth",
                      subtitle: "Create More Engaging Social Media Content",
                      badge: "MOST POPULAR",
                      popular: true,
                      icon: Sparkles,
                      targetAudience: "Growing businesses, Ecommerce brands, retailers, educational institutes, and service companies.",
                      serviceName: "Graphic Design & Branding",
                      cta: "Get a Custom Quote",
                      deliverables: [
                        "Up to 20 custom graphic designs per month",
                        "Up to 4 short-form videos per month",
                        "Carousel designs",
                        "Festival and seasonal creatives",
                        "Video transitions, subtitles and text animations",
                        "Basic motion graphics",
                        "Facebook and Instagram advertising creatives",
                        "Brand consistency",
                      ],
                    },
                    {
                      id: "creative-pro-branding",
                      title: "Creative Pro & Branding",
                      subtitle: "Develop a Strong Brand Identity with Advanced Visual Content",
                      popular: false,
                      icon: Crown,
                      targetAudience: "Established businesses, growing brands, D2C companies, and organizations with regular creative requirements.",
                      serviceName: "Graphic Design & Branding",
                      cta: "Get a Custom Quote",
                      deliverables: [
                        "Up to 30 custom graphic designs per month",
                        "Up to 8 short-form videos per month",
                        "Advanced video editing",
                        "Motion graphics",
                        "Logo design and visual identity elements, based on agreed scope",
                        "Brand guidelines",
                        "Campaign creatives",
                        "Advertising videos",
                        "Monthly creative coordination",
                        "Revisions according to agreed scope",
                      ],
                    },
                  ],
                },
                complete: {
                  sectionId: "complete-digital-marketing-packages",
                  label: "INTEGRATED DIGITAL GROWTH SOLUTIONS",
                  title: "Complete Digital Marketing Packages for Business Growth",
                  intro: "Grow your business with an integrated digital marketing strategy that brings together search engine optimization, social media marketing, paid advertising, and lead generation. Digital Nawab creates customized marketing plans to help businesses improve online visibility, reach relevant audiences, and generate more opportunities.",
                  gridCols: "md:grid-cols-3",
                  plans: [
                    {
                      id: "business-starter-plan",
                      title: "Business Starter Plan",
                      subtitle: "Build Your Online Presence",
                      popular: false,
                      icon: Rocket,
                      targetAudience: "Startups, local businesses, consultants, and small service providers.",
                      serviceName: "Complete Marketing Packages",
                      cta: "Get a Custom Quote",
                      deliverables: [
                        "SEO review, keyword research and on-page optimization for agreed pages",
                        "Local SEO and Google Business Profile optimization, where applicable",
                        "Monthly social media content planning and management",
                        "Agreed social media graphics and captions",
                        "Basic website technical and user experience review",
                        "Monthly performance reporting",
                      ],
                    },
                    {
                      id: "business-growth-plan",
                      title: "Business Growth Plan",
                      subtitle: "Increase Visibility and Generate More Enquiries",
                      badge: "Recommended",
                      popular: true,
                      icon: TrendingUp,
                      targetAudience: "Growing SMEs, Ecommerce businesses, educational institutes, healthcare providers, and established service brands.",
                      serviceName: "Complete Marketing Packages",
                      cta: "Get a Custom Quote",
                      deliverables: [
                        "SEO keyword research and on-page optimization",
                        "Technical SEO recommendations",
                        "Content optimization",
                        "Local SEO, where applicable",
                        "Social media management and content planning",
                        "Google Search campaign management",
                        "Meta Ads campaign management",
                        "Agreed static and video ad creatives",
                        "Conversion tracking",
                        "Monthly performance reporting",
                      ],
                    },
                    {
                      id: "business-performance-plan",
                      title: "Business Performance Plan",
                      subtitle: "Manage Multiple Digital Channels with an Integrated Strategy",
                      popular: false,
                      icon: Layers,
                      targetAudience: "Established companies, multi-location businesses, scaling brands, and Ecommerce businesses.",
                      serviceName: "Complete Marketing Packages",
                      cta: "Get a Custom Quote",
                      deliverables: [
                        "Advanced SEO strategy and execution",
                        "Local SEO and Google Business Profile management, where relevant",
                        "Multi-platform social media management",
                        "Google Ads campaign management",
                        "Meta Ads management",
                        "Agreed graphic designs and short-form video editing",
                        "Landing page and conversion optimization recommendations",
                        "Analytics and conversion measurement",
                        "Monthly strategic performance reporting",
                      ],
                    },
                  ],
                },
              };

              const activeSection = TAB_CONTENT[activeCategory] || TAB_CONTENT.seo;

              return (
                <div id={activeSection.sectionId} className="space-y-12">
                  <div className="text-center max-w-3xl mx-auto space-y-3 mb-14">
                    <span className="text-xs font-semibold tracking-widest text-cyan-400 uppercase">
                      {activeSection.label}
                    </span>
                    <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white tracking-tight">
                      {activeSection.title}
                    </h2>
                    <p className="text-sm sm:text-base text-gray-400 max-w-2xl mx-auto leading-relaxed">
                      {activeSection.intro}
                    </p>
                  </div>

                  <div className={`grid ${activeSection.gridCols} gap-6 items-stretch`}>
                    {activeSection.plans.map((plan) => {
                      const Icon = plan.icon;
                      return (
                        <div
                          key={plan.id}
                          className={`rounded-3xl p-6 sm:p-7 bg-[#0b0f19] border flex flex-col justify-between transition-all duration-300 relative ${plan.popular
                            ? "border-cyan-400 shadow-xl shadow-cyan-500/15 ring-1 ring-cyan-400/50"
                            : "border-white/10 hover:border-white/20"
                            }`}
                        >
                          {plan.popular && plan.badge && (
                            <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-cyan-400 text-black font-bold text-[11px] shadow-md tracking-wider uppercase whitespace-nowrap">
                              {plan.badge}
                            </div>
                          )}

                          <div className="space-y-5">
                            <div className="flex items-center justify-between gap-2 pt-1">
                              <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-cyan-400 shrink-0">
                                <Icon className="w-6 h-6" />
                              </div>
                              {!plan.popular && plan.badge && (
                                <span className="text-[11px] font-semibold px-3 py-1 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/20 text-right">
                                  {plan.badge}
                                </span>
                              )}
                            </div>

                            <div>
                              <h3 className="text-xl font-bold text-white tracking-tight">{plan.title}</h3>
                              {plan.subtitle && (
                                <p className="text-xs text-cyan-300 font-medium mt-1 leading-relaxed">
                                  {plan.subtitle}
                                </p>
                              )}
                            </div>

                            {/* Target Audience Box */}
                            {plan.targetAudience && (
                              <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/5 space-y-1">
                                <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">
                                  TARGET AUDIENCE:
                                </span>
                                <p className="text-xs text-cyan-200 font-medium leading-snug">
                                  {plan.targetAudience}
                                </p>
                              </div>
                            )}

                            {/* Package Deliverables */}
                            <div className="space-y-2.5 pt-3 border-t border-white/10 text-xs">
                              {plan.deliverables.map((item, fidx) => (
                                <div key={fidx} className="flex items-start gap-2 text-gray-300">
                                  <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                                  <span className="leading-relaxed">{item}</span>
                                </div>
                              ))}
                            </div>
                          </div>

                          <div className="pt-6 mt-6 border-t border-white/5">
                            <button
                              type="button"
                              onClick={() => selectPackageAndEnquire(plan.title, plan.serviceName)}
                              className={`w-full py-3 px-4 rounded-xl font-semibold text-xs sm:text-sm text-center transition-all cursor-pointer ${plan.popular
                                ? "bg-gradient-to-r from-cyan-400 to-blue-500 text-black hover:opacity-95 shadow-lg shadow-cyan-500/25"
                                : "bg-white/10 hover:bg-white/15 text-white border border-white/10"
                                }`}
                            >
                              {plan.cta}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {activeSection.note && (
                    <div className="text-center pt-2">
                      <p className="inline-block text-xs text-cyan-200/90 bg-cyan-500/10 border border-cyan-500/20 px-4 py-2 rounded-full">
                        {activeSection.note}
                      </p>
                    </div>
                  )}
                </div>
              );
            })()
          )}

          {/* Footnote note */}
          <div className="mt-12 text-center text-xs text-gray-400 max-w-2xl mx-auto leading-relaxed border-t border-white/5 pt-8">
            * Note: Inclusions and scope listed above represent proposed frameworks. Final activities, quantities, schedules, and deliverables are confirmed directly with you in a clear proposal before project commencement.
          </div>
        </div>
      </section>

      {/* =========================================================
          SECTION 12 – PACKAGE COMPARISON TABLE
      ========================================================= */}
      <section id="package-comparison" className="py-20 md:py-28 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
            <span className="text-xs font-semibold tracking-widest text-purple-400 uppercase">
              FEATURE-BY-FEATURE BREAKDOWN
            </span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white tracking-tight">
              Compare Digital Marketing Packages
            </h2>
            <p className="text-gray-300 text-base sm:text-lg">
              Review the services included in our combined digital marketing plans
              to understand which level of support matches your business
              requirements.
            </p>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-white/10 bg-white/[0.02]">
            <table className="w-full min-w-[700px] text-left border-collapse">
              <thead>
                <tr className="border-b border-white/10 bg-white/[0.04]">
                  <th className="py-5 px-6 text-sm font-bold text-gray-300 uppercase tracking-wider w-1/4">
                    Feature
                  </th>
                  <th className="py-5 px-6 text-sm font-bold text-gray-300 text-center w-1/4">
                    Business Starter
                  </th>
                  <th className="py-5 px-6 text-sm font-bold text-purple-300 bg-purple-500/10 text-center w-1/4 border-x border-purple-500/30">
                    Business Growth
                    <span className="block text-[11px] text-pink-400 font-normal uppercase mt-0.5">Recommended</span>
                  </th>
                  <th className="py-5 px-6 text-sm font-bold text-gray-300 text-center w-1/4">
                    Business Performance
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-sm">
                {comparisonRows.map((row, idx) => (
                  <tr key={idx} className="hover:bg-white/[0.02] transition-colors">
                    <td className="py-4 px-6 font-semibold text-white">
                      {row.feature}
                    </td>
                    <td className="py-4 px-6 text-center text-gray-300">
                      {row.starter}
                    </td>
                    <td className="py-4 px-6 text-center text-white font-medium bg-purple-500/[0.05] border-x border-purple-500/20">
                      {row.business}
                    </td>
                    <td className="py-4 px-6 text-center text-gray-300">
                      {row.advanced}
                    </td>
                  </tr>
                ))}
                {/* Actions Row */}
                <tr className="bg-white/[0.02]">
                  <td className="py-6 px-6 font-bold text-gray-400">
                    Select Your Plan
                  </td>
                  <td className="py-6 px-6 text-center">
                    <button
                      type="button"
                      onClick={() => selectPackageAndEnquire("Business Starter Plan", "Complete Marketing Packages")}
                      className="px-5 py-2.5 rounded-lg bg-white/10 hover:bg-white/15 text-white text-xs font-semibold transition cursor-pointer"
                    >
                      Enquire
                    </button>
                  </td>
                  <td className="py-6 px-6 text-center bg-purple-500/[0.08] border-x border-purple-500/30">
                    <button
                      type="button"
                      onClick={() => selectPackageAndEnquire("Business Growth Plan", "Complete Marketing Packages")}
                      className="px-6 py-2.5 rounded-lg bg-gradient-to-r from-purple-600 to-pink-600 text-white text-xs font-bold shadow-md shadow-purple-600/30 transition cursor-pointer"
                    >
                      Choose Recommended
                    </button>
                  </td>
                  <td className="py-6 px-6 text-center">
                    <button
                      type="button"
                      onClick={() => selectPackageAndEnquire("Business Performance Plan", "Complete Marketing Packages")}
                      className="px-5 py-2.5 rounded-lg bg-white/10 hover:bg-white/15 text-white text-xs font-semibold transition cursor-pointer"
                    >
                      Enquire
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <p className="mt-8 text-center text-xs text-gray-400 max-w-3xl mx-auto leading-relaxed">
            Note: Final service inclusions, monthly quantities, advertising management scope and deliverables will be confirmed in the proposal based on your business requirements.
          </p>
        </div>
      </section>

      {/* =========================================================
          SECTION 13 – CUSTOM DIGITAL MARKETING PACKAGE
      ========================================================= */}
      <section id="custom-marketing-package" className="py-20 md:py-28 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl p-8 sm:p-12 md:p-16 bg-gradient-to-br from-purple-950/40 via-[#101328] to-indigo-950/40 border border-purple-500/30 relative overflow-hidden">
            <div className="grid lg:grid-cols-12 gap-10 items-center">
              {/* Left Column */}
              <div className="lg:col-span-7 space-y-6">
                <span className="text-xs font-semibold tracking-widest text-purple-300 uppercase">
                  TAILORED STRATEGY
                </span>
                <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white tracking-tight">
                  Need a Custom Digital Marketing Package?
                </h2>
                <div className="space-y-3 text-gray-300 text-base sm:text-lg leading-relaxed">
                  <p>
                    Every business has different marketing priorities. You may
                    need SEO to improve organic visibility, paid advertising to
                    generate enquiries, social media management to build your
                    brand, or a combination of multiple services.
                  </p>
                  <p>
                    Digital Nawab helps you create a customized digital marketing
                    plan based on your business goals, industry, target
                    audience, service requirements and available budget.
                  </p>
                </div>

                <div className="grid sm:grid-cols-2 gap-4 pt-2">
                  {[
                    "Choose individual services or combine multiple marketing channels.",
                    "Get a clearly defined scope of work and deliverables.",
                    "Plan activities according to your business priorities.",
                    "Receive a customized proposal before work begins.",
                  ].map((pt, i) => (
                    <div key={i} className="flex items-start gap-2.5 text-sm text-gray-200">
                      <CheckCircle2 className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
                      <span>{pt}</span>
                    </div>
                  ))}
                </div>

                <div className="pt-4">
                  <button
                    type="button"
                    onClick={() => selectPackageAndEnquire("Custom Digital Marketing Package", "Other / Custom Requirements")}
                    className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold text-sm sm:text-base hover:opacity-95 transition-all shadow-xl shadow-purple-600/30 cursor-pointer"
                  >
                    <span>Build My Custom Package</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Right Column: Custom Strategy Visual */}
              <div className="lg:col-span-5 flex justify-center">
                <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-6 sm:p-8 space-y-4 w-full max-w-sm backdrop-blur-md">
                  <div className="flex items-center gap-3 pb-3 border-b border-white/10">
                    <SlidersHorizontal className="w-6 h-6 text-purple-400" />
                    <div>
                      <div className="text-sm font-bold text-white">Custom Growth Engine</div>
                      <div className="text-xs text-gray-400">Tailored multi-service retainer</div>
                    </div>
                  </div>
                  <div className="space-y-3 text-xs">
                    <div className="flex justify-between items-center p-2.5 rounded-lg bg-white/[0.02] border border-white/5">
                      <span className="text-gray-300">Strategy Mix</span>
                      <span className="text-purple-300 font-semibold">SEO + PPC + Creative</span>
                    </div>
                    <div className="flex justify-between items-center p-2.5 rounded-lg bg-white/[0.02] border border-white/5">
                      <span className="text-gray-300">Deliverable Cadence</span>
                      <span className="text-purple-300 font-semibold">Custom Sprint Milestones</span>
                    </div>
                    <div className="flex justify-between items-center p-2.5 rounded-lg bg-white/[0.02] border border-white/5">
                      <span className="text-gray-300">Reporting</span>
                      <span className="text-purple-300 font-semibold">Custom Analytics KPI</span>
                    </div>
                  </div>
                  <div className="text-center pt-2">
                    <span className="text-[11px] text-gray-400">100% transparent scope • Zero lock-in</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          SECTION 14 – HOW WE WORK
      ========================================================= */}
      <section id="how-we-work" className="py-20 md:py-28 bg-[#0a0d16] border-y border-white/5 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
            <span className="text-xs font-semibold tracking-widest text-purple-400 uppercase">
              STRUCTURED EXECUTION
            </span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white tracking-tight">
              How We Plan and Deliver Your Marketing Strategy
            </h2>
            <p className="text-gray-300 text-base sm:text-lg">
              A disciplined, transparent 6-step framework from requirement analysis
              to continuous performance refinement.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-6 relative">
            {[
              {
                step: "01",
                title: "Understand Your Business",
                desc: "We study your market, industry positioning, competitors, and target audience.",
              },
              {
                step: "02",
                title: "Analyse Your Requirements",
                desc: "Review your existing website, analytics data, current leads, and commercial goals.",
              },
              {
                step: "03",
                title: "Recommend the Right Package",
                desc: "Suggest the ideal package or plan a custom solution matching your scale.",
              },
              {
                step: "04",
                title: "Plan and Execute",
                desc: "Launch SEO optimizations, ad campaigns, and content schedules with clear deliverables.",
              },
              {
                step: "05",
                title: "Monitor Performance",
                desc: "Track relevant keyword visibility, website traffic, conversion activity, and advertising performance.",
              },
              {
                step: "06",
                title: "Review and Improve",
                desc: "Regular strategy reviews, transparent reporting, and iterative improvements.",
              },
            ].map((p, idx) => (
              <div
                key={idx}
                className="rounded-2xl p-6 bg-white/[0.02] border border-white/10 hover:border-purple-500/30 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="w-10 h-10 rounded-full bg-purple-500/10 border border-purple-500/30 text-purple-300 font-bold text-sm flex items-center justify-center mb-4">
                    {p.step}
                  </div>
                  <h3 className="text-base font-bold text-white mb-2 leading-snug">
                    {p.title}
                  </h3>
                  <p className="text-xs text-gray-400 leading-relaxed">
                    {p.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================
          SECTION 15 – AGENCY CAPABILITIES
      ========================================================= */}
      <section id="agency-capabilities" className="py-20 md:py-28 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
            <span className="text-xs font-semibold tracking-widest text-purple-400 uppercase">
              AGENCY CAPABILITIES
            </span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white tracking-tight">
              Digital Marketing Services to Support Your Growth
            </h2>
            <p className="text-gray-300 text-base sm:text-lg">
              Explore the full range of digital capabilities available from
              Digital Nawab.
            </p>
            <p className="text-xs text-purple-300/90 bg-purple-500/10 inline-block px-4 py-1.5 rounded-full border border-purple-500/20">
              Note: These represent agency capabilities. Actual package inclusions
              depend on the agreed scope of work.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
            {[
              { name: "Search Engine Optimization (SEO)", link: "/service/seo-company-in-lucknow", icon: Search },
              { name: "Local SEO", link: "/service/seo-company-in-lucknow", icon: MapPin },
              { name: "Google Business Profile Optimization", link: "/service/seo-company-in-lucknow", icon: Building2 },
              { name: "Google Ads and PPC Management", link: "/service/pay-per-click-services", icon: MousePointerClick },
              { name: "Social Media Marketing", link: "/service/social-media-marketing", icon: Megaphone },
              { name: "Social Media Advertising", link: "/service/social-media-marketing", icon: Target },
              { name: "Website Design and Development", link: "/service/website-design-and-development", icon: Laptop },
              { name: "Ecommerce Marketing", link: "/service/ecommerce-marketing", icon: Store },
              { name: "Content Marketing", link: "/service/seo-company-in-lucknow", icon: FileText },
              { name: "Graphic Designing", link: "/service/graphic-designing-services", icon: Palette },
              { name: "Lead Generation", link: "/service/direct-marketing", icon: UserCheck },
              { name: "AI Search Optimization", link: "/service/seo-company-in-lucknow", icon: Sparkles },
            ].map((srv, idx) => {
              const Icon = srv.icon;
              return (
                <Link
                  key={idx}
                  href={srv.link}
                  className="rounded-xl p-5 bg-white/[0.02] border border-white/5 hover:border-purple-500/40 hover:bg-white/[0.04] transition-all group flex flex-col justify-between"
                >
                  <Icon className="w-6 h-6 text-purple-400 group-hover:text-pink-400 transition-colors mb-3" />
                  <div className="text-sm font-semibold text-white group-hover:text-purple-200 transition-colors leading-snug">
                    {srv.name}
                  </div>
                  <div className="pt-3 flex items-center gap-1 text-[11px] text-gray-500 group-hover:text-purple-300 transition-colors">
                    <span>Learn more</span>
                    <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* =========================================================
          SECTION 16 – INDUSTRIES WE SERVE
      ========================================================= */}
      <section id="industries-we-serve" className="py-20 md:py-28 bg-[#0a0d16] border-y border-white/5 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
            <span className="text-xs font-semibold tracking-widest text-purple-400 uppercase">
              SECTOR EXPERTISE
            </span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white tracking-tight">
              Digital Marketing Packages for Different Industries
            </h2>
            <p className="text-gray-300 text-base sm:text-lg">
              We understand that buyer journeys differ across markets. Our packages
              adapt to the regulatory, commercial, and customer realities of your sector.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: Rocket,
                title: "Startups",
                desc: "Agile go-to-market strategies, initial customer traction, and scalable CAC optimization.",
              },
              {
                icon: MapPin,
                title: "Local Businesses",
                desc: "Hyper-local SEO, Google Maps visibility, and phone call generation for service providers.",
              },
              {
                icon: HeartPulse,
                title: "Healthcare",
                desc: "Reputable digital presence, patient appointment funnels, and local clinic SEO.",
              },
              {
                icon: GraduationCap,
                title: "Education",
                desc: "Student enrollment campaigns, course visibility, and webinar lead acquisition.",
              },
              {
                icon: Building2,
                title: "Real Estate",
                desc: "High-intent property buyer leads, landing page funnels, and geo-targeted ads.",
              },
              {
                icon: ShoppingBag,
                title: "Ecommerce and Retail",
                desc: "Catalog promotion, Google Shopping, ROAS optimization, and cart recovery.",
              },
              {
                icon: Compass,
                title: "Hospitality and Tourism",
                desc: "Direct booking generation, travel discovery, and seasonal promotional marketing.",
              },
              {
                icon: Factory,
                title: "Manufacturing and B2B",
                desc: "Qualified corporate buyer enquiries, RFQ generation, and LinkedIn professional marketing.",
              },
            ].map((ind, idx) => {
              const Icon = ind.icon;
              return (
                <div
                  key={idx}
                  className="rounded-2xl p-6 bg-white/[0.03] border border-white/10 hover:border-purple-500/30 transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400 flex items-center justify-center mb-4">
                      <Icon className="w-6 h-6" />
                    </div>
                    <h3 className="text-lg font-bold text-white mb-2">{ind.title}</h3>
                    <p className="text-xs sm:text-sm text-gray-400 leading-relaxed font-normal">
                      {ind.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* =========================================================
          SECTION 17 – WHY CHOOSE DIGITAL NAWAB
      ========================================================= */}
      <section id="why-choose-digital-nawab" className="py-20 md:py-28 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
            <span className="text-xs font-semibold tracking-widest text-purple-400 uppercase">
              CREDENTIALS &amp; TRUST
            </span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white tracking-tight">
              Why Choose Digital Nawab for Digital Marketing?
            </h2>
            <p className="text-gray-300 text-base sm:text-lg leading-relaxed">
              Digital Nawab helps businesses plan and manage their online marketing
              activities through service-specific and customised digital solutions.
              Our approach focuses on understanding business requirements, defining
              deliverables and monitoring agreed marketing activities.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                title: "Business-Focused Strategies",
                desc: "We align digital marketing activities directly with your revenue targets, target demographics, and commercial milestones.",
                icon: Target,
              },
              {
                title: "Multiple Digital Services",
                desc: "SEO, PPC, social media, web development, and content creation coordinated seamlessly under one dedicated roof.",
                icon: Layers,
              },
              {
                title: "Flexible Solutions",
                desc: "Whether you need a full turnkey digital retainer or channel-specific execution, our packages scale with your needs.",
                icon: SlidersHorizontal,
              },
              {
                title: "Clear Scope of Work",
                desc: "Transparent proposals outlining exact activities, timelines, inclusions, and exclusions with zero ambiguity.",
                icon: ShieldCheck,
              },
              {
                title: "Performance Monitoring",
                desc: "Disciplined tracking and regular performance reports so you can clearly evaluate progress and return on investment.",
                icon: BarChart3,
              },
              {
                title: "Experienced Agency",
                desc: "A multidisciplinary team based in Lucknow, UP, supporting businesses across India with dedicated account management.",
                icon: Award,
              },
            ].map((tp, idx) => {
              const Icon = tp.icon;
              return (
                <div
                  key={idx}
                  className="rounded-2xl p-7 bg-white/[0.03] border border-white/10 hover:border-purple-500/30 transition-all flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400 flex items-center justify-center">
                      <Icon className="w-6 h-6" />
                    </div>
                    <h3 className="text-xl font-bold text-white">{tp.title}</h3>
                    <p className="text-sm text-gray-300 leading-relaxed font-normal">
                      {tp.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Genuine Business & E-E-A-T Strip */}
          <div className="mt-12 rounded-2xl p-6 sm:p-8 bg-gradient-to-r from-purple-950/30 via-slate-900 to-indigo-950/30 border border-white/10 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-1 text-center md:text-left">
              <div className="text-white font-bold text-base sm:text-lg">
                Digital Nawab Office – Lucknow
              </div>
              <div className="text-sm text-gray-300">
                B12 A, L. Road, Mahanagar, Lucknow, Uttar Pradesh 226006
              </div>
              <div className="text-xs text-purple-300">
                Phone: +91 88607 57649 | +91 99366 63337 • Email: wedigitalnawab@gmail.com
              </div>
            </div>
            <Link
              href="/about-us"
              className="px-6 py-3 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold text-sm transition-all whitespace-nowrap"
            >
              Learn More About Our Team
            </Link>
          </div>
        </div>
      </section>

      {/* =========================================================
          SECTION 18 – FREQUENTLY ASKED QUESTIONS
      ========================================================= */}
      <section id="packages-faq" className="py-20 md:py-28 bg-[#0a0d16] border-y border-white/5 relative">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
            <span className="text-xs font-semibold tracking-widest text-purple-400 uppercase">
              CLEAR ANSWERS
            </span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white tracking-tight">
              Frequently Asked Questions About Digital Marketing Packages
            </h2>
            <p className="text-gray-300 text-base sm:text-lg">
              Get factual, clear information about package scopes, pricing structures,
              timelines, and execution expectations.
            </p>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, idx) => {
              const isOpen = !!openFaqs[idx];
              return (
                <div
                  key={idx}
                  className="rounded-2xl border border-white/10 bg-white/[0.02] overflow-hidden transition-colors"
                >
                  <button
                    onClick={() => toggleFaq(idx)}
                    className="w-full py-5 px-6 sm:px-7 text-left flex items-center justify-between gap-4 cursor-pointer focus:outline-none"
                    aria-expanded={isOpen}
                  >
                    <span className="text-base sm:text-lg font-bold text-white">
                      {idx + 1}. {faq.q}
                    </span>
                    <ChevronDown
                      className={`w-5 h-5 text-purple-400 shrink-0 transition-transform duration-200 ${isOpen ? "rotate-180" : ""
                        }`}
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25 }}
                      >
                        <div className="px-6 sm:px-7 pb-6 pt-1 text-sm sm:text-base text-gray-300 leading-relaxed border-t border-white/5 font-normal">
                          {faq.a}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* =========================================================
          SECTION 19 – FINAL CALL TO ACTION
      ========================================================= */}
      <section id="packages-final-cta" className="py-20 md:py-24 relative bg-gradient-to-r from-purple-900 via-[#1e133d] to-indigo-950 border-b border-purple-500/20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <span className="text-xs font-semibold tracking-widest text-orange-400 uppercase">
            TAKE THE NEXT STEP
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-white tracking-tight">
            Ready to Choose the Right Digital Marketing Package?
          </h2>
          <p className="text-base sm:text-lg text-purple-100 max-w-2xl mx-auto leading-relaxed">
            Let&apos;s discuss your business goals and find a digital marketing solution
            that fits your requirements, audience and budget.
          </p>

          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => scrollTo("packages-contact-form")}
              className="w-full sm:w-auto px-9 py-4 rounded-full bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-400 hover:to-amber-400 text-black font-extrabold text-sm sm:text-base shadow-xl shadow-orange-500/30 transition-all hover:scale-105 cursor-pointer"
            >
              Get a Custom Quote
            </button>

            <a
              href="tel:+918860757649"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold text-sm sm:text-base transition-all backdrop-blur-md cursor-pointer"
            >
              <Phone className="w-4 h-4 text-purple-300" />
              <span>Talk to Our Team</span>
            </a>
          </div>
        </div>
      </section>

      {/* =========================================================
          SECTION 20 – CONTACT & QUOTATION FORM
      ========================================================= */}
      <section id="packages-contact-form" className="py-20 md:py-28 relative">
        <Toaster position="top-right" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-12 items-start">
            {/* Left Side: Information & Verified Contacts */}
            <div className="lg:col-span-5 space-y-6">
              <span className="text-xs font-semibold tracking-widest text-purple-400 uppercase">
                GET IN TOUCH
              </span>
              <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
                Get a Custom Digital Marketing Package
              </h2>
              <p className="text-gray-300 text-base leading-relaxed">
                Tell us about your business and marketing requirements. Our team
                can review your needs and discuss a suitable solution tailored to
                your growth goals.
              </p>

              {/* Verified Contact Details Card */}
              <div className="rounded-2xl p-6 bg-white/[0.03] border border-white/10 space-y-4">
                <div className="flex items-start gap-3.5">
                  <MapPin className="w-5 h-5 text-purple-400 shrink-0 mt-1" />
                  <div>
                    <div className="text-xs text-gray-400 uppercase tracking-wider">Business Address</div>
                    <div className="text-sm font-semibold text-white mt-0.5">
                      B12 A, L. Road, Mahanagar, Lucknow, Uttar Pradesh 226006
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 pt-3 border-t border-white/5">
                  <Phone className="w-5 h-5 text-orange-400 shrink-0 mt-1" />
                  <div>
                    <div className="text-xs text-gray-400 uppercase tracking-wider">Phone Enquiries</div>
                    <div className="text-sm font-semibold text-white mt-0.5 space-x-2">
                      <a href="tel:+918860757649" className="hover:text-purple-300 transition">+91 88607 57649</a>
                      <span>|</span>
                      <a href="tel:+919936663337" className="hover:text-purple-300 transition">+91 99366 63337</a>
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 pt-3 border-t border-white/5">
                  <Mail className="w-5 h-5 text-blue-400 shrink-0 mt-1" />
                  <div>
                    <div className="text-xs text-gray-400 uppercase tracking-wider">Email Address</div>
                    <div className="text-sm font-semibold text-white mt-0.5">
                      <a href="mailto:wedigitalnawab@gmail.com" className="hover:text-purple-300 transition">
                        wedigitalnawab@gmail.com
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              {/* Direct Response Note */}
              <div className="rounded-xl p-4 bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-300 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
                <span>Our team reviews submitted package enquiries during business working hours.</span>
              </div>
            </div>

            {/* Right Side: Clean Interactive Enquiry Form */}
            <div className="lg:col-span-7">
              <div className="rounded-3xl p-6 sm:p-10 bg-white/[0.03] border border-white/10 shadow-2xl">
                {submitSuccess ? (
                  <div className="text-center py-12 space-y-4">
                    <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 mx-auto flex items-center justify-center">
                      <Check className="w-8 h-8" />
                    </div>
                    <h3 className="text-2xl font-bold text-white">Thank You for Reaching Out!</h3>
                    <p className="text-sm text-gray-300 max-w-md mx-auto leading-relaxed">
                      Your package enquiry has been successfully submitted. Our team will review your requirements and get in touch with you shortly.
                    </p>
                    <button
                      type="button"
                      onClick={() => setSubmitSuccess(false)}
                      className="px-6 py-2.5 rounded-full bg-white/10 hover:bg-white/15 text-white text-xs font-semibold transition cursor-pointer"
                    >
                      Submit Another Enquiry
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-6">
                    {/* 1. Full Name & 2. Business Name */}
                    <div className="grid sm:grid-cols-2 gap-5">
                      <div>
                        <label className="block text-xs font-semibold text-gray-300 mb-2">
                          Full Name <span className="text-rose-400">*</span>
                        </label>
                        <input
                          type="text"
                          name="fullName"
                          value={formData.fullName}
                          onChange={handleInputChange}
                          placeholder="e.g. Rahul Sharma"
                          className={`w-full px-4 py-3 rounded-xl bg-white/5 border ${formErrors.fullName ? "border-rose-500" : "border-white/15 focus:border-purple-400"
                            } text-white text-sm outline-none transition`}
                        />
                        {formErrors.fullName && (
                          <p className="text-xs text-rose-400 mt-1">{formErrors.fullName}</p>
                        )}
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-gray-300 mb-2">
                          Business Name <span className="text-rose-400">*</span>
                        </label>
                        <input
                          type="text"
                          name="businessName"
                          value={formData.businessName}
                          onChange={handleInputChange}
                          placeholder="e.g. Apex Health Clinic"
                          className={`w-full px-4 py-3 rounded-xl bg-white/5 border ${formErrors.businessName ? "border-rose-500" : "border-white/15 focus:border-purple-400"
                            } text-white text-sm outline-none transition`}
                        />
                        {formErrors.businessName && (
                          <p className="text-xs text-rose-400 mt-1">{formErrors.businessName}</p>
                        )}
                      </div>
                    </div>

                    {/* 3. Email Address & 4. Phone Number with country code */}
                    <div className="grid sm:grid-cols-2 gap-5">
                      <div>
                        <label className="block text-xs font-semibold text-gray-300 mb-2">
                          Email Address <span className="text-rose-400">*</span>
                        </label>
                        <input
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleInputChange}
                          placeholder="name@company.com"
                          className={`w-full px-4 py-3 rounded-xl bg-white/5 border ${formErrors.email ? "border-rose-500" : "border-white/15 focus:border-purple-400"
                            } text-white text-sm outline-none transition`}
                        />
                        {formErrors.email && (
                          <p className="text-xs text-rose-400 mt-1">{formErrors.email}</p>
                        )}
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-gray-300 mb-2">
                          Phone Number <span className="text-rose-400">*</span>
                        </label>
                        <div className="flex gap-2">
                          <select
                            name="countryCode"
                            value={formData.countryCode}
                            onChange={handleInputChange}
                            aria-label="Country Code"
                            className="w-24 shrink-0 px-2.5 py-3 rounded-xl bg-[#111625] border border-white/15 focus:border-purple-400 text-white text-sm outline-none transition cursor-pointer"
                          >
                            <option value="+91">+91 (IN)</option>
                            <option value="+1">+1 (US)</option>
                            <option value="+44">+44 (UK)</option>
                            <option value="+971">+971 (UAE)</option>
                            <option value="+61">+61 (AU)</option>
                            <option value="+65">+65 (SG)</option>
                          </select>
                          <input
                            type="tel"
                            name="phone"
                            value={formData.phone}
                            onChange={handleInputChange}
                            placeholder="88607 57649"
                            className={`w-full px-4 py-3 rounded-xl bg-white/5 border ${formErrors.phone ? "border-rose-500" : "border-white/15 focus:border-purple-400"
                              } text-white text-sm outline-none transition`}
                          />
                        </div>
                        {formErrors.phone && (
                          <p className="text-xs text-rose-400 mt-1">{formErrors.phone}</p>
                        )}
                      </div>
                    </div>

                    {/* 5. Website URL (Optional) & 6. Business Location (Required) */}
                    <div className="grid sm:grid-cols-2 gap-5">
                      <div>
                        <label className="block text-xs font-semibold text-gray-300 mb-2">
                          Website URL <span className="text-gray-500">(Optional)</span>
                        </label>
                        <input
                          type="url"
                          name="websiteUrl"
                          value={formData.websiteUrl}
                          onChange={handleInputChange}
                          placeholder="https://example.com"
                          className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/15 focus:border-purple-400 text-white text-sm outline-none transition"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-gray-300 mb-2">
                          Business Location <span className="text-rose-400">*</span>
                        </label>
                        <input
                          type="text"
                          name="businessLocation"
                          value={formData.businessLocation}
                          onChange={handleInputChange}
                          placeholder="e.g. Lucknow, Uttar Pradesh"
                          className={`w-full px-4 py-3 rounded-xl bg-white/5 border ${formErrors.businessLocation ? "border-rose-500" : "border-white/15 focus:border-purple-400"
                            } text-white text-sm outline-none transition`}
                        />
                        {formErrors.businessLocation && (
                          <p className="text-xs text-rose-400 mt-1">{formErrors.businessLocation}</p>
                        )}
                      </div>
                    </div>

                    {/* 7. Monthly Marketing Budget & 8. Monthly Advertising Budget */}
                    <div className="grid sm:grid-cols-2 gap-5">
                      <div>
                        <label className="block text-xs font-semibold text-gray-300 mb-2">
                          Monthly Marketing Budget <span className="text-gray-500">(Optional)</span>
                        </label>
                        <select
                          name="budget"
                          value={formData.budget}
                          onChange={handleInputChange}
                          className="w-full px-4 py-3 rounded-xl bg-[#111625] border border-white/15 focus:border-purple-400 text-white text-sm outline-none transition cursor-pointer"
                        >
                          <option value="">Select an estimated budget range</option>
                          <option value="Under ₹25,000 / month">Under ₹25,000 / month</option>
                          <option value="₹25,000 – ₹50,000 / month">₹25,000 – ₹50,000 / month</option>
                          <option value="₹50,000 – ₹1,00,000 / month">₹50,000 – ₹1,00,000 / month</option>
                          <option value="₹1,00,000+ / month">₹1,00,000+ / month</option>
                          <option value="Custom Project Scope">Custom Project Scope</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-gray-300 mb-2">
                          Monthly Advertising Budget <span className="text-gray-500">(Optional, separate from agency fees)</span>
                        </label>
                        <input
                          type="text"
                          name="adBudget"
                          value={formData.adBudget}
                          onChange={handleInputChange}
                          placeholder="e.g. ₹20,000 – ₹50,000 / month"
                          className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/15 focus:border-purple-400 text-white text-sm outline-none transition"
                        />
                      </div>
                    </div>

                    {/* 9. Services Required (Required, multiple selection) */}
                    <div>
                      <label className="block text-xs font-semibold text-gray-300 mb-2">
                        Services Required <span className="text-rose-400">*</span>{" "}
                        <span className="text-gray-500 font-normal">(Select all that apply)</span>
                      </label>
                      <div
                        className={`grid grid-cols-1 sm:grid-cols-2 gap-2.5 p-3.5 rounded-xl bg-[#111625]/70 border ${formErrors.services ? "border-rose-500" : "border-white/15"
                          }`}
                      >
                        {PACKAGE_SERVICE_OPTIONS.map((serviceOption) => {
                          const checked = formData.services.includes(serviceOption);
                          return (
                            <label
                              key={serviceOption}
                              className={`flex items-center gap-2.5 px-3 py-2 rounded-lg border text-xs sm:text-sm cursor-pointer transition-all ${checked
                                ? "bg-purple-500/20 border-purple-400/60 text-white font-semibold"
                                : "bg-white/[0.02] border-white/10 text-gray-300 hover:bg-white/[0.05]"
                                }`}
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => toggleServiceSelection(serviceOption)}
                                className="rounded bg-white/10 border-white/20 text-purple-600 focus:ring-0 cursor-pointer"
                              />
                              <span>{serviceOption}</span>
                            </label>
                          );
                        })}
                      </div>
                      {formErrors.services && (
                        <p className="text-xs text-rose-400 mt-1">{formErrors.services}</p>
                      )}
                    </div>

                    {/* 10. Tell Us About Your Requirements (Optional) */}
                    <div>
                      <label className="block text-xs font-semibold text-gray-300 mb-2">
                        Tell Us About Your Requirements <span className="text-gray-500">(Optional)</span>
                      </label>
                      <textarea
                        name="requirements"
                        rows="3"
                        value={formData.requirements}
                        onChange={handleInputChange}
                        placeholder="Provide details about your business goals, target locations, or specific package questions..."
                        className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/15 focus:border-purple-400 text-white text-sm outline-none transition"
                      />
                    </div>

                    {/* 11. Privacy Policy Consent (Required) */}
                    <div>
                      <label className="flex items-start gap-2.5 cursor-pointer">
                        <input
                          type="checkbox"
                          name="privacyConsent"
                          checked={formData.privacyConsent}
                          onChange={handleInputChange}
                          className="mt-1 rounded bg-white/10 border-white/20 text-purple-600 focus:ring-0 cursor-pointer"
                        />
                        <span className="text-xs text-gray-400 leading-relaxed">
                          I agree to Digital Nawab&apos;s{" "}
                          <Link href="/privacy-policy" className="text-purple-400 underline hover:text-purple-300">
                            Privacy Policy
                          </Link>{" "}
                          and consent to being contacted regarding my quotation request.
                        </span>
                      </label>
                      {formErrors.privacyConsent && (
                        <p className="text-xs text-rose-400 mt-1">{formErrors.privacyConsent}</p>
                      )}
                    </div>

                    {/* Submit Button */}
                    <div>
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full py-4 rounded-xl bg-gradient-to-r from-purple-600 via-pink-600 to-orange-500 text-white font-bold text-sm sm:text-base hover:opacity-95 transition-all shadow-xl shadow-purple-600/30 cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
                      >
                        {isSubmitting ? (
                          <span>Submitting Request...</span>
                        ) : (
                          <>
                            <span>Request My Custom Quote</span>
                            <Send className="w-4 h-4" />
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
