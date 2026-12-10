"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import {
  ArrowRight,
  Award,
  BarChart3,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  FileSearch,
  Layers,
  Loader2,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  UserCheck,
  Video,
} from "lucide-react";

export default function HomePage() {
  const router = useRouter();
  const [demoLoading, setDemoLoading] = useState<string | null>(null);

  async function quickDemoLogin(email: string, redirectTo: string) {
    setDemoLoading(email);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password: "Demo1234!" }),
      });
      if (res.ok) {
        router.push(redirectTo);
        router.refresh();
      }
    } finally {
      setDemoLoading(null);
    }
  }

  const platformPillars = [
    {
      metric: "4-Factor",
      label: "Weighted Match Engine",
      detail: "Skills (55%), Experience (20%), Education (15%), Certifications (10%)",
    },
    {
      metric: "0–100",
      label: "ATS Resume Diagnostics",
      detail: "Instant keyword extraction, gap analysis, and actionable score tuning",
    },
    {
      metric: "Fair Mode",
      label: "Bias-Reduced Screening",
      detail: "Optional anonymous candidate masking during initial recruiter review",
    },
    {
      metric: "6-Stage",
      label: "Live Hiring Telemetry",
      detail: "End-to-end milestone tracking from submission to offer & interview",
    },
  ];

  const features = [
    {
      icon: FileSearch,
      title: "AI CV Analysis & ATS Score",
      desc: "Instant 0–100 ATS score, missing keyword detection, and actionable resume upgrades before candidates apply.",
      badge: "Candidates",
    },
    {
      icon: Award,
      title: "Automated Candidate Ranking",
      desc: "Ranks applicants by weighted Skills, Experience, Education, and Certifications with transparent score breakdowns.",
      badge: "Employers",
    },
    {
      icon: TrendingUp,
      title: "Real-Time Application Tracker",
      desc: "Package-delivery-style progress timeline from Submitted and Viewed to Shortlisted and Interview Scheduled.",
      badge: "Real-Time",
    },
    {
      icon: Calendar,
      title: "Built-In Interview Scheduler",
      desc: "Select date, duration, and Google Meet, Zoom, or Teams links with automated candidate alerts and email previews.",
      badge: "Scheduling",
    },
    {
      icon: Sparkles,
      title: "Personalized Job Matching",
      desc: "Live % Match scores and Skill Gap breakdowns showing candidates exactly which skills match or need growth.",
      badge: "AI Matching",
    },
    {
      icon: Video,
      title: "60-Second Video Introductions",
      desc: "Built-in webcam pitch recorder right inside the candidate profile so recruiters meet talent prior to live calls.",
      badge: "Modern Hiring",
    },
    {
      icon: BarChart3,
      title: "Recruiter Analytics Suite",
      desc: "Monitor application velocity, average match scores, top candidate skills, and hiring funnel conversion.",
      badge: "Enterprise",
    },
    {
      icon: ShieldCheck,
      title: "Verified Employers & Fair Mode",
      desc: "Verified organization badges and optional anonymous applicant review reduce bias and elevate platform trust.",
      badge: "Trust & Safety",
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <main className="flex-1">
        {/* Executive Hero */}
        <section className="relative overflow-hidden border-b border-slate-200 bg-white">
          <div className="absolute inset-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:24px_24px] opacity-35" />
          <div className="absolute -top-24 right-0 h-96 w-96 rounded-full bg-indigo-50/80 blur-3xl pointer-events-none" />

          <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
            <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-7 space-y-6">
                <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-900 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-white shadow-xs">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  Enterprise Talent Intelligence Platform
                </div>

                <h1 className="text-4xl font-extrabold tracking-tight text-slate-950 sm:text-5xl lg:text-[52px] lg:leading-[1.08]">
                  Precision hiring for{" "}
                  <span className="text-indigo-700">high-trust teams.</span>
                </h1>

                <p className="max-w-2xl text-base sm:text-lg text-slate-600 leading-relaxed">
                  TalentBridge unifies{" "}
                  <strong className="font-semibold text-slate-900">AI ATS CV Scoring</strong>,{" "}
                  <strong className="font-semibold text-slate-900">Automated Candidate Ranking</strong>,{" "}
                  <strong className="font-semibold text-slate-900">60-Second Video Intros</strong>, and{" "}
                  <strong className="font-semibold text-slate-900">Built-In Interview Scheduling</strong>{" "}
                  into one measurable, bias-aware hiring ecosystem.
                </p>

                <div className="flex flex-wrap gap-3 pt-1">
                  <Link
                    href="/jobs"
                    className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 transition-colors"
                  >
                    <Briefcase className="h-4 w-4" />
                    Explore Open Roles
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/candidate/ats"
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 hover:border-slate-400 hover:bg-slate-50 transition-colors"
                  >
                    <FileSearch className="h-4 w-4 text-indigo-700" />
                    Run ATS CV Analyzer
                  </Link>
                </div>

                {/* Executive Sandbox Access */}
                <div className="mt-6 rounded-2xl border border-slate-200/90 bg-slate-50/90 p-4 sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-500">
                      Live Interactive Sandbox · 1-Click Role Access
                    </p>
                    <span className="text-[11px] font-medium text-slate-500">
                      Instant pre-seeded workspace
                    </span>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <button
                      type="button"
                      disabled={demoLoading !== null}
                      onClick={() => quickDemoLogin("salome@talentbridge.dev", "/jobs")}
                      className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 text-left shadow-xs hover:border-indigo-600 hover:ring-2 hover:ring-indigo-600/10 transition-all disabled:opacity-60"
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-700">
                          {demoLoading === "salome@talentbridge.dev" ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <UserCheck className="h-4 w-4" />
                          )}
                        </div>
                        <div>
                          <div className="text-xs font-bold text-slate-900">
                            Candidate Portal
                          </div>
                          <div className="text-[11px] text-slate-500">
                            Salome Adeyemi · Jobs &amp; ATS
                          </div>
                        </div>
                      </div>
                      <ArrowRight className="h-4 w-4 text-slate-400" />
                    </button>

                    <button
                      type="button"
                      disabled={demoLoading !== null}
                      onClick={() =>
                        quickDemoLogin("employer@technova.io", "/employer/dashboard")
                      }
                      className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 text-left shadow-xs hover:border-emerald-600 hover:ring-2 hover:ring-emerald-600/10 transition-all disabled:opacity-60"
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                          {demoLoading === "employer@technova.io" ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Building2 className="h-4 w-4" />
                          )}
                        </div>
                        <div>
                          <div className="text-xs font-bold text-slate-900">
                            Employer Portal
                          </div>
                          <div className="text-[11px] text-slate-500">
                            TechNova Labs · Ranking &amp; Analytics
                          </div>
                        </div>
                      </div>
                      <ArrowRight className="h-4 w-4 text-slate-400" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Right Executive Product & Brand Showcase */}
              <div className="lg:col-span-5">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xl shadow-slate-900/5">
                  {/* Executive Lead / Brand Identity Header */}
                  <div className="flex items-center gap-3.5 pb-4 border-b border-slate-100">
                    <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl ring-1 ring-slate-900/10 shadow-xs">
                      <Image
                        src="/brand-logo.jpg"
                        alt="TalentBridge Executive Portal"
                        width={56}
                        height={56}
                        className="h-full w-full object-cover object-[center_18%] scale-125"
                        priority
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-[10px] font-bold uppercase tracking-[0.12em] text-indigo-700">
                        Live Match Intelligence
                      </div>
                      <h3 className="text-sm sm:text-base font-bold text-slate-950 truncate">
                        Senior Frontend Engineer
                      </h3>
                      <p className="text-xs text-slate-500">
                        TechNova Labs · Weighted AI Shortlist
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 border border-emerald-200 tabular-nums">
                      96% Match
                    </span>
                  </div>

                  <div className="mt-4 space-y-3.5">
                    {/* Ranked Applicants Preview */}
                    <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-200/70">
                      <div className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-2.5">
                        <span>Automated Applicant Leaderboard</span>
                        <span className="text-indigo-700">Top 3 Ranked</span>
                      </div>
                      <div className="space-y-2 text-xs">
                        <div className="flex items-center justify-between rounded-lg bg-white px-3 py-2 border border-slate-200/80">
                          <span className="font-semibold text-slate-900">
                            #1 John Doe · 5 yrs
                          </span>
                          <span className="font-bold text-emerald-600 tabular-nums">96%</span>
                        </div>
                        <div className="flex items-center justify-between rounded-lg bg-white px-3 py-2 border border-slate-200/80">
                          <span className="font-semibold text-slate-900">
                            #2 Salome Adeyemi · 3 yrs
                          </span>
                          <span className="font-bold text-indigo-700 tabular-nums">88%</span>
                        </div>
                        <div className="flex items-center justify-between rounded-lg bg-white px-3 py-2 border border-slate-200/80">
                          <span className="font-semibold text-slate-900">
                            #3 Jane Smith · 2 yrs
                          </span>
                          <span className="font-bold text-amber-600 tabular-nums">74%</span>
                        </div>
                      </div>
                    </div>

                    {/* Scoring Breakdown & Live Tracker */}
                    <div className="grid grid-cols-2 gap-3">
                      <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-200/70">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                          Scoring Weights
                        </p>
                        <div className="space-y-1.5 text-[11px]">
                          {[
                            ["Skills Fit", "55%"],
                            ["Experience", "20%"],
                            ["Education", "15%"],
                            ["Certifications", "10%"],
                          ].map(([k, v]) => (
                            <div key={k} className="flex justify-between text-slate-700">
                              <span>{k}</span>
                              <strong className="text-slate-950 tabular-nums">{v}</strong>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-200/70">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                          Live Pipeline
                        </p>
                        <div className="space-y-1.5 text-[11px] text-slate-700">
                          <div className="flex items-center gap-1.5 text-emerald-700 font-medium">
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                            Submitted
                          </div>
                          <div className="flex items-center gap-1.5 text-emerald-700 font-medium">
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                            Viewed
                          </div>
                          <div className="flex items-center gap-1.5 text-emerald-700 font-medium">
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                            Shortlisted
                          </div>
                          <div className="flex items-center gap-1.5 text-indigo-700 font-semibold">
                            <Calendar className="h-3.5 w-3.5 shrink-0" />
                            Interview Set
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Dark Executive Architecture & Investor Value Strip */}
        <section className="bg-slate-950 text-white border-b border-slate-800">
          <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {platformPillars.map((item) => (
                <div
                  key={item.label}
                  className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5"
                >
                  <div className="text-2xl font-extrabold tracking-tight text-indigo-400">
                    {item.metric}
                  </div>
                  <div className="mt-1 text-sm font-bold text-white">{item.label}</div>
                  <p className="mt-1.5 text-xs text-slate-400 leading-relaxed">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Dual-Sided Workflow Split */}
        <section className="mx-auto max-w-7xl px-4 pt-14 pb-6 sm:px-6 lg:px-8">
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-7 shadow-xs">
              <div className="flex items-center justify-between mb-4">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">
                  <UserCheck className="h-3.5 w-3.5" /> For Candidates
                </span>
                <Link
                  href="/candidate/ats"
                  className="text-xs font-semibold text-indigo-700 hover:underline"
                >
                  Open ATS Analyzer →
                </Link>
              </div>
              <h2 className="text-xl font-bold text-slate-950">
                Data-backed career readiness before every application
              </h2>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Candidates benchmark resumes against target roles, uncover missing keywords, record 60-second webcam introductions, and follow live stage updates.
              </p>
              <div className="mt-4 grid grid-cols-2 gap-2.5 text-xs text-slate-700">
                <div className="rounded-xl bg-slate-50 border border-slate-200/80 px-3 py-2 font-medium">
                  ✓ 0–100 ATS Resume Score
                </div>
                <div className="rounded-xl bg-slate-50 border border-slate-200/80 px-3 py-2 font-medium">
                  ✓ Skill Gap Recommendations
                </div>
                <div className="rounded-xl bg-slate-50 border border-slate-200/80 px-3 py-2 font-medium">
                  ✓ 60s Video Introductions
                </div>
                <div className="rounded-xl bg-slate-50 border border-slate-200/80 px-3 py-2 font-medium">
                  ✓ Anonymous Fair Mode
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-7 shadow-xs">
              <div className="flex items-center justify-between mb-4">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                  <Layers className="h-3.5 w-3.5" /> For Hiring Teams
                </span>
                <Link
                  href="/employer/dashboard"
                  className="text-xs font-semibold text-emerald-700 hover:underline"
                >
                  Open Employer Hub →
                </Link>
              </div>
              <h2 className="text-xl font-bold text-slate-950">
                Ranked shortlists, funnel analytics, and instant scheduling
              </h2>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Employers publish structured roles, review automatically scored applicants, watch candidate pitches, inspect pipeline metrics, and schedule interviews in one click.
              </p>
              <div className="mt-4 grid grid-cols-2 gap-2.5 text-xs text-slate-700">
                <div className="rounded-xl bg-slate-50 border border-slate-200/80 px-3 py-2 font-medium">
                  ✓ Auto-Ranked Applicants
                </div>
                <div className="rounded-xl bg-slate-50 border border-slate-200/80 px-3 py-2 font-medium">
                  ✓ Funnel &amp; Skill Analytics
                </div>
                <div className="rounded-xl bg-slate-50 border border-slate-200/80 px-3 py-2 font-medium">
                  ✓ Built-In Meet/Zoom Links
                </div>
                <div className="rounded-xl bg-slate-50 border border-slate-200/80 px-3 py-2 font-medium">
                  ✓ Automated Candidate Alerts
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Feature Grid */}
        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-950">
              Built for Both Sides of Modern Hiring
            </h2>
            <p className="mt-2 text-sm sm:text-base text-slate-600">
              Every core recruitment workflow paired with deterministic scoring, fair screening, and real-time transparency.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((f) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.title}
                  className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs hover:border-indigo-200 hover:shadow-md transition-all"
                >
                  <div className="flex items-center justify-between mb-3.5">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                      {f.badge}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-950">{f.title}</h3>
                  <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                    {f.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="relative h-8 w-8 overflow-hidden rounded-lg ring-1 ring-slate-900/10">
              <Image
                src="/brand-logo.jpg"
                alt="TalentBridge"
                width={32}
                height={32}
                className="h-full w-full object-cover object-[center_20%] scale-125"
              />
            </div>
            <div className="text-xs text-slate-600">
              <strong className="text-slate-900">TalentBridge</strong> — AI-Powered Recruitment &amp; Career Ecosystem
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-slate-500">
            <Link href="/jobs" className="hover:text-slate-900">
              Browse Jobs
            </Link>
            <Link href="/candidate/ats" className="hover:text-slate-900">
              ATS Analyzer
            </Link>
            <Link href="/employer/dashboard" className="hover:text-slate-900">
              Employer Hub
            </Link>
            <Link href="/login" className="hover:text-slate-900">
              Sign In
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
