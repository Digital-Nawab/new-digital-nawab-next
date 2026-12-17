"use client";
import Image from "next/image";
import React, { useEffect, useState, useRef } from "react";
import { use } from "react";
import {
  ArrowLeft,
  MapPin,
  Clock,
  Users,
  Calendar,
  Share2,
  ArrowUpRight,
  X,
} from "lucide-react";
import { useRouter } from "next/navigation";
import axios from "axios";
import Banner from "@/components/Banner";
import { motion } from "framer-motion";
import JobApplicationForm from "@/components/carrer/JobApplicationForm";

function toList(val) {
  if (Array.isArray(val)) return val.filter((x) => x != null && String(x).trim() !== "");
  if (typeof val === "string") {
    try {
      const parsed = JSON.parse(val);
      if (Array.isArray(parsed)) return parsed.filter((x) => x != null && String(x).trim() !== "");
    } catch {}
    return val ? [val] : [];
  }
  return [];
}

export default function JobDetailPage({ slug, params, initialJob = null }) {
  const resolvedSlug = slug || params?.slug || "";
  const router = useRouter();
  const [job, setJob] = useState(initialJob);
  const [loading, setLoading] = useState(!initialJob);
  const [error, setError] = useState(null);
  const formRef = useRef(null);

  // Fetch job details
  useEffect(() => {
    let active = true;
    const fetchJob = async () => {
      try {
        if (!initialJob) setLoading(true);
        const res = await fetch(`/api/careerdetail/${resolvedSlug}?t=${Date.now()}`, {
          cache: "no-store",
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = await res.json();
        if (active && json?.data) {
          setJob(json.data);
        } else if (active && !initialJob) {
          setJob(null);
        }
      } catch (err) {
        console.error("Error fetching job:", err);
        if (active && !initialJob) {
          setError("Failed to load job details.");
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    if (resolvedSlug) fetchJob();
    else setLoading(false);

    return () => {
      active = false;
    };
  }, [resolvedSlug]);

  // Scroll to form
  const scrollToForm = () => {
    formRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center px-4">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-4 border-gray-900 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-gray-600 text-sm font-medium">Loading job details...</p>
        </div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center px-4">
        <div className="bg-white rounded-2xl border border-gray-200 shadow-lg p-8 max-w-md w-full text-center space-y-4">
          <h1 className="text-2xl font-bold text-gray-900">Job Position Not Found</h1>
          <p className="text-sm text-gray-600">
            {error || "This job opening may have been removed or moved to another ID."}
          </p>
          <button
            type="button"
            onClick={() => router.push("/career")}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-black to-gray-800 text-white text-sm font-semibold shadow-md"
          >
            <ArrowLeft className="w-4 h-4" />
            View All Open Positions
          </button>
        </div>
      </div>
    );
  }

  const responsibilitiesList = toList(job?.responsibilities);
  const requiredSkillsList = toList(job?.required_skills);
  const qualificationsList = toList(
    job?.qualifications && toList(job.qualifications).length > 0
      ? job.qualifications
      : job?.requirements
  );
  const benefitsList = toList(job?.benefits_perks);
  const displayTitle = job?.title || job?.position_name || job?.desig || "Career Opening";
  const displayPosition = job?.position_name || job?.desig || "";
  const formattedDeadline = job?.application_deadline
    ? new Date(job.application_deadline).toLocaleDateString()
    : null;
  const formattedPostedDate = job?.created_at
    ? new Date(job.created_at).toLocaleDateString()
    : null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <Banner
        title={displayTitle}
        subtitle={job?.department_name ? `${job.department_name} • ${displayPosition}` : "We'd love to hear from you!"}
        breadcrumb={[
          { label: "Home", href: "/" },
          { label: "Career", href: "/career" },
        ]}
      />
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center gap-4 mb-6">
            <button
              onClick={() => router.push("/career")}
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5" />
              Back to Jobs
            </button>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-3 mb-4">
                {job?.department_name && (
                  <div className="bg-purple-100 text-purple-800 border border-purple-200 px-3 py-1 rounded-full text-xs font-semibold">
                    {job.department_name}
                  </div>
                )}
                {job?.experience_level_name && (
                  <div className="bg-blue-100 text-blue-800 border border-blue-200 px-3 py-1 rounded-full text-xs font-semibold">
                    {job.experience_level_name}
                  </div>
                )}
                {displayPosition && (
                  <div className="bg-gradient-to-r from-lime-400 to-green-500 text-black px-3 py-1 rounded-full text-xs font-semibold">
                    {displayPosition}
                  </div>
                )}
                {formattedPostedDate && (
                  <div className="flex items-center gap-1.5 text-gray-600">
                    <Calendar className="w-4 h-4" />
                    <span className="text-xs sm:text-sm">Posted {formattedPostedDate}</span>
                  </div>
                )}
              </div>
              <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
                {displayTitle}
              </h1>
              <div className="flex flex-wrap items-center gap-5 text-gray-600 text-sm">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  <span>{job?.city}</span>
                </div>
                <div className="flex items-center gap-2 capitalize">
                  <Clock className="w-4 h-4" />
                  <span>{job?.job_type}</span>
                </div>
                <div className="flex items-center gap-2 capitalize">
                  <Users className="w-4 h-4" />
                  <span>{job?.work_mode}</span>
                </div>
                {(job?.min_experience !== null || job?.max_experience !== null) && (
                  <div className="font-medium text-gray-800">
                    Experience: {job.min_experience ?? 0}–{job.max_experience ?? "+"} Years
                  </div>
                )}
                {job?.salary_range && (
                  <div className="font-semibold text-emerald-700">
                    Salary: {job.salary_range}
                  </div>
                )}
                {formattedDeadline && (
                  <div className="text-amber-700 font-medium">
                    Apply Before: {formattedDeadline}
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => {
                  if (typeof navigator !== "undefined" && navigator.share) {
                    navigator.share({ title: displayTitle, url: window.location.href }).catch(() => {});
                  } else if (typeof navigator !== "undefined" && navigator.clipboard) {
                    navigator.clipboard.writeText(window.location.href).catch(() => {});
                  }
                }}
                className="p-3 border border-gray-300 rounded-full hover:bg-gray-50 transition-colors cursor-pointer"
                title="Share Job"
              >
                <Share2 className="w-5 h-5 text-gray-600" />
              </button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={scrollToForm}
                className="bg-gradient-to-r from-black to-gray-800 text-white px-8 py-3 rounded-full font-semibold transition-colors inline-flex items-center gap-2 shadow-md cursor-pointer"
              >
                Apply Now
                <ArrowUpRight className="w-4 h-4" />
              </motion.button>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid lg:grid-cols-3 gap-12">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-12">
            {/* Job Description */}
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-6">
                About This Role
              </h2>
              <div className="prose prose-gray max-w-none">
                <p className="text-gray-600 leading-relaxed mb-4 whitespace-pre-line">
                  {job?.about_role}
                </p>
              </div>
            </div>

            {/* Key Responsibilities */}
            {responsibilitiesList.length > 0 && (
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-6">
                  Key Responsibilities
                </h2>
                <ul className="space-y-4">
                  {responsibilitiesList.map((responsibility, index) => (
                    <li key={index} className="flex items-start gap-3">
                      <div className="w-2 h-2 bg-gradient-to-r from-lime-400 to-green-500 rounded-full mt-2 flex-shrink-0"></div>
                      <span className="text-gray-600">{responsibility}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Required Skills */}
            {requiredSkillsList.length > 0 && (
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-6">
                  Required Skills
                </h2>
                <div className="flex flex-wrap gap-2.5">
                  {requiredSkillsList.map((skill, index) => (
                    <span
                      key={index}
                      className="px-4 py-2 rounded-full bg-white border border-gray-200 text-gray-800 text-sm font-medium shadow-xs"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Qualifications */}
            {qualificationsList.length > 0 && (
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-6">
                  Qualifications
                </h2>
                <ul className="space-y-4">
                  {qualificationsList.map((requirement, index) => (
                    <li key={index} className="flex items-start gap-3">
                      <div className="w-2 h-2 bg-gradient-to-r from-lime-400 to-green-500 rounded-full mt-2 flex-shrink-0"></div>
                      <span className="text-gray-600">{requirement}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Benefits */}
            {benefitsList.length > 0 && (
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-6">
                  Benefits &amp; Perks
                </h2>
                <div className="grid md:grid-cols-2 gap-4">
                  {benefitsList.map((benefit, index) => (
                    <div key={index} className="flex items-start gap-3">
                      <div className="w-2 h-2 bg-gradient-to-r from-lime-400 to-green-500 rounded-full mt-2 flex-shrink-0"></div>
                      <span className="text-gray-600">{benefit}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-8">
            {/* Apply Card */}
            <div className="bg-white rounded-2xl p-8 shadow-lg">
              <h3 className="text-xl font-bold text-gray-900 mb-4">
                Ready to Apply?
              </h3>
              <p className="text-gray-600 mb-6 text-sm">
                Join our team and help us build amazing digital experiences that
                make a real impact.
              </p>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={scrollToForm}
                className="w-full bg-gradient-to-r from-black to-gray-800 text-white py-4 rounded-full font-semibold transition-colors shadow-md cursor-pointer"
              >
                Apply Now
              </motion.button>
              <p className="text-sm text-gray-500 text-center mt-4">
                We typically respond within 2-3 business days
              </p>
            </div>

            {/* Dynamic Vacancy Overview */}
            <div className="bg-white rounded-2xl p-8 shadow-lg">
              <h3 className="text-xl font-bold text-gray-900 mb-6">
                Job Overview
              </h3>
              <div className="space-y-4 text-sm">
                {job?.department_name && (
                  <div className="flex justify-between gap-3">
                    <span className="text-gray-500">Department</span>
                    <span className="font-semibold text-gray-900 text-right">{job.department_name}</span>
                  </div>
                )}
                {displayPosition && (
                  <div className="flex justify-between gap-3">
                    <span className="text-gray-500">Position</span>
                    <span className="font-semibold text-gray-900 text-right">{displayPosition}</span>
                  </div>
                )}
                {job?.experience_level_name && (
                  <div className="flex justify-between gap-3">
                    <span className="text-gray-500">Experience Level</span>
                    <span className="font-semibold text-gray-900 text-right">{job.experience_level_name}</span>
                  </div>
                )}
                {(job?.min_experience !== null || job?.max_experience !== null) && (
                  <div className="flex justify-between gap-3">
                    <span className="text-gray-500">Experience</span>
                    <span className="font-semibold text-gray-900 text-right">
                      {job.min_experience ?? 0}–{job.max_experience ?? "+"} Years
                    </span>
                  </div>
                )}
                <div className="flex justify-between gap-3">
                  <span className="text-gray-500">Location</span>
                  <span className="font-semibold text-gray-900 text-right">{job?.city}</span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-gray-500">Job Type</span>
                  <span className="font-semibold text-gray-900 capitalize text-right">{job?.job_type}</span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-gray-500">Work Mode</span>
                  <span className="font-semibold text-gray-900 capitalize text-right">{job?.work_mode}</span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-gray-500">Openings</span>
                  <span className="font-semibold text-gray-900 text-right">{job?.openings_count || 1}</span>
                </div>
                {job?.salary_range && (
                  <div className="flex justify-between gap-3">
                    <span className="text-gray-500">Salary Range</span>
                    <span className="font-semibold text-emerald-700 text-right">{job.salary_range}</span>
                  </div>
                )}
                {formattedDeadline && (
                  <div className="flex justify-between gap-3">
                    <span className="text-gray-500">Deadline</span>
                    <span className="font-semibold text-amber-700 text-right">{formattedDeadline}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Application Form */}
        <motion.div
          ref={formRef}
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="mt-12 bg-white rounded-2xl p-4 lg:p-8 shadow-xl border-2 border-gradient-to-r from-lime-400 to-green-500"
        >
          <div className="text-center mb-6">
            <h2 className="text-3xl font-bold text-gray-900">
              Apply for {displayTitle}
            </h2>
            {(job?.department_name || displayPosition) && (
              <p className="text-sm text-gray-600 mt-1.5">
                {job?.department_name ? `Department: ${job.department_name}` : ""}
                {job?.department_name && displayPosition ? " • " : ""}
                {displayPosition ? `Position: ${displayPosition}` : ""}
              </p>
            )}
          </div>
          <JobApplicationForm
            selectedJob={job}
            vacancies={[job]}
            departments={
              job?.department_id
                ? [{ id: job.department_id, name: job.department_name }]
                : []
            }
            theme="light"
          />
        </motion.div>
      </div>
    </div>
  );
}
