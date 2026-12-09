"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { formatSalaryRange } from "@/lib/constants";
import {
  Briefcase,
  Check,
  CheckCircle2,
  EyeOff,
  Loader2,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";

interface JobItem {
  id: string;
  title: string;
  companyName: string;
  companyVerified: boolean;
  location: string;
  workMode: string;
  employmentType: string;
  salaryMin: number | null;
  salaryMax: number | null;
  currency: string;
  description: string;
  requiredSkills: string[];
  preferredSkills: string[];
  minExperienceYears: number;
  applicantCount: number;
  alreadyApplied: boolean;
  matchScore: number | null;
  matchBreakdown: {
    skillsScore: number;
    experienceScore: number;
    educationScore: number;
    certificationScore: number;
    matchedSkills: string[];
    missingSkills: string[];
  } | null;
}

export default function JobsPage() {
  const router = useRouter();
  const [jobs, setJobs] = useState<JobItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [workMode, setWorkMode] = useState("ALL");
  const [userRole, setUserRole] = useState<string | null>(null);

  // Apply modal
  const [selectedJob, setSelectedJob] = useState<JobItem | null>(null);
  const [coverNote, setCoverNote] = useState("");
  const [anonymousMode, setAnonymousMode] = useState(false);
  const [applying, setApplying] = useState(false);
  const [applyError, setApplyError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams();
    if (search.trim()) params.set("q", search.trim());
    if (workMode !== "ALL") params.set("workMode", workMode);
    Promise.all([
      fetch(`/api/jobs?${params.toString()}`),
      fetch("/api/auth/me"),
    ])
      .then(async ([jobsRes, meRes]) => {
        if (!active) return;
        const jobsData = await jobsRes.json();
        setJobs(jobsData.jobs || []);
        if (meRes.ok) {
          const meData = await meRes.json();
          setUserRole(meData.user?.role || null);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [search, workMode]);

  async function submitApplication(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedJob) return;
    setApplying(true);
    setApplyError(null);
    try {
      const res = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jobId: selectedJob.id,
          coverNote,
          anonymousMode,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setApplyError(data.error || "Could not submit application.");
        return;
      }
      setJobs((prev) =>
        prev.map((j) =>
          j.id === selectedJob.id ? { ...j, alreadyApplied: true } : j
        )
      );
      setSelectedJob(null);
      setCoverNote("");
      setAnonymousMode(false);
      setToast(
        `Application submitted to ${selectedJob.companyName}! Track it live in Application Tracker.`
      );
    } finally {
      setApplying(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between mb-8">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#464feb]/10 px-3 py-1 text-xs font-semibold text-[#464feb] mb-2">
              <Sparkles className="h-3.5 w-3.5" />
              {userRole === "CANDIDATE"
                ? "Personalized Recommendations & Live Skill Gap Analysis"
                : "Open Roles on TalentBridge"}
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
              {userRole === "CANDIDATE"
                ? "Recommended Jobs For You"
                : "Browse Open Opportunities"}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              {userRole === "CANDIDATE"
                ? "Sorted by AI match score based on your skills, experience, education, and application history."
                : "Sign in as a candidate to unlock live % Match scores and Skill Gap insights on every role."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search title, skill, company..."
                className="w-64 rounded-xl border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm focus:border-[#464feb] focus:outline-none"
              />
            </div>

            <select
              value={workMode}
              onChange={(e) => setWorkMode(e.target.value)}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 focus:border-[#464feb] focus:outline-none"
            >
              <option value="ALL">All Work Modes</option>
              <option value="REMOTE">Remote</option>
              <option value="HYBRID">Hybrid</option>
              <option value="ONSITE">Onsite</option>
            </select>
          </div>
        </div>

        {toast && (
          <div className="mb-6 flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              {toast}
            </div>
            <Link
              href="/candidate/applications"
              className="text-xs font-bold text-emerald-700 underline"
            >
              View Live Tracker →
            </Link>
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-7 w-7 animate-spin text-[#464feb]" />
          </div>
        ) : jobs.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
            <Briefcase className="h-10 w-10 text-slate-400 mx-auto mb-3" />
            <p className="text-sm font-semibold text-slate-900">
              No matching roles found
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Try clearing your search query or switching work mode filters.
            </p>
          </div>
        ) : (
          <div className="grid gap-5 lg:grid-cols-2">
            {jobs.map((job) => {
              const matchedSet = new Set(
                job.matchBreakdown?.matchedSkills.map((s) => s.toLowerCase()) ||
                  []
              );

              return (
                <div
                  key={job.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs hover:shadow-md transition-shadow"
                >
                  <div>
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-semibold text-[#464feb]">
                            {job.companyName}
                          </span>
                          {job.companyVerified && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 border border-emerald-200">
                              <ShieldCheck className="h-3 w-3" />
                              Verified
                            </span>
                          )}
                          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                            {job.workMode}
                          </span>
                        </div>
                        <h2 className="mt-1 text-lg font-bold text-slate-900">
                          {job.title}
                        </h2>
                      </div>

                      {job.matchScore !== null && (
                        <div
                          className={`shrink-0 rounded-xl px-3 py-1.5 text-center border ${
                            job.matchScore >= 80
                              ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                              : job.matchScore >= 60
                                ? "bg-indigo-50 border-indigo-200 text-[#464feb]"
                                : "bg-amber-50 border-amber-200 text-amber-700"
                          }`}
                        >
                          <div className="text-base font-extrabold leading-none">
                            {job.matchScore}%
                          </div>
                          <div className="text-[10px] font-semibold uppercase tracking-wider mt-0.5">
                            Match
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5" />
                        {job.location}
                      </span>
                      <span>
                        {formatSalaryRange(
                          job.salaryMin,
                          job.salaryMax,
                          job.currency
                        )}
                      </span>
                      <span>{job.minExperienceYears}+ yrs exp</span>
                    </div>

                    <p className="mt-3 text-sm text-slate-600 line-clamp-2">
                      {job.description}
                    </p>

                    {/* Skill Gap Breakdown */}
                    <div className="mt-4">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-2">
                        {job.matchBreakdown
                          ? "Skill Gap Analysis"
                          : "Required Skills"}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {job.requiredSkills.map((skill) => {
                          const hasSkill = matchedSet.has(skill.toLowerCase());
                          if (!job.matchBreakdown) {
                            return (
                              <span
                                key={skill}
                                className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700"
                              >
                                {skill}
                              </span>
                            );
                          }
                          return (
                            <span
                              key={skill}
                              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium border ${
                                hasSkill
                                  ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                                  : "bg-rose-50 border-rose-200 text-rose-700"
                              }`}
                            >
                              {hasSkill ? (
                                <Check className="h-3 w-3" />
                              ) : (
                                <X className="h-3 w-3" />
                              )}
                              {skill}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                    <span className="text-xs text-slate-500">
                      {job.applicantCount} applicants
                    </span>

                    {userRole === "EMPLOYER" ? (
                      <Link
                        href="/employer/dashboard"
                        className="text-xs font-semibold text-[#464feb] hover:underline"
                      >
                        Employer View →
                      </Link>
                    ) : job.alreadyApplied ? (
                      <Link
                        href="/candidate/applications"
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2 text-xs font-semibold text-emerald-700"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Applied · Track Status
                      </Link>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          if (!userRole) {
                            router.push("/login");
                            return;
                          }
                          setApplyError(null);
                          setSelectedJob(job);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#464feb] px-4 py-2 text-xs font-semibold text-white hover:bg-[#3840d6] transition-colors"
                      >
                        Apply Now
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Apply Modal */}
      {selectedJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl border border-slate-200">
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-xs font-semibold text-[#464feb]">
                  {selectedJob.companyName}
                </p>
                <h3 className="text-lg font-bold text-slate-900">
                  Apply for {selectedJob.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedJob(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {selectedJob.matchScore !== null && (
              <div className="mb-4 rounded-xl bg-indigo-50/70 border border-indigo-200 px-4 py-3 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-slate-900">
                    Your Estimated Match Score
                  </p>
                  <p className="text-[11px] text-slate-600">
                    {selectedJob.matchBreakdown?.matchedSkills.length || 0} of{" "}
                    {selectedJob.requiredSkills.length} required skills matched
                  </p>
                </div>
                <span className="text-xl font-extrabold text-[#464feb]">
                  {selectedJob.matchScore}%
                </span>
              </div>
            )}

            {applyError && (
              <div className="mb-4 rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs font-medium text-rose-700">
                {applyError}
              </div>
            )}

            <form onSubmit={submitApplication} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Short Pitch / Cover Note (Optional)
                </label>
                <textarea
                  rows={4}
                  value={coverNote}
                  onChange={(e) => setCoverNote(e.target.value)}
                  placeholder="Highlight 1–2 relevant achievements or projects..."
                  className="w-full rounded-xl border border-slate-300 p-3 text-sm focus:border-[#464feb] focus:outline-none"
                />
              </div>

              <label className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={anonymousMode}
                  onChange={(e) => setAnonymousMode(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#464feb]"
                />
                <div>
                  <span className="text-xs font-semibold text-slate-900 flex items-center gap-1.5">
                    <EyeOff className="h-3.5 w-3.5 text-[#464feb]" />
                    Apply in Anonymous Fair-Hiring Mode
                  </span>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Your name and email stay hidden during initial skill &amp;
                    ATS screening to promote unbiased evaluation.
                  </p>
                </div>
              </label>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedJob(null)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={applying}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#464feb] px-5 py-2 text-xs font-semibold text-white hover:bg-[#3840d6] disabled:opacity-60"
                >
                  {applying && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  Submit Application
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
