import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { MainLayout } from "../layouts/MainLayout";
import { useAuth } from "../hooks/useAuth";
import { apiRequest, formatSalary } from "../services/api";
import {
  ArrowRight,
  Award,
  BarChart3,
  Briefcase,
  Building2,
  Calendar,
  FileSearch,
  Loader2,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  TrendingUp,
  UserCheck,
  Video,
} from "lucide-react";

export function HomePage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [featuredJobs, setFeaturedJobs] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [demoLoading, setDemoLoading] = useState(null);

  useEffect(() => {
    apiRequest("/api/jobs")
      .then((d) => setFeaturedJobs((d.jobs || []).slice(0, 4)))
      .catch(() => {});
    apiRequest("/api/companies")
      .then((d) => setCompanies((d.companies || []).slice(0, 3)))
      .catch(() => {});
  }, []);

  async function quickLogin(email, targetPath) {
    setDemoLoading(email);
    try {
      await login(email, "Demo1234!");
      navigate(targetPath);
    } finally {
      setDemoLoading(null);
    }
  }

  function handleSearch(e) {
    e.preventDefault();
    navigate(`/jobs?q=${encodeURIComponent(searchTerm.trim())}`);
  }

  const highlights = [
    { icon: FileSearch, title: "AI ATS CV Scoring", desc: "0–100 score, missing keywords & improvement tips." },
    { icon: Award, title: "Candidate Ranking", desc: "Weighted skills, experience, education & certs." },
    { icon: TrendingUp, title: "Real-Time Tracking", desc: "Live timeline from Applied to Interview & Offer." },
    { icon: Calendar, title: "Interview Scheduler", desc: "Book Google Meet/Zoom slots with instant alerts." },
    { icon: Sparkles, title: "Career Roadmap", desc: "Guided skill learning path & Learning Hub." },
    { icon: Video, title: "60s Video Intros", desc: "Record webcam intros right inside your profile." },
    { icon: BarChart3, title: "Employer & Admin Analytics", desc: "Pipeline funnels, top skills & system growth." },
    { icon: ShieldCheck, title: "Verified Companies", desc: "Admin-verified employers & fair anonymous mode." },
  ];

  return (
    <MainLayout>
      {/* Executive Investor-Ready Hero */}
      <section className="relative overflow-hidden border-b border-slate-200 bg-gradient-to-b from-slate-50 via-white to-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 right-0 h-96 w-96 rounded-full bg-indigo-100/60 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-16 h-80 w-80 rounded-full bg-sky-100/50 blur-3xl"
        />

        <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#464feb]/20 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#464feb] shadow-2xs">
                <Sparkles className="h-3.5 w-3.5" />
                Enterprise Talent Intelligence &amp; Recruitment Ecosystem
              </div>

              <h1 className="text-3xl font-extrabold tracking-tight text-slate-950 sm:text-5xl leading-[1.08]">
                Hire Smarter. Advance Faster.{" "}
                <span className="bg-gradient-to-r from-[#464feb] to-indigo-500 bg-clip-text text-transparent">
                  AI-Verified Talent Matching
                </span>
                .
              </h1>

              <p className="max-w-2xl text-base sm:text-lg text-slate-600 leading-relaxed">
                TalentBridge unites Job Seekers, Employers, and Platform Governance
                in one full-stack ecosystem—featuring deterministic ATS resume
                scoring, weighted candidate ranking, live pipeline tracking,
                video introductions, and mock interview coaching.
              </p>

              {/* Search Bar */}
              <form
                onSubmit={handleSearch}
                className="flex flex-col sm:flex-row gap-2.5 rounded-2xl border border-slate-200/90 bg-white p-2 shadow-sm"
              >
                <div className="relative flex-1">
                  <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search roles, skills (React, Node.js, SQL), or companies..."
                    className="w-full rounded-xl bg-slate-50/70 py-2.5 pl-10 pr-3 text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#464feb]/20"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#464feb] px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-[#3840d6] transition-colors"
                >
                  Search Jobs
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>

              {/* Portal Entry & Instant Capstone Demos */}
              <div className="rounded-2xl border border-slate-200/90 bg-white/90 p-4 shadow-2xs space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Dedicated Role Portals &amp; Live Demos
                  </p>
                  <span className="text-[11px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-full px-2 py-0.5">
                    Live Database Connected
                  </span>
                </div>
                <div className="flex flex-wrap gap-2.5">
                  <Link
                    to="/seeker-portal"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#464feb] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#3840d6] transition-colors"
                  >
                    <UserCheck className="h-3.5 w-3.5" />
                    Job Seeker Portal
                  </Link>

                  <Link
                    to="/employer-portal"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 transition-colors"
                  >
                    <Building2 className="h-3.5 w-3.5" />
                    Employer Portal
                  </Link>

                  <button
                    type="button"
                    disabled={demoLoading !== null}
                    onClick={() => quickLogin("salome@talentbridge.dev", "/seeker")}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50/40 px-3.5 py-2 text-xs font-semibold text-slate-800 hover:border-[#464feb] hover:bg-white hover:text-[#464feb] transition-colors"
                  >
                    {demoLoading === "salome@talentbridge.dev" ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <UserCheck className="h-3.5 w-3.5 text-[#464feb]" />
                    )}
                    Demo Seeker
                  </button>

                  <button
                    type="button"
                    disabled={demoLoading !== null}
                    onClick={() => quickLogin("employer@technova.io", "/employer")}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50/40 px-3.5 py-2 text-xs font-semibold text-slate-800 hover:border-emerald-600 hover:bg-white hover:text-emerald-700 transition-colors"
                  >
                    {demoLoading === "employer@technova.io" ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Building2 className="h-3.5 w-3.5 text-emerald-600" />
                    )}
                    Demo Employer
                  </button>
                </div>
              </div>
            </div>

            {/* Platform Intelligence Showcase */}
            <div className="lg:col-span-5 space-y-4">
              <div className="overflow-hidden rounded-3xl border border-slate-200 bg-slate-950 text-white shadow-xl">
                <div className="relative bg-gradient-to-br from-slate-900 via-[#1e1b4b] to-slate-950 p-6">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <img
                        src="/logo-mark.svg"
                        alt="TalentBridge Emblem"
                        className="h-12 w-12 rounded-2xl shadow-md"
                      />
                      <div>
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-indigo-200 border border-white/15">
                          TalentBridge Executive Suite
                        </span>
                        <p className="mt-1 text-base font-bold text-white">
                          Full-Stack ATS &amp; Career Intelligence
                        </p>
                      </div>
                    </div>
                    <div className="rounded-xl bg-emerald-500/20 border border-emerald-400/30 px-3 py-1.5 text-right shrink-0">
                      <p className="text-[10px] font-semibold uppercase text-emerald-200">
                        Match Engine
                      </p>
                      <p className="text-sm font-extrabold text-white">0–100 ATS</p>
                    </div>
                  </div>

                  <div className="mt-5 grid grid-cols-2 gap-2.5 text-xs">
                    <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                      <p className="text-[10px] uppercase tracking-wider text-indigo-200 font-semibold">
                        Candidate Pipeline
                      </p>
                      <p className="mt-1 font-bold text-white">Real-Time Tracking</p>
                      <p className="mt-0.5 text-[11px] text-slate-300">
                        Applied → Shortlisted → Interview
                      </p>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                      <p className="text-[10px] uppercase tracking-wider text-emerald-200 font-semibold">
                        Smart Ranking
                      </p>
                      <p className="mt-1 font-bold text-white">Skill &amp; CV Scoring</p>
                      <p className="mt-0.5 text-[11px] text-slate-300">
                        Instant gap detection &amp; roadmap
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-3 divide-x divide-slate-800 border-t border-slate-800 bg-slate-950/95 px-2 py-3.5 text-center">
                  <div>
                    <p className="text-lg font-extrabold text-white">3</p>
                    <p className="text-[11px] text-slate-400">RBAC Portals</p>
                  </div>
                  <div>
                    <p className="text-lg font-extrabold text-indigo-300">11</p>
                    <p className="text-[11px] text-slate-400">REST Modules</p>
                  </div>
                  <div>
                    <p className="text-lg font-extrabold text-emerald-300">13</p>
                    <p className="text-[11px] text-slate-400">Prisma Models</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {highlights.slice(0, 4).map((h) => {
                  const Icon = h.icon;
                  return (
                    <div
                      key={h.title}
                      className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-2xs"
                    >
                      <Icon className="h-4 w-4 text-[#464feb] mb-1.5" />
                      <h3 className="text-xs font-bold text-slate-900">{h.title}</h3>
                      <p className="mt-0.5 text-[11px] text-slate-600 leading-snug">
                        {h.desc}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Full 8-Capability Strip */}
          <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {highlights.slice(4).map((h) => {
              const Icon = h.icon;
              return (
                <div
                  key={h.title}
                  className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-[#464feb]">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-slate-900">{h.title}</h3>
                    <p className="mt-0.5 text-[11px] text-slate-600 leading-relaxed">
                      {h.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Jobs */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              Featured Opportunities
            </h2>
            <p className="text-sm text-slate-600">
              Curated roles from verified hiring partners
            </p>
          </div>
          <Link
            to="/jobs"
            className="text-sm font-semibold text-[#464feb] hover:underline"
          >
            View all jobs →
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {featuredJobs.map((job) => (
            <Link
              key={job.id}
              to={`/jobs/${job.id}`}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs hover:shadow-md transition-shadow"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#464feb]">
                  {job.company.name}
                </span>
                {job.company.verificationStatus === "VERIFIED" && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                    <ShieldCheck className="h-3 w-3" />
                    Verified
                  </span>
                )}
              </div>
              <h3 className="mt-1.5 text-base font-bold text-slate-900">
                {job.title}
              </h3>
              <div className="mt-2 flex flex-wrap gap-3 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" />
                  {job.location}
                </span>
                <span>{formatSalary(job.salaryMin, job.salaryMax)}</span>
                <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium">
                  {job.workMode}
                </span>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {job.requiredSkills.slice(0, 4).map((s) => (
                  <span
                    key={s}
                    className="rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Companies */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mb-6">
          Featured Hiring Companies
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          {companies.map((c) => (
            <div
              key={c.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-base font-bold text-slate-900">{c.name}</h3>
                  <p className="text-xs text-slate-500">{c.industry}</p>
                </div>
                {c.verificationStatus === "VERIFIED" ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                    <ShieldCheck className="h-3 w-3" />
                    Verified
                  </span>
                ) : (
                  <span className="rounded-full bg-amber-50 border border-amber-200 px-2 py-0.5 text-[10px] font-semibold text-amber-700">
                    Pending Review
                  </span>
                )}
              </div>
              <p className="mt-2.5 text-xs text-slate-600 line-clamp-2">
                {c.description}
              </p>
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1">
                  <Briefcase className="h-3.5 w-3.5 text-[#464feb]" />
                  {c.jobCount} open roles
                </span>
                {c.avgRating && (
                  <span className="inline-flex items-center gap-1 font-semibold text-amber-600">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    {c.avgRating} ({c.reviewCount})
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>
    </MainLayout>
  );
}
