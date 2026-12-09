import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { DashboardLayout } from "../layouts/DashboardLayout";
import { useAuth } from "../hooks/useAuth";
import { apiRequest } from "../services/api";
import { SEEKER_NAV } from "../utils/navConfig";
import {
  Bookmark,
  Briefcase,
  Calendar,
  ExternalLink,
  FileSearch,
  Sparkles,
} from "lucide-react";

export function SeekerDashboardPage() {
  const { user } = useAuth();
  const [apps, setApps] = useState([]);
  const [saved, setSaved] = useState([]);
  const [interviews, setInterviews] = useState([]);
  const [recs, setRecs] = useState([]);

  useEffect(() => {
    Promise.all([
      apiRequest("/api/applications?segment=CUSTOMER").catch(() => ({ applications: [] })),
      apiRequest("/api/jobs/saved/list").catch(() => ({ savedJobs: [] })),
      apiRequest("/api/interviews?segment=CUSTOMER").catch(() => ({ interviews: [] })),
      apiRequest("/api/recommendations/jobs").catch(() => ({ recommendations: [] })),
    ]).then(([a, s, i, r]) => {
      setApps(a.applications || []);
      setSaved(s.savedJobs || []);
      setInterviews(i.interviews || []);
      setRecs((r.recommendations || []).slice(0, 4));
    });
  }, []);

  const profile = user?.jobSeekerProfile;
  const checks = [
    Boolean(profile?.headline),
    (profile?.skills?.length || 0) >= 3,
    Boolean(profile?.atsScore),
    Boolean(profile?.educationDetails),
    Boolean(profile?.videoIntroUrl),
  ];
  const completion = Math.round(
    (checks.filter(Boolean).length / checks.length) * 100
  );

  return (
    <DashboardLayout
      title={`Welcome back, ${user?.name || "Job Seeker"}`}
      subtitle="Track applications, review personalized job recommendations, and boost your ATS score."
      navItems={SEEKER_NAV}
    >
      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <p className="text-xs font-semibold text-slate-500">
            Applications Submitted
          </p>
          <p className="mt-2 text-3xl font-extrabold text-slate-900">
            {apps.length}
          </p>
          <Link
            to="/seeker/applications"
            className="mt-2 inline-block text-xs font-semibold text-[#464feb] hover:underline"
          >
            View live tracker →
          </Link>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <p className="text-xs font-semibold text-slate-500">Jobs Saved</p>
          <p className="mt-2 text-3xl font-extrabold text-slate-900">
            {saved.length}
          </p>
          <Link
            to="/jobs"
            className="mt-2 inline-block text-xs font-semibold text-[#464feb] hover:underline"
          >
            Browse more jobs →
          </Link>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <p className="text-xs font-semibold text-slate-500">
            Interviews Scheduled
          </p>
          <p className="mt-2 text-3xl font-extrabold text-emerald-600">
            {interviews.filter((i) => i.status !== "CANCELLED").length}
          </p>
          <span className="mt-2 inline-block text-xs text-slate-500">
            {interviews[0]
              ? `Next: ${new Date(interviews[0].scheduledAt).toLocaleDateString()}`
              : "None upcoming"}
          </span>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <p className="text-xs font-semibold text-slate-500">
            Profile Completion &amp; ATS
          </p>
          <p className="mt-2 text-3xl font-extrabold text-[#464feb]">
            {completion}%
          </p>
          <div className="mt-2 h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full bg-[#464feb]"
              style={{ width: `${completion}%` }}
            />
          </div>
          {profile?.portfolioSlug && (
            <Link
              to={`/portfolio/${profile.portfolioSlug}`}
              className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-[#464feb] hover:underline"
            >
              Public Portfolio <ExternalLink className="h-3 w-3" />
            </Link>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Personalized Recommendations */}
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#464feb]" />
              Recommended For You
            </h2>
            <Link
              to="/jobs"
              className="text-xs font-semibold text-[#464feb] hover:underline"
            >
              Explore all →
            </Link>
          </div>
          <div className="space-y-3">
            {recs.map((job) => (
              <Link
                key={job.id}
                to={`/jobs/${job.id}`}
                className="flex items-center justify-between rounded-xl border border-slate-200 p-4 hover:border-[#464feb] transition-colors"
              >
                <div>
                  <p className="text-sm font-bold text-slate-900">{job.title}</p>
                  <p className="text-xs text-slate-500">
                    {job.companyName} · {job.location} ({job.workMode})
                  </p>
                </div>
                <span className="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-extrabold text-emerald-700">
                  {job.matchScore}% Match
                </span>
              </Link>
            ))}
          </div>
        </div>

        {/* Saved Jobs & Quick Actions */}
        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2 mb-3">
              <Bookmark className="h-4 w-4 text-[#464feb]" />
              Saved Jobs ({saved.length})
            </h2>
            {saved.length === 0 ? (
              <p className="text-xs text-slate-500">
                Bookmark jobs from the Job Directory to review them later.
              </p>
            ) : (
              <div className="space-y-2">
                {saved.map((s) => (
                  <Link
                    key={s.id}
                    to={`/jobs/${s.job.id}`}
                    className="block rounded-xl border border-slate-100 bg-slate-50 px-3.5 py-2.5 hover:bg-slate-100"
                  >
                    <p className="text-xs font-bold text-slate-900">
                      {s.job.title}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {s.job.company.name} · {s.job.location}
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-indigo-200 bg-indigo-50/60 p-5 space-y-2.5">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <FileSearch className="h-4 w-4 text-[#464feb]" />
              Current ATS Score: {profile?.atsScore ?? "Not analyzed"}
              {profile?.atsScore ? "%" : ""}
            </h3>
            <p className="text-xs text-slate-600">
              Practice mock interviews or generate your personalized career
              roadmap to fill missing skill gaps.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <Link
                to="/seeker/resume"
                className="rounded-lg bg-[#464feb] px-3 py-1.5 text-xs font-semibold text-white"
              >
                Analyze CV
              </Link>
              <Link
                to="/seeker/interview-practice"
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800"
              >
                AI Mock Interview
              </Link>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
