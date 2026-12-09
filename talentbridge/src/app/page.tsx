"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import {
  ArrowRight,
  Award,
  BarChart3,
  Briefcase,
  Calendar,
  CheckCircle2,
  FileSearch,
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

  const features = [
    {
      icon: FileSearch,
      title: "AI CV Analysis & ATS Score",
      desc: "Instant 0–100 ATS score, missing keyword detection, and actionable resume upgrades before you apply.",
      badge: "Candidates",
    },
    {
      icon: Award,
      title: "Automated Candidate Ranking",
      desc: "Ranks applicants by weighted Skills, Experience, Education, and Certifications—plus optional Anonymous Fair Mode.",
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
      desc: "Pick date, time, and Google Meet or Zoom link with automatic dashboard alerts and email previews.",
      badge: "Scheduling",
    },
    {
      icon: Sparkles,
      title: "Personalized Job Recommendations",
      desc: "Live % Match scores and Skill Gap breakdowns showing exactly which skills you match or need next.",
      badge: "AI Matching",
    },
    {
      icon: Video,
      title: "60-Second Video Introductions",
      desc: "Record a crisp 60-second webcam pitch right in your profile so recruiters meet you before scheduling.",
      badge: "Modern Hiring",
    },
    {
      icon: BarChart3,
      title: "Recruiter Analytics Dashboard",
      desc: "Track application velocity, average match scores, top candidate skills, and pipeline conversion funnels.",
      badge: "Enterprise",
    },
    {
      icon: ShieldCheck,
      title: "Verified Employers & Fair Screening",
      desc: "Verified company badges and anonymous candidate mode reduce bias and increase platform trust.",
      badge: "Trust & Safety",
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden border-b border-slate-200 bg-white">
          <div className="absolute inset-0 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:20px_20px] opacity-40" />
          <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
            <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-7 space-y-6">
                <div className="inline-flex items-center gap-2 rounded-full border border-[#464feb]/20 bg-[#464feb]/5 px-3.5 py-1.5 text-xs font-semibold text-[#464feb]">
                  <Sparkles className="h-3.5 w-3.5" />
                  TalentBridge AI Career & Recruitment Ecosystem
                </div>

                <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-[54px] lg:leading-[1.1]">
                  Hire smarter. Get hired faster.{" "}
                  <span className="text-[#464feb]">Beyond a job board.</span>
                </h1>

                <p className="max-w-2xl text-lg text-slate-600 leading-relaxed">
                  TalentBridge combines{" "}
                  <strong className="font-semibold text-slate-900">
                    AI ATS CV Scoring
                  </strong>
                  ,{" "}
                  <strong className="font-semibold text-slate-900">
                    Candidate Ranking
                  </strong>
                  ,{" "}
                  <strong className="font-semibold text-slate-900">
                    Real-Time Application Tracking
                  </strong>
                  ,{" "}
                  <strong className="font-semibold text-slate-900">
                    60s Video Intros
                  </strong>
                  , and{" "}
                  <strong className="font-semibold text-slate-900">
                    Built-In Interview Scheduling
                  </strong>{" "}
                  into one startup-ready platform.
                </p>

                <div className="flex flex-wrap gap-3 pt-2">
                  <Link
                    href="/jobs"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#464feb] px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#3840d6] transition-colors"
                  >
                    <Briefcase className="h-4 w-4" />
                    Explore Recommended Jobs
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/candidate/ats"
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-colors"
                  >
                    <FileSearch className="h-4 w-4 text-[#464feb]" />
                    Check Your ATS Score
                  </Link>
                </div>

                {/* 1-Click Judge / Demo Launchpad */}
                <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50/90 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
                    Instant 1-Click Capstone Demo Access
                  </p>
                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      disabled={demoLoading !== null}
                      onClick={() =>
                        quickDemoLogin("salome@talentbridge.dev", "/jobs")
                      }
                      className="inline-flex items-center gap-2 rounded-xl border border-indigo-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-800 shadow-xs hover:border-[#464feb] hover:text-[#464feb] transition-all disabled:opacity-60"
                    >
                      {demoLoading === "salome@talentbridge.dev" ? (
                        <Loader2 className="h-4 w-4 animate-spin text-[#464feb]" />
                      ) : (
                        <UserCheck className="h-4 w-4 text-[#464feb]" />
                      )}
                      Enter as Candidate (Salome Adeyemi)
                    </button>

                    <button
                      type="button"
                      disabled={demoLoading !== null}
                      onClick={() =>
                        quickDemoLogin(
                          "employer@technova.io",
                          "/employer/dashboard"
                        )
                      }
                      className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-800 shadow-xs hover:border-emerald-600 hover:text-emerald-700 transition-all disabled:opacity-60"
                    >
                      {demoLoading === "employer@technova.io" ? (
                        <Loader2 className="h-4 w-4 animate-spin text-emerald-600" />
                      ) : (
                        <BarChart3 className="h-4 w-4 text-emerald-600" />
                      )}
                      Enter as Employer (TechNova Labs)
                    </button>
                  </div>
                </div>
              </div>

              {/* Right Preview Card */}
              <div className="lg:col-span-5">
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#464feb]">
                        Live Match Intelligence
                      </p>
                      <h3 className="text-base font-bold text-slate-900">
                        Senior Frontend Engineer
                      </h3>
                    </div>
                    <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 border border-emerald-200">
                      96% Match
                    </span>
                  </div>

                  <div className="mt-4 space-y-3">
                    <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-100">
                      <div className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-2">
                        <span>AI Candidate Ranking</span>
                        <span className="text-[#464feb]">Top 3 Applicants</span>
                      </div>
                      <div className="space-y-2 text-xs">
                        <div className="flex items-center justify-between rounded-lg bg-white px-3 py-2 border border-slate-200">
                          <span className="font-semibold text-slate-900">
                            #1 John Doe
                          </span>
                          <span className="font-bold text-emerald-600">96%</span>
                        </div>
                        <div className="flex items-center justify-between rounded-lg bg-white px-3 py-2 border border-slate-200">
                          <span className="font-semibold text-slate-900">
                            #2 Salome Adeyemi
                          </span>
                          <span className="font-bold text-[#464feb]">88%</span>
                        </div>
                        <div className="flex items-center justify-between rounded-lg bg-white px-3 py-2 border border-slate-200">
                          <span className="font-semibold text-slate-900">
                            #3 Jane Smith
                          </span>
                          <span className="font-bold text-amber-600">74%</span>
                        </div>
                      </div>
                    </div>

                    <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-100">
                      <p className="text-xs font-semibold text-slate-700 mb-2">
                        Real-Time Application Tracker
                      </p>
                      <div className="space-y-1.5 text-xs text-slate-700">
                        <div className="flex items-center gap-2 text-emerald-700 font-medium">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Application Submitted ✓
                        </div>
                        <div className="flex items-center gap-2 text-emerald-700 font-medium">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Viewed by Employer ✓
                        </div>
                        <div className="flex items-center gap-2 text-emerald-700 font-medium">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Shortlisted ✓
                        </div>
                        <div className="flex items-center gap-2 text-[#464feb] font-semibold">
                          <Calendar className="h-3.5 w-3.5" />
                          Interview Scheduled — Google Meet ✓
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Feature Grid */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
              Built for Both Sides of Modern Hiring
            </h2>
            <p className="mt-2 text-sm sm:text-base text-slate-600">
              Every core recruitment workflow paired with AI-assisted scoring,
              fair screening, and real-time transparency.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((f) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.title}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs hover:shadow-md transition-shadow"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#464feb]/10 text-[#464feb]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                      {f.badge}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900">{f.title}</h3>
                  <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                    {f.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500">
        TalentBridge — AI-Powered Recruitment & Career Ecosystem Capstone Platform
      </footer>
    </div>
  );
}
