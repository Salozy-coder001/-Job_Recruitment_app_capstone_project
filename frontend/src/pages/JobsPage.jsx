import React, { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { MainLayout } from "../layouts/MainLayout";
import { useAuth } from "../hooks/useAuth";
import { apiRequest, formatSalary } from "../services/api";
import {
  Bookmark,
  Check,
  Loader2,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";

export function JobsPage() {
  const { user, segments } = useAuth();
  const [searchParams] = useSearchParams();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  const [q, setQ] = useState(searchParams.get("q") || "");
  const [location, setLocation] = useState("");
  const [experienceLevel, setExperienceLevel] = useState("ALL");
  const [jobType, setJobType] = useState("ALL");
  const [workMode, setWorkMode] = useState("ALL");
  const [industry, setIndustry] = useState("ALL");
  const [salaryMin, setSalaryMin] = useState("");
  const [sort, setSort] = useState("recommended");
  const [otherVendorsOnly, setOtherVendorsOnly] = useState(false);

  const loadJobs = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (q.trim()) params.set("q", q.trim());
      if (location.trim()) params.set("location", location.trim());
      if (experienceLevel !== "ALL") params.set("experienceLevel", experienceLevel);
      if (jobType !== "ALL") params.set("jobType", jobType);
      if (workMode !== "ALL") params.set("workMode", workMode);
      if (industry !== "ALL") params.set("industry", industry);
      if (salaryMin) params.set("salaryMin", salaryMin);
      if (otherVendorsOnly) params.set("otherVendorsOnly", "true");
      params.set("sort", sort);

      const data = await apiRequest(`/api/jobs?${params.toString()}`);
      setJobs(data.jobs || []);
    } finally {
      setLoading(false);
    }
  }, [q, location, experienceLevel, jobType, workMode, industry, salaryMin, sort, otherVendorsOnly]);

  useEffect(() => {
    loadJobs();
  }, [loadJobs]);

  async function toggleSave(jobId) {
    if (!user) return;
    const data = await apiRequest(`/api/jobs/${jobId}/save`, { method: "POST" });
    setJobs((prev) =>
      prev.map((j) => (j.id === jobId ? { ...j, isSaved: data.saved } : j))
    );
  }

  return (
    <MainLayout>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#464feb]/10 px-3 py-1 text-xs font-semibold text-[#464feb] mb-2">
            <Sparkles className="h-3.5 w-3.5" />
            {segments.customer
              ? "Personalized Match Scores & Skill Gap Analyzer"
              : "Explore Open Roles"}
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
            Job Directory &amp; AI Recommendations
          </h1>
        </div>

        {/* Filters */}
        <div className="mb-6 grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs sm:grid-cols-2 lg:grid-cols-6">
          <div className="relative lg:col-span-2">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Title, skill, company..."
              className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2 text-xs focus:border-[#464feb] focus:outline-none"
            />
          </div>

          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Location (e.g. Remote, Lagos)"
            className="rounded-xl border border-slate-300 px-3 py-2 text-xs focus:border-[#464feb] focus:outline-none"
          />

          <select
            value={experienceLevel}
            onChange={(e) => setExperienceLevel(e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium"
          >
            <option value="ALL">All Experience</option>
            <option value="ENTRY">Entry Level</option>
            <option value="MID">Mid Level</option>
            <option value="SENIOR">Senior Level</option>
          </select>

          <select
            value={workMode}
            onChange={(e) => setWorkMode(e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium"
          >
            <option value="ALL">All Work Modes</option>
            <option value="REMOTE">Remote</option>
            <option value="HYBRID">Hybrid</option>
            <option value="ONSITE">Onsite</option>
          </select>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium"
          >
            <option value="recommended">Sort: Best Match</option>
            <option value="newest">Sort: Newest</option>
            <option value="salary">Sort: Highest Salary</option>
          </select>

          <div className="lg:col-span-6 flex flex-wrap items-center gap-3 pt-1 border-t border-slate-100">
            <select
              value={jobType}
              onChange={(e) => setJobType(e.target.value)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs"
            >
              <option value="ALL">All Job Types</option>
              <option value="FULL_TIME">Full Time</option>
              <option value="PART_TIME">Part Time</option>
              <option value="CONTRACT">Contract</option>
              <option value="INTERNSHIP">Internship</option>
            </select>

            <select
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs"
            >
              <option value="ALL">All Industries</option>
              <option value="Software & Cloud AI">Software &amp; Cloud AI</option>
              <option value="Fintech & Payments">Fintech &amp; Payments</option>
              <option value="HealthTech & Analytics">HealthTech &amp; Analytics</option>
              <option value="Cybersecurity">Cybersecurity</option>
              <option value="E-Commerce">E-Commerce</option>
              <option value="Technology">Technology</option>
            </select>

            <select
              value={salaryMin}
              onChange={(e) => setSalaryMin(e.target.value)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs"
            >
              <option value="">Any Salary Range</option>
              <option value="50000">$50,000+ / yr</option>
              <option value="80000">$80,000+ / yr</option>
              <option value="110000">$110,000+ / yr</option>
              <option value="140000">$140,000+ / yr</option>
            </select>

            <input
              type="number"
              value={salaryMin}
              onChange={(e) => setSalaryMin(e.target.value)}
              placeholder="Custom Min ($)"
              className="w-32 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs"
            />

            {segments.vendor && (
              <label className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={otherVendorsOnly}
                  onChange={(e) => setOtherVendorsOnly(e.target.checked)}
                />
                Other Companies Only
              </label>
            )}
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="h-7 w-7 animate-spin text-[#464feb]" />
          </div>
        ) : jobs.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
            No jobs match your filters.
          </div>
        ) : (
          <div className="grid gap-5 lg:grid-cols-2">
            {jobs.map((job) => {
              const matchedSet = new Set(
                (job.matchBreakdown?.matchedSkills || []).map((s) => s.toLowerCase())
              );

              return (
                <div
                  key={job.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs hover:shadow-md transition-shadow"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-semibold text-[#464feb]">
                            {job.company.name}
                          </span>
                          {job.company.verificationStatus === "VERIFIED" && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                              <ShieldCheck className="h-3 w-3" />
                              Verified
                            </span>
                          )}
                          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600">
                            {job.workMode}
                          </span>
                        </div>
                        <Link
                          to={`/jobs/${job.id}`}
                          className="mt-1 block text-lg font-bold text-slate-900 hover:text-[#464feb]"
                        >
                          {job.title}
                        </Link>
                      </div>

                      <div className="flex items-center gap-2">
                        {job.matchScore !== null && (
                          <div
                            className={`rounded-xl border px-3 py-1.5 text-center ${
                              job.matchScore >= 80
                                ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                                : job.matchScore >= 60
                                  ? "bg-indigo-50 border-indigo-200 text-[#464feb]"
                                  : "bg-amber-50 border-amber-200 text-amber-700"
                            }`}
                          >
                            <div className="text-sm font-extrabold leading-none">
                              {job.matchScore}%
                            </div>
                            <div className="text-[10px] font-semibold">Match</div>
                          </div>
                        )}
                        {segments.customer && !job.isOwnVendorJob && (
                          <button
                            type="button"
                            onClick={() => toggleSave(job.id)}
                            className={`rounded-xl border p-2 ${
                              job.isSaved
                                ? "border-[#464feb] bg-[#464feb]/10 text-[#464feb]"
                                : "border-slate-200 text-slate-400 hover:text-slate-700"
                            }`}
                            title="Save job"
                          >
                            <Bookmark
                              className={`h-4 w-4 ${job.isSaved ? "fill-current" : ""}`}
                            />
                          </button>
                        )}
                        {job.isOwnVendorJob && (
                          <span className="rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-700">
                            Your Company Listing
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="mt-2.5 flex flex-wrap gap-3 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5" />
                        {job.location}
                      </span>
                      <span>{formatSalary(job.salaryMin, job.salaryMax)}</span>
                      <span>{job.experienceLevel}</span>
                    </div>

                    <p className="mt-3 text-sm text-slate-600 line-clamp-2">
                      {job.description}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {job.requiredSkills.map((skill) => {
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
                        const has = matchedSet.has(skill.toLowerCase());
                        return (
                          <span
                            key={skill}
                            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium ${
                              has
                                ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                                : "bg-rose-50 border-rose-200 text-rose-700"
                            }`}
                          >
                            {has ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
                            {skill}
                          </span>
                        );
                      })}
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                    <span className="text-xs text-slate-500">
                      {job.applicantCount} applicants
                    </span>
                    <Link
                      to={job.isOwnVendorJob ? "/employer/jobs" : `/jobs/${job.id}`}
                      className="rounded-xl bg-[#464feb] px-4 py-2 text-xs font-semibold text-white hover:bg-[#3840d6]"
                    >
                      {job.isOwnVendorJob
                        ? "Manage in Employer Hub"
                        : job.alreadyApplied
                          ? "Applied · View Details"
                          : "View & Apply"}
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </MainLayout>
  );
}
