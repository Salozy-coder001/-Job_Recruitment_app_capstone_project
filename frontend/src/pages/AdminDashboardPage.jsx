import React, { useEffect, useState } from "react";
import { DashboardLayout } from "../layouts/DashboardLayout";
import { apiRequest } from "../services/api";
import {
  BarChart3,
  Briefcase,
  Building2,
  CheckCircle2,
  Loader2,
  ShieldAlert,
  ShieldCheck,
  Users,
  XCircle,
} from "lucide-react";

export function AdminDashboardPage() {
  const [tab, setTab] = useState("analytics");
  const [analytics, setAnalytics] = useState(null);
  const [users, setUsers] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  async function loadAll() {
    setLoading(true);
    setError(null);
    try {
      const [an, u, c, j] = await Promise.all([
        apiRequest("/api/analytics/admin"),
        apiRequest("/api/users"),
        apiRequest("/api/companies"),
        apiRequest("/api/jobs?includeAll=true"),
      ]);
      setAnalytics(an);
      setUsers(u.users || []);
      setCompanies(c.companies || []);
      setJobs(j.jobs || []);
    } catch (err) {
      setError(err.message || "Failed to load admin data.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function toggleUserStatus(u) {
    setError(null);
    const next = u.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE";
    try {
      await apiRequest(`/api/users/${u.id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: next }),
      });
      setUsers((prev) =>
        prev.map((x) => (x.id === u.id ? { ...x, status: next } : x))
      );
    } catch (err) {
      setError(err.message || "Failed to update user status.");
    }
  }

  async function verifyCompany(companyId, status) {
    setError(null);
    try {
      await apiRequest(`/api/companies/${companyId}/verify`, {
        method: "PATCH",
        body: JSON.stringify({ verificationStatus: status }),
      });
      setCompanies((prev) =>
        prev.map((c) =>
          c.id === companyId ? { ...c, verificationStatus: status } : c
        )
      );
    } catch (err) {
      setError(err.message || "Failed to update company verification.");
    }
  }

  async function moderateJob(jobId, status) {
    setError(null);
    try {
      await apiRequest(`/api/jobs/${jobId}/moderate`, {
        method: "PATCH",
        body: JSON.stringify({ moderationStatus: status }),
      });
      setJobs((prev) =>
        prev.map((j) =>
          j.id === jobId ? { ...j, moderationStatus: status } : j
        )
      );
    } catch (err) {
      setError(err.message || "Failed to moderate job.");
    }
  }

  const tabs = [
    { id: "analytics", label: "System Analytics", icon: BarChart3 },
    { id: "companies", label: "Company Verification", icon: Building2 },
    { id: "users", label: "User Management", icon: Users },
    { id: "jobs", label: "Job Moderation", icon: Briefcase },
  ];

  return (
    <DashboardLayout
      title="Platform Admin Console"
      subtitle="Verify employers, moderate job postings, manage accounts, and track platform analytics."
    >
      <div className="tb-nav-scroller mb-6 flex flex-wrap gap-2 rounded-2xl border border-slate-200 bg-white p-2">
        {tabs.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
                tab === t.id
                  ? "bg-[#464feb] text-white"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <Icon className="h-4 w-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {error && (
        <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="h-7 w-7 animate-spin text-[#464feb]" />
        </div>
      ) : (
        <>
          {tab === "analytics" && analytics && (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-2xl border border-slate-200 bg-white p-5">
                  <p className="text-xs font-semibold text-slate-500">Total Users</p>
                  <p className="mt-2 text-3xl font-extrabold text-slate-900">
                    {analytics.summary.totalUsers}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    {analytics.summary.jobSeekers} Seekers ·{" "}
                    {analytics.summary.employers} Employers
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-5">
                  <p className="text-xs font-semibold text-slate-500">Active Jobs</p>
                  <p className="mt-2 text-3xl font-extrabold text-[#464feb]">
                    {analytics.summary.activeJobs}
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-5">
                  <p className="text-xs font-semibold text-slate-500">
                    Pending Verifications
                  </p>
                  <p className="mt-2 text-3xl font-extrabold text-amber-600">
                    {analytics.summary.pendingVerifications}
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-5">
                  <p className="text-xs font-semibold text-slate-500">
                    Total Applications
                  </p>
                  <p className="mt-2 text-3xl font-extrabold text-emerald-600">
                    {analytics.summary.totalApplications}
                  </p>
                </div>
              </div>

              <div className="grid gap-6 lg:grid-cols-2">
                {/* 1. Users Growth */}
                <div className="rounded-2xl border border-slate-200 bg-white p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-bold text-slate-900">
                      Users Growth
                    </h3>
                    <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-full px-2.5 py-0.5">
                      Monthly Signups
                    </span>
                  </div>
                  {(() => {
                    const maxUsers = Math.max(
                      1,
                      ...analytics.monthlySeries.map((m) => m.users || 0)
                    );
                    return (
                      <div className="flex items-end gap-4 h-44 pt-4">
                        {analytics.monthlySeries.map((m) => (
                          <div
                            key={m.month}
                            className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end"
                          >
                            <span className="text-[11px] font-bold text-emerald-700">
                              {m.users}
                            </span>
                            <div className="w-full flex items-end h-full">
                              <div
                                className="w-full rounded-t-lg bg-emerald-500 transition-all"
                                style={{
                                  height: `${Math.max(12, Math.round((m.users / maxUsers) * 100))}%`,
                                }}
                                title={`${m.month}: ${m.users} users`}
                              />
                            </div>
                            <span className="text-xs font-semibold text-slate-600">
                              {m.month}
                            </span>
                          </div>
                        ))}
                      </div>
                    );
                  })()}
                </div>

                {/* 2. Applications Per Month */}
                <div className="rounded-2xl border border-slate-200 bg-white p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-bold text-slate-900">
                      Applications Per Month
                    </h3>
                    <span className="text-[11px] font-semibold text-[#464feb] bg-indigo-50 border border-indigo-200 rounded-full px-2.5 py-0.5">
                      Pipeline Volume
                    </span>
                  </div>
                  {(() => {
                    const maxApps = Math.max(
                      1,
                      ...analytics.monthlySeries.map((m) => m.applications || 0)
                    );
                    return (
                      <div className="flex items-end gap-4 h-44 pt-4">
                        {analytics.monthlySeries.map((m) => (
                          <div
                            key={m.month}
                            className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end"
                          >
                            <span className="text-[11px] font-bold text-[#464feb]">
                              {m.applications}
                            </span>
                            <div className="w-full flex items-end h-full">
                              <div
                                className="w-full rounded-t-lg bg-[#464feb] transition-all"
                                style={{
                                  height: `${Math.max(12, Math.round((m.applications / maxApps) * 100))}%`,
                                }}
                                title={`${m.month}: ${m.applications} applications`}
                              />
                            </div>
                            <span className="text-xs font-semibold text-slate-600">
                              {m.month}
                            </span>
                          </div>
                        ))}
                      </div>
                    );
                  })()}
                </div>

                {/* 3. Top Industries */}
                <div className="rounded-2xl border border-slate-200 bg-white p-6">
                  <h3 className="text-sm font-bold text-slate-900 mb-4">
                    Top Industries
                  </h3>
                  {(() => {
                    const list = analytics.topIndustries || [];
                    const maxInd = Math.max(1, ...list.map((i) => i.count || 0));
                    return list.length === 0 ? (
                      <p className="text-xs text-slate-500">No industry data yet.</p>
                    ) : (
                      <div className="space-y-3">
                        {list.map((item) => (
                          <div key={item.industry} className="space-y-1 text-xs">
                            <div className="flex items-center justify-between">
                              <span className="font-semibold text-slate-800">
                                {item.industry}
                              </span>
                              <span className="font-bold text-slate-600">
                                {item.count} {item.count === 1 ? "role" : "roles"}
                              </span>
                            </div>
                            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                              <div
                                className="h-full rounded-full bg-gradient-to-r from-[#464feb] to-indigo-400"
                                style={{
                                  width: `${Math.max(14, Math.round((item.count / maxInd) * 100))}%`,
                                }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    );
                  })()}
                </div>

                {/* 4. Most Applied Jobs */}
                <div className="rounded-2xl border border-slate-200 bg-white p-6">
                  <h3 className="text-sm font-bold text-slate-900 mb-4">
                    Most Applied Jobs
                  </h3>
                  <div className="space-y-2.5">
                    {analytics.mostAppliedJobs.map((j) => (
                      <div
                        key={j.id}
                        className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-2.5 text-xs"
                      >
                        <div>
                          <p className="font-bold text-slate-900">{j.title}</p>
                          <p className="text-slate-500">{j.company}</p>
                        </div>
                        <span className="font-bold text-[#464feb]">
                          {j.applicants} applications
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === "companies" && (
            <div className="space-y-3">
              {companies.map((c) => (
                <div
                  key={c.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-bold text-slate-900">
                        {c.name}
                      </h3>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                          c.verificationStatus === "VERIFIED"
                            ? "bg-emerald-50 text-emerald-700"
                            : c.verificationStatus === "REJECTED"
                              ? "bg-rose-50 text-rose-700"
                              : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {c.verificationStatus}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {c.industry} · {c.location} · {c.website || "No website"}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => verifyCompany(c.id, "VERIFIED")}
                      className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                    >
                      <ShieldCheck className="h-3.5 w-3.5" />
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => verifyCompany(c.id, "REJECTED")}
                      className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-1.5 text-xs font-semibold text-rose-700"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === "users" && (
            <div className="rounded-2xl border border-slate-200 bg-white overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="px-4 py-3 font-semibold">User</th>
                    <th className="px-4 py-3 font-semibold">Email</th>
                    <th className="px-4 py-3 font-semibold">Role</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 font-semibold text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td className="px-4 py-3 font-semibold text-slate-900">
                        {u.name}
                      </td>
                      <td className="px-4 py-3 text-slate-600">{u.email}</td>
                      <td className="px-4 py-3">
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 font-semibold">
                          {u.role}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`font-bold ${
                            u.status === "ACTIVE"
                              ? "text-emerald-600"
                              : "text-rose-600"
                          }`}
                        >
                          {u.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        {u.role !== "ADMIN" && (
                          <button
                            type="button"
                            onClick={() => toggleUserStatus(u)}
                            className="rounded-lg border border-slate-200 px-3 py-1 font-semibold hover:bg-slate-50"
                          >
                            {u.status === "ACTIVE" ? "Suspend" : "Activate"}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === "jobs" && (
            <div className="space-y-3">
              {jobs.map((j) => (
                <div
                  key={j.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-slate-900">{j.title}</h3>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          j.moderationStatus === "APPROVED"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-rose-50 text-rose-700"
                        }`}
                      >
                        {j.moderationStatus}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500">
                      {j.company.name} · {j.location} · {j.applicantCount} applicants
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => moderateJob(j.id, "APPROVED")}
                      className="inline-flex items-center gap-1 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => moderateJob(j.id, "REMOVED")}
                      className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700"
                    >
                      <ShieldAlert className="h-3.5 w-3.5" />
                      Remove Fraudulent
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </DashboardLayout>
  );
}
