import React, { useEffect, useState } from "react";
import { DashboardLayout } from "../layouts/DashboardLayout";
import { apiRequest } from "../services/api";
import { EMPLOYER_NAV } from "../utils/navConfig";
import { BarChart3, Loader2 } from "lucide-react";

export function EmployerAnalyticsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest("/api/analytics/employer")
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <DashboardLayout title="Recruiter Analytics" navItems={EMPLOYER_NAV}>
        <div className="flex justify-center py-20">
          <Loader2 className="h-7 w-7 animate-spin text-[#464feb]" />
        </div>
      </DashboardLayout>
    );
  }

  const maxSkill = Math.max(1, ...(data?.topSkills || []).map((s) => s.count));
  const maxStage = Math.max(1, ...(data?.pipeline || []).map((p) => p.count));
  const maxBucket = Math.max(1, ...(data?.scoreBuckets || []).map((b) => b.count));

  return (
    <DashboardLayout
      title="Recruiter Analytics Dashboard"
      subtitle="Data-driven insights across candidate match scores, pipeline velocity, and talent supply."
      navItems={EMPLOYER_NAV}
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-semibold text-slate-500">Total Applications</p>
          <p className="mt-2 text-3xl font-extrabold text-slate-900">
            {data?.summary?.totalApplications ?? 0}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-semibold text-slate-500">Average Candidate Score</p>
          <p className="mt-2 text-3xl font-extrabold text-emerald-600">
            {data?.summary?.avgScore ?? 0}%
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-semibold text-slate-500">Top Candidate Skill</p>
          <p className="mt-2 text-2xl font-extrabold text-[#464feb]">
            {data?.summary?.topSkill || "React"}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-semibold text-slate-500">Scheduled Interviews</p>
          <p className="mt-2 text-3xl font-extrabold text-slate-900">
            {data?.summary?.scheduledInterviews ?? 0}
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2 mb-6">
        {/* Pipeline Funnel */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-[#464feb]" />
            Hiring Pipeline Funnel
          </h2>
          <div className="space-y-3">
            {(data?.pipeline || []).map((p) => (
              <div key={p.stage} className="space-y-1">
                <div className="flex justify-between text-xs font-medium">
                  <span className="text-slate-700">{p.stage.replace("_", " ")}</span>
                  <span className="font-bold text-slate-900">{p.count}</span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#464feb]"
                    style={{ width: `${(p.count / maxStage) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Candidate Skills */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-sm font-bold text-slate-900 mb-4">
            Top Skills Across Applicants
          </h2>
          <div className="space-y-3">
            {(data?.topSkills || []).map((s) => (
              <div key={s.skill} className="space-y-1">
                <div className="flex justify-between text-xs font-medium">
                  <span className="text-slate-700">{s.skill}</span>
                  <span className="font-bold text-slate-900">{s.count} candidates</span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-emerald-500"
                    style={{ width: `${(s.count / maxSkill) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Match Score Distribution */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-sm font-bold text-slate-900 mb-4">
            Match Score Distribution
          </h2>
          <div className="flex items-end gap-4 h-44 pt-4">
            {(data?.scoreBuckets || []).map((b) => (
              <div key={b.label} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                <span className="text-xs font-bold text-slate-900">{b.count}</span>
                <div
                  className="w-full rounded-t-xl bg-[#464feb]/85 min-h-2"
                  style={{ height: `${Math.max(8, (b.count / maxBucket) * 100)}%` }}
                />
                <span className="text-[11px] font-medium text-slate-600">{b.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Per-Job Breakdown */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-sm font-bold text-slate-900 mb-4">
            Performance by Job Posting
          </h2>
          <div className="space-y-2.5">
            {(data?.jobBreakdown || []).map((j) => (
              <div
                key={j.id}
                className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-4 py-3 text-xs"
              >
                <div>
                  <p className="font-bold text-slate-900">{j.title}</p>
                  <p className="text-slate-500">{j.applicants} applicants</p>
                </div>
                <span className="rounded-lg bg-white border border-slate-200 px-2.5 py-1 font-bold text-[#464feb]">
                  {j.avgMatch}% Avg Match
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
