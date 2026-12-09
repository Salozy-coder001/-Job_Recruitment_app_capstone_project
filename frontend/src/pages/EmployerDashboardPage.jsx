import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { DashboardLayout } from "../layouts/DashboardLayout";
import { useAuth } from "../hooks/useAuth";
import { apiRequest } from "../services/api";
import { EMPLOYER_NAV } from "../utils/navConfig";
import { Award, Calendar, ShieldCheck, Users } from "lucide-react";

export function EmployerDashboardPage() {
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState(null);
  const [topApps, setTopApps] = useState([]);

  useEffect(() => {
    Promise.all([
      apiRequest("/api/analytics/employer").catch(() => null),
      apiRequest("/api/applications?segment=VENDOR").catch(() => ({ applications: [] })),
    ]).then(([an, ap]) => {
      setAnalytics(an);
      setTopApps((ap.applications || []).slice(0, 5));
    });
  }, []);

  const summary = analytics?.summary || {};
  const company = user?.companyProfile;

  return (
    <DashboardLayout
      title={company ? `${company.name} · Employer Hub` : "Employer Dashboard"}
      subtitle="Review AI-ranked applicants, schedule interviews, and monitor recruitment analytics."
      navItems={EMPLOYER_NAV}
    >
      {company && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-3.5">
          <div className="flex items-center gap-2.5 text-xs">
            <span className="font-bold text-slate-900">{company.name}</span>
            <span className="text-slate-500">· {company.industry}</span>
            {company.verificationStatus === "VERIFIED" ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 font-semibold text-emerald-700">
                <ShieldCheck className="h-3.5 w-3.5" />
                Verified Employer
              </span>
            ) : (
              <span className="rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 font-semibold text-amber-700">
                Verification: {company.verificationStatus}
              </span>
            )}
          </div>
          <Link
            to="/employer/jobs"
            className="rounded-xl bg-[#464feb] px-4 py-2 text-xs font-semibold text-white hover:bg-[#3840d6]"
          >
            + Post / Manage Jobs
          </Link>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <p className="text-xs font-semibold text-slate-500">Total Jobs</p>
          <p className="mt-2 text-3xl font-extrabold text-slate-900">
            {summary.totalJobs ?? 0}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {summary.openJobs ?? 0} open roles
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <p className="text-xs font-semibold text-slate-500">
            Applications Received
          </p>
          <p className="mt-2 text-3xl font-extrabold text-[#464feb]">
            {summary.totalApplications ?? 0}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Avg Match: {summary.avgScore ?? 0}%
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <p className="text-xs font-semibold text-slate-500">Pending Reviews</p>
          <p className="mt-2 text-3xl font-extrabold text-amber-600">
            {summary.pendingReviews ?? 0}
          </p>
          <Link
            to="/employer/applicants"
            className="mt-1 inline-block text-xs font-semibold text-[#464feb] hover:underline"
          >
            Review applicants →
          </Link>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <p className="text-xs font-semibold text-slate-500">
            Scheduled Interviews
          </p>
          <p className="mt-2 text-3xl font-extrabold text-emerald-600">
            {summary.scheduledInterviews ?? 0}
          </p>
          <Link
            to="/employer/interviews"
            className="mt-1 inline-block text-xs font-semibold text-[#464feb] hover:underline"
          >
            Open schedule →
          </Link>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Award className="h-4 w-4 text-[#464feb]" />
            Top AI-Ranked Candidates
          </h2>
          <Link
            to="/employer/applicants"
            className="text-xs font-semibold text-[#464feb] hover:underline"
          >
            View full ranking &amp; schedule →
          </Link>
        </div>

        {topApps.length === 0 ? (
          <p className="text-sm text-slate-500 py-6 text-center">
            No applicants yet. Post a job to start receiving ranked candidates.
          </p>
        ) : (
          <div className="space-y-3">
            {topApps.map((a, idx) => (
              <div
                key={a.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-4"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#464feb]/10 text-xs font-extrabold text-[#464feb]">
                    #{idx + 1}
                  </span>
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      {a.candidate.displayName}
                    </p>
                    <p className="text-xs text-slate-500">
                      {a.jobTitle} · {a.candidate.experienceYears} yrs exp · Status:{" "}
                      <span className="font-semibold text-slate-700">
                        {a.status}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-extrabold text-emerald-700">
                    {a.matchScore}% Match
                  </span>
                  <Link
                    to="/employer/applicants"
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <Users className="h-3.5 w-3.5" />
                    Inspect
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
