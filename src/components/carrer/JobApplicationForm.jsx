"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Building2,
  Layers,
  Lock,
  Send,
  Upload,
  X,
  CheckCircle2,
  AlertCircle,
  Briefcase,
} from "lucide-react";

/**
 * Unified Job Application Form shared across `/career` modal and `/job-detail/[id]`.
 * Supports both job-specific locked applications and general applications with dynamic
 * Department -> Position dependent dropdowns fetched from published vacancies.
 */
export default function JobApplicationForm({
  selectedJob = null,
  vacancies = [],
  departments = [],
  theme = "dark", // "dark" (modal on /career) | "light" (full-page on /job-detail/[id])
  onSuccess = null,
}) {
  const isDark = theme === "dark";
  const isJobLocked = Boolean(selectedJob?.id);
  const fileInputRef = useRef(null);

  const [fetchedVacancies, setFetchedVacancies] = useState([]);
  const [fetchedDepartments, setFetchedDepartments] = useState([]);

  // Use props when available, or fetch live published vacancies dynamically
  useEffect(() => {
    if (Array.isArray(vacancies) && vacancies.length > 0) return;
    let active = true;
    fetch(`/api/getcareer?t=${Date.now()}`, { cache: "no-store" })
      .then((r) => r.json())
      .then((json) => {
        if (!active) return;
        const list = Array.isArray(json?.vacancies)
          ? json.vacancies
          : Array.isArray(json?.data)
            ? json.data
            : [];
        setFetchedVacancies(list);
        if (Array.isArray(json?.filters?.departments)) {
          setFetchedDepartments(json.filters.departments);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [vacancies]);

  const allVacancies = useMemo(() => {
    const base =
      Array.isArray(vacancies) && vacancies.length > 0 ? vacancies : fetchedVacancies;
    if (selectedJob?.id && !base.some((v) => String(v.id) === String(selectedJob.id))) {
      return [selectedJob, ...base];
    }
    return base;
  }, [vacancies, fetchedVacancies, selectedJob]);

  // Active departments that have published vacancies
  const availableDepartments = useMemo(() => {
    const propDepts =
      Array.isArray(departments) && departments.length > 0
        ? departments
        : fetchedDepartments;

    const map = new Map();
    for (const d of propDepts) {
      if (d?.id && d?.name) {
        map.set(String(d.id), { id: String(d.id), name: d.name });
      }
    }
    for (const v of allVacancies) {
      if (v?.department_id && v?.department_name) {
        map.set(String(v.department_id), {
          id: String(v.department_id),
          name: v.department_name,
        });
      }
    }
    return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));
  }, [departments, fetchedDepartments, allVacancies]);

  const [selectedDepartmentId, setSelectedDepartmentId] = useState(
    selectedJob?.department_id ? String(selectedJob.department_id) : ""
  );
  const [selectedCareerId, setSelectedCareerId] = useState(
    selectedJob?.id ? String(selectedJob.id) : ""
  );

  // Sync whenever selectedJob changes
  useEffect(() => {
    setSelectedDepartmentId(
      selectedJob?.department_id ? String(selectedJob.department_id) : ""
    );
    setSelectedCareerId(selectedJob?.id ? String(selectedJob.id) : "");
  }, [selectedJob?.id, selectedJob?.department_id]);

  // Dependent published vacancies/positions for selected Department
  const availablePositionsForDept = useMemo(() => {
    if (isJobLocked) return [selectedJob];
    if (!selectedDepartmentId) return [];
    const matching = allVacancies.filter(
      (v) => String(v.department_id) === String(selectedDepartmentId)
    );
    // Count duplicates by position_id so UI disambiguates if multiple vacancies share a position
    const counts = new Map();
    for (const v of matching) {
      const k = String(v.position_id || v.position_name || v.desig);
      counts.set(k, (counts.get(k) || 0) + 1);
    }
    return matching.map((v) => {
      const k = String(v.position_id || v.position_name || v.desig);
      const baseName = v.position_name || v.desig || v.title;
      const label =
        (counts.get(k) || 0) > 1
          ? `${baseName} — ${v.city || v.title}`
          : baseName;
      return { ...v, _dropdownLabel: label };
    });
  }, [isJobLocked, selectedJob, allVacancies, selectedDepartmentId]);

  const activeVacancy = useMemo(() => {
    if (isJobLocked) return selectedJob;
    if (!selectedCareerId) return null;
    return allVacancies.find((v) => String(v.id) === String(selectedCareerId)) || null;
  }, [isJobLocked, selectedJob, selectedCareerId, allVacancies]);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [contactNumber, setContactNumber] = useState("");
  const [location, setLocation] = useState("");
  const [yearsOfExperience, setYearsOfExperience] = useState("");
  const [resumeFile, setResumeFile] = useState(null);
  const [skillInput, setSkillInput] = useState("");
  const [skills, setSkills] = useState([]);
  const [portfolioUrl, setPortfolioUrl] = useState("");
  const [coverMessage, setCoverMessage] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [formSuccess, setFormSuccess] = useState("");

  const addSkillTag = () => {
    const items = skillInput
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (items.length === 0) return;
    setSkills((prev) => {
      const merged = [...prev];
      for (const item of items) {
        if (!merged.some((existing) => existing.toLowerCase() === item.toLowerCase())) {
          merged.push(item);
        }
      }
      return merged;
    });
    setSkillInput("");
  };

  const removeSkillTag = (skillToRemove) => {
    setSkills((prev) => prev.filter((s) => s !== skillToRemove));
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setFormError("Resume file size must be less than 2MB.");
      e.target.value = "";
      return;
    }
    const lower = file.name.toLowerCase();
    const valid =
      lower.endsWith(".pdf") ||
      lower.endsWith(".doc") ||
      lower.endsWith(".docx") ||
      [
        "application/pdf",
        "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      ].includes(file.type);
    if (!valid) {
      setFormError("Please upload a valid PDF or Word document (.pdf, .doc, .docx).");
      e.target.value = "";
      return;
    }
    setFormError("");
    setResumeFile(file);
  };

  const formatRequiredExperience = (job) => {
    if (!job) return "";
    const parts = [];
    if (job.experience_level_name) parts.push(job.experience_level_name);
    if (job.min_experience !== null || job.max_experience !== null) {
      parts.push(`${job.min_experience ?? 0}–${job.max_experience ?? "+"} Years`);
    }
    return parts.join(" • ");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    setFormError("");
    setFormSuccess("");

    // 1 & 2. Department & Position validation
    if (!isJobLocked) {
      if (availableDepartments.length > 0 && !selectedDepartmentId) {
        setFormError("Please select a Department.");
        return;
      }
      if (availableDepartments.length > 0 && !selectedCareerId) {
        setFormError("Please select a Position to apply for.");
        return;
      }
    }

    // 3, 4, 5, 6. Required Candidate fields
    if (!name.trim()) {
      setFormError("Full Name is required.");
      return;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setFormError("Please enter a valid Email Address.");
      return;
    }
    const cleanContact = contactNumber.replace(/\D/g, "");
    if (cleanContact.length < 10 || cleanContact.length > 12) {
      setFormError("Contact Number must be between 10 and 12 digits.");
      return;
    }
    if (!location.trim()) {
      setFormError("Current Location / City is required.");
      return;
    }

    // 7. Experience (optional, 0 & decimals allowed)
    let expToSend = "";
    if (yearsOfExperience.trim() !== "") {
      const parsed = Number(yearsOfExperience.trim());
      if (Number.isNaN(parsed) || parsed < 0) {
        setFormError("Years of Experience must be 0 or a positive number.");
        return;
      }
      expToSend = String(Math.round(parsed * 10) / 10);
    }

    // 8. Resume required
    if (!resumeFile) {
      setFormError("Please upload your resume (PDF, DOC, or DOCX, max 2MB).");
      return;
    }

    setIsSubmitting(true);
    try {
      const fd = new FormData();
      const targetJob = activeVacancy;

      if (targetJob?.id) {
        fd.append("career_id", String(targetJob.id));
      }
      if (targetJob?.department_id || selectedDepartmentId) {
        fd.append(
          "department_id",
          String(targetJob?.department_id || selectedDepartmentId)
        );
      }
      if (targetJob?.position_id) {
        fd.append("position_id", String(targetJob.position_id));
      }

      fd.append("name", name.trim());
      fd.append("email", email.trim());
      fd.append("contact_number", cleanContact);
      fd.append("address", location.trim());
      fd.append("year_of_experience", expToSend);

      let projectUrl = portfolioUrl.trim();
      if (projectUrl && !/^https?:\/\//i.test(projectUrl)) {
        projectUrl = `https://${projectUrl}`;
      }
      fd.append("project_link", projectUrl || "https://digitalnawab.com");

      const finalMessage =
        coverMessage.trim().substring(0, 1000) ||
        `Application for ${targetJob?.position_name || targetJob?.title || targetJob?.desig || "Career Opportunity"}`;
      fd.append("message", finalMessage);

      // Merge any un-added comma-separated text in skillInput + tagged skills
      const extraSkills = skillInput
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      const mergedSkills = [...skills];
      for (const s of extraSkills) {
        if (!mergedSkills.some((e) => e.toLowerCase() === s.toLowerCase())) {
          mergedSkills.push(s);
        }
      }
      mergedSkills.forEach((s, idx) => fd.append(`skills[${idx}]`, s));

      fd.append("resume", resumeFile);

      const res = await fetch("/api/career_form", {
        method: "POST",
        body: fd,
      });
      const json = await res.json();

      if (!res.ok || !json?.status) {
        throw new Error(json?.message || "Failed to submit application.");
      }

      setFormSuccess(
        "Application submitted successfully! Our recruitment team will review your profile."
      );
      setName("");
      setEmail("");
      setContactNumber("");
      setLocation("");
      setYearsOfExperience("");
      setResumeFile(null);
      setSkills([]);
      setSkillInput("");
      setPortfolioUrl("");
      setCoverMessage("");
      if (!isJobLocked) {
        setSelectedDepartmentId("");
        setSelectedCareerId("");
      }
      if (fileInputRef.current) fileInputRef.current.value = "";

      if (typeof onSuccess === "function") {
        onSuccess(json);
      }
    } catch (err) {
      setFormError(err.message || "Failed to submit application. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Consistent theme classes
  const labelCls = isDark
    ? "block text-xs font-semibold text-zinc-300 mb-1.5 uppercase tracking-wider"
    : "block text-sm font-semibold text-gray-700 mb-1.5";
  const inputCls = isDark
    ? "w-full px-4 py-3 bg-white/[0.04] border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 placeholder-zinc-500"
    : "w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-purple-600 focus:ring-2 focus:ring-purple-200 transition-all bg-gray-50 text-gray-900 placeholder-gray-400 text-sm";
  const selectCls = isDark
    ? "w-full px-4 py-3 bg-zinc-900 border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 disabled:opacity-75 disabled:cursor-not-allowed"
    : "w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-purple-600 focus:ring-2 focus:ring-purple-200 bg-white text-gray-900 text-sm disabled:bg-gray-100 disabled:text-gray-700 disabled:cursor-not-allowed";

  const requiredExpText = formatRequiredExperience(activeVacancy);

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Job-Specific Locked Summary or Vacancy Context */}
      {activeVacancy && (
        <div
          className={
            isDark
              ? "p-4 rounded-2xl bg-purple-500/10 border border-purple-500/25 flex flex-wrap items-center justify-between gap-3"
              : "p-4 rounded-2xl bg-purple-50 border border-purple-200 flex flex-wrap items-center justify-between gap-3"
          }
        >
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className={
                  isDark
                    ? "text-xs font-bold uppercase tracking-wider text-purple-300 flex items-center gap-1.5"
                    : "text-xs font-bold uppercase tracking-wider text-purple-700 flex items-center gap-1.5"
                }
              >
                <Briefcase className="w-3.5 h-3.5" />
                Selected Vacancy
              </span>
              {isJobLocked && (
                <span
                  className={
                    isDark
                      ? "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] bg-white/10 text-zinc-200"
                      : "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] bg-white text-gray-700 border border-purple-200"
                  }
                >
                  <Lock className="w-3 h-3" /> Locked to this job
                </span>
              )}
            </div>
            <p className={isDark ? "text-sm font-bold text-white" : "text-sm font-bold text-gray-900"}>
              {activeVacancy.title || activeVacancy.position_name || activeVacancy.desig}
            </p>
            {requiredExpText && (
              <p className={isDark ? "text-xs text-zinc-300" : "text-xs text-gray-600"}>
                Required Experience for this role:{" "}
                <span className="font-semibold">{requiredExpText}</span>
              </p>
            )}
          </div>
        </div>
      )}

      {/* 1. Department * & 2. Apply for Position * */}
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className={labelCls}>
            <span className="inline-flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-purple-500" />
              Department *
            </span>
          </label>
          <select
            required={isJobLocked ? Boolean(selectedJob.department_id) : availableDepartments.length > 0}
            disabled={isJobLocked}
            value={isJobLocked ? String(selectedJob.department_id || "") : selectedDepartmentId}
            onChange={(e) => {
              setSelectedDepartmentId(e.target.value);
              setSelectedCareerId("");
            }}
            className={selectCls}
          >
            {isJobLocked ? (
              <option value={selectedJob.department_id ? String(selectedJob.department_id) : ""}>
                {selectedJob.department_name || "General Recruitment"}
              </option>
            ) : (
              <>
                <option value="">
                  {availableDepartments.length > 0
                    ? "Select Department"
                    : "No Published Departments Available"}
                </option>
                {availableDepartments.map((dept) => (
                  <option key={dept.id} value={dept.id}>
                    {dept.name}
                  </option>
                ))}
              </>
            )}
          </select>
          {isJobLocked && (
            <p className={isDark ? "text-[11px] text-zinc-400 mt-1" : "text-[11px] text-gray-500 mt-1"}>
              Automatically matched to selected vacancy
            </p>
          )}
        </div>

        <div>
          <label className={labelCls}>
            <span className="inline-flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-pink-500" />
              Apply for Position *
            </span>
          </label>
          <select
            required={isJobLocked || availableDepartments.length > 0}
            disabled={isJobLocked || !selectedDepartmentId}
            value={isJobLocked ? String(selectedJob.id) : selectedCareerId}
            onChange={(e) => setSelectedCareerId(e.target.value)}
            className={selectCls}
          >
            {isJobLocked ? (
              <option value={String(selectedJob.id)}>
                {selectedJob.position_name || selectedJob.desig || selectedJob.title}
              </option>
            ) : (
              <>
                <option value="">
                  {!selectedDepartmentId
                    ? "Select Department First"
                    : availablePositionsForDept.length > 0
                      ? "Select Position"
                      : "No Published Positions in Department"}
                </option>
                {availablePositionsForDept.map((posJob) => (
                  <option key={posJob.id} value={posJob.id}>
                    {posJob._dropdownLabel}
                  </option>
                ))}
              </>
            )}
          </select>
          {isJobLocked && (
            <p className={isDark ? "text-[11px] text-zinc-400 mt-1" : "text-[11px] text-gray-500 mt-1"}>
              Position pre-selected for this vacancy
            </p>
          )}
        </div>
      </div>

      {/* 3. Full Name * & 4. Email Address * */}
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className={labelCls}>Full Name *</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Rahul Sharma"
            required
            className={inputCls}
          />
        </div>
        <div>
          <label className={labelCls}>Email Address *</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            required
            className={inputCls}
          />
        </div>
      </div>

      {/* 5. Contact Number * & 6. Current Location / City * */}
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className={labelCls}>Contact Number *</label>
          <input
            type="tel"
            value={contactNumber}
            onChange={(e) => setContactNumber(e.target.value)}
            placeholder="10 digit mobile number"
            required
            className={inputCls}
          />
        </div>
        <div>
          <label className={labelCls}>Current Location / City *</label>
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="e.g. Lucknow, Delhi, Remote"
            required
            className={inputCls}
          />
        </div>
      </div>

      {/* 7. Years of Experience (Optional — Freshers allowed with 0 or blank!) */}
      <div>
        <label className={labelCls}>
          Years of Experience{" "}
          <span className={isDark ? "text-zinc-400 font-normal lowercase" : "text-gray-500 font-normal"}>
            (Optional — Enter 0 if you are a Fresher)
          </span>
        </label>
        <input
          type="number"
          min="0"
          step="0.1"
          value={yearsOfExperience}
          onChange={(e) => setYearsOfExperience(e.target.value)}
          placeholder="Enter 0 if you are a Fresher"
          className={inputCls}
        />
      </div>

      {/* 8. Resume Upload * */}
      <div>
        <label className={labelCls}>Resume Upload (PDF or Word, max 2MB) *</label>
        <div
          className={
            isDark
              ? "relative border-2 border-dashed border-white/15 hover:border-purple-500/50 rounded-2xl p-4 text-center bg-white/[0.02] transition-colors"
              : "relative border-2 border-dashed border-gray-300 hover:border-purple-500 rounded-2xl p-4 text-center bg-gray-50 transition-colors"
          }
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.doc,.docx"
            onChange={handleFileChange}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />
          <div className="flex flex-col items-center justify-center">
            <Upload className="w-6 h-6 text-purple-500 mb-1" />
            {resumeFile ? (
              <p className="text-xs font-bold text-emerald-500">{resumeFile.name}</p>
            ) : (
              <>
                <p className={isDark ? "text-xs text-zinc-300 font-medium" : "text-xs text-gray-700 font-medium"}>
                  Click to upload or drag &amp; drop
                </p>
                <p className={isDark ? "text-[11px] text-zinc-500" : "text-[11px] text-gray-500"}>
                  Supported formats: PDF, DOC, DOCX (Max 2MB)
                </p>
              </>
            )}
          </div>
        </div>
      </div>

      {/* 9. Key Skills */}
      <div>
        <label className={labelCls}>
          Key Skills{" "}
          <span className={isDark ? "text-zinc-400 font-normal lowercase" : "text-gray-500 font-normal"}>
            (Optional)
          </span>
        </label>
        <div className="flex gap-2">
          <input
            type="text"
            value={skillInput}
            onChange={(e) => setSkillInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addSkillTag();
              }
            }}
            placeholder="e.g. React, Next.js, SEO, Meta Ads (press Add or comma-separate)"
            className={`${inputCls} flex-1`}
          />
          <button
            type="button"
            onClick={addSkillTag}
            disabled={!skillInput.trim()}
            className={
              isDark
                ? "px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold disabled:opacity-40 cursor-pointer"
                : "px-4 py-2.5 rounded-xl bg-gray-900 hover:bg-gray-800 text-white text-xs font-semibold disabled:opacity-40 cursor-pointer"
            }
          >
            Add
          </button>
        </div>
        {skills.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-2.5">
            {skills.map((skill) => (
              <span
                key={skill}
                className={
                  isDark
                    ? "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-purple-500/20 text-purple-200 border border-purple-500/30"
                    : "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800 border border-purple-200"
                }
              >
                {skill}
                <button
                  type="button"
                  onClick={() => removeSkillTag(skill)}
                  className="hover:text-rose-500 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* 10. Portfolio / GitHub / LinkedIn URL (Optional) */}
      <div>
        <label className={labelCls}>Portfolio / GitHub / LinkedIn URL (Optional)</label>
        <input
          type="text"
          value={portfolioUrl}
          onChange={(e) => setPortfolioUrl(e.target.value)}
          placeholder="https://github.com/yourprofile or portfolio URL"
          className={inputCls}
        />
      </div>

      {/* 11. Cover Note / Message (Optional) */}
      <div>
        <label className={labelCls}>Cover Note / Message (Optional)</label>
        <textarea
          rows={3}
          value={coverMessage}
          onChange={(e) => setCoverMessage(e.target.value)}
          placeholder="Briefly tell us about yourself or why you are a great fit..."
          className={`${inputCls} resize-none`}
        />
      </div>

      {/* Validation Error & Success Messages */}
      {formError && (
        <div
          className={
            isDark
              ? "p-3.5 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs font-medium flex items-center gap-2"
              : "p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-medium flex items-center gap-2"
          }
        >
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{formError}</span>
        </div>
      )}

      {formSuccess && (
        <div
          className={
            isDark
              ? "p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-medium flex items-center gap-2"
              : "p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm font-medium flex items-center gap-2"
          }
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{formSuccess}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full py-4 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-bold text-sm shadow-xl shadow-purple-600/30 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
      >
        {isSubmitting ? (
          <>
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            <span>Submitting Application...</span>
          </>
        ) : (
          <>
            <Send className="w-4 h-4" />
            <span>Submit Application</span>
          </>
        )}
      </button>
    </form>
  );
}
