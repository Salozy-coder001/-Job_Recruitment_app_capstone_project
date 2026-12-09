"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Award, BarChart3, Briefcase, Calendar, Loader2, Sparkles, Users } from "lucide-react";

interface AnalyticsData {
  summary: {
    totalJobs: number;
    openJobs: number;
    totalApplications: number;
    applicationsThisWeek: number;
    avgScore: number;
    scheduledInterviews: number;
    topSkill: string;
  };
  topSkills: { skill: string; count: number }[];
  pipeline: { stage: string; count: number }[];
  scoreBuckets: { label: string; count: number }[];
  jobBreakdown: { id: string; title: string; applicants: number; avgMatch: number }[];
}

export default function EmployerAnalyticsPage() {
  const router = useRouter();
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetch("/api/analytics")
      .then(async (res) => {
        if (!active) return;
        if (res.status === 401) {
          router.push("/login");
          return;
        }
        if (res.ok) {
          const json = await res.json();
          setData(json);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [router]);

  const maxSkill = Math.max(1, ...(data?.topSkills.map((s) => s.count) || [1]));
  const maxStage = Math.max(1, ...(data?.pipeline.map((p) => p.count) || [1]));

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-8">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#464feb]/10 px-3 py-1 text-xs font-semibold text-[#464feb] mb-2">
              <BarChart3 className="h-3.5 w-3.5" />
              Recruiter Intelligence
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
              Hiring Funnel & Candidate Analytics
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Monitor match score distributions, pipeline velocity, and top candidate skills.
            </p>
          </div>
          <Link
            href="/employer/dashboard"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Back to Ranked Candidates
          </Link>
        </div>

        {loading || !data ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
            <Loader2 className="h-6 w-6 animate-spin text-[#464feb] mx-auto mb-2" />
            Loading analytics...
          </div>
        ) : (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                  <span>ACTIVE / TOTAL JOBS</span>
                  <Briefcase className="h-4 w-4 text-[#464feb]" />
                </div>
                <div className="mt-2 text-2xl font-extrabold text-slate-900">
                  {data.summary.openJobs} / {data.summary.totalJobs}
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                  <span>TOTAL APPLICATIONS</span>
                  <Users className="h-4 w-4 text-emerald-600" />
                </div>
                <div className="mt-2 text-2xl font-extrabold text-slate-900">
                  {data.summary.totalApplications}
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  +{data.summary.applicationsThisWeek} in last 7 days
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                  <span>AVG AI MATCH SCORE</span>
                  <Award className="h-4 w-4 text-amber-500" />
                </div>
                <div className="mt-2 text-2xl font-extrabold text-[#464feb]">
                  {data.summary.avgScore}%
                </div>
                <p className="text-xs text-slate-500 mt-1">Top skill: {data.summary.topSkill}</p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                  <span>INTERVIEWS SCHEDULED</span>
                  <Calendar className="h-4 w-4 text-violet-600" />
                </div>
                <div className="mt-2 text-2xl font-extrabold text-slate-900">
                  {data.summary.scheduledInterviews}
                </div>
              </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <h2 className="text-sm font-bold text-slate-900 mb-4">Hiring Pipeline Funnel</h2>
                <div className="space-y-3">
                  {data.pipeline.map((item) => (
                    <div key={item.stage}>
                      <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                        <span>{item.stage.replace(/_/g, " ")}</span>
                        <span>{item.count}</span>
                      </div>
                      <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#464feb]"
                          style={{ width: `${Math.round((item.count / maxStage) * 100)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <h2 className="text-sm font-bold text-slate-900 mb-4">Top Candidate Skills</h2>
                <div className="space-y-3">
                  {data.topSkills.map((item) => (
                    <div key={item.skill}>
                      <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                        <span>{item.skill}</span>
                        <span>{item.count} candidates</span>
                      </div>
                      <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-emerald-500"
                          style={{ width: `${Math.round((item.count / maxSkill) * 100)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <h2 className="text-sm font-bold text-slate-900 mb-4">Match Score Distribution</h2>
                <div className="grid grid-cols-2 gap-3">
                  {data.scoreBuckets.map((b) => (
                    <div key={b.label} className="rounded-xl bg-slate-50 border border-slate-200 p-3">
                      <div className="text-xs font-semibold text-slate-500">{b.label}</div>
                      <div className="text-xl font-extrabold text-slate-900 mt-1">{b.count}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <h2 className="text-sm font-bold text-slate-900 mb-4">Performance by Role</h2>
                <div className="space-y-2.5">
                  {data.jobBreakdown.map((job) => (
                    <div
                      key={job.id}
                      className="flex items-center justify-between rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-xs"
                    >
                      <div>
                        <div className="font-bold text-slate-900">{job.title}</div>
                        <div className="text-slate-500">{job.applicants} applicants</div>
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-1 font-bold text-[#464feb]">
                        <Sparkles className="h-3 w-3" /> {job.avgMatch}% avg
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
