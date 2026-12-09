import React, { useCallback, useEffect, useState } from "react";
import { DashboardLayout } from "../layouts/DashboardLayout";
import { apiRequest } from "../services/api";
import { SEEKER_NAV } from "../utils/navConfig";
import {
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  Loader2,
  RefreshCw,
  Video,
  XCircle,
} from "lucide-react";

const STAGES = [
  { key: "APPLIED", label: "Applied" },
  { key: "UNDER_REVIEW", label: "Under Review" },
  { key: "SHORTLISTED", label: "Shortlisted" },
  { key: "INTERVIEW", label: "Interview" },
  { key: "ACCEPTED", label: "Accepted" },
];

export function SeekerApplicationsPage() {
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    else setRefreshing(true);
    try {
      const data = await apiRequest("/api/applications?segment=CUSTOMER");
      setApps(data.applications || []);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load(false);
    const t = setInterval(() => load(true), 10000);
    return () => clearInterval(t);
  }, [load]);

  return (
    <DashboardLayout
      title="Real-Time Application Tracker"
      subtitle="Package-delivery-style progress timeline updated live as recruiters review and schedule."
      navItems={SEEKER_NAV}
    >
      <div className="mb-4 flex justify-end">
        <button
          type="button"
          onClick={() => load(true)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
          Live Sync Refresh
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="h-7 w-7 animate-spin text-[#464feb]" />
        </div>
      ) : apps.length === 0 ? (
        <div className="rounded-2xl border bg-white p-12 text-center text-sm text-slate-500">
          You have not applied to any jobs yet.
        </div>
      ) : (
        <div className="space-y-5">
          {apps.map((app) => {
            const idx = STAGES.findIndex((s) => s.key === app.status);
            const isRejected = app.status === "REJECTED";

            return (
              <div
                key={app.id}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                  <div>
                    <span className="text-xs font-semibold text-[#464feb]">
                      {app.job.company.name}
                    </span>
                    <h2 className="text-lg font-bold text-slate-900">
                      {app.job.title}
                    </h2>
                    <p className="text-xs text-slate-500">
                      {app.job.location} · Applied{" "}
                      {new Date(app.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-1.5 text-center">
                    <div className="text-sm font-extrabold text-[#464feb]">
                      {app.matchScore}%
                    </div>
                    <div className="text-[10px] text-slate-500">Match</div>
                  </div>
                </div>

                {isRejected ? (
                  <div className="my-4 flex items-center gap-2 rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-800">
                    <XCircle className="h-4 w-4 text-rose-600" />
                    Application not selected for this role.
                  </div>
                ) : (
                  <div className="my-5 grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                    {STAGES.map((st, sIdx) => {
                      const done = sIdx <= idx;
                      const current = sIdx === idx;
                      return (
                        <div
                          key={st.key}
                          className={`rounded-xl border p-3 ${
                            current
                              ? "border-[#464feb] bg-[#464feb]/5"
                              : done
                                ? "border-emerald-200 bg-emerald-50/70"
                                : "border-slate-200 bg-slate-50 opacity-60"
                          }`}
                        >
                          <div className="flex items-center justify-between mb-1">
                            <span
                              className={`flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-bold ${
                                current
                                  ? "bg-[#464feb] text-white"
                                  : done
                                    ? "bg-emerald-600 text-white"
                                    : "bg-slate-200 text-slate-500"
                              }`}
                            >
                              {done ? <CheckCircle2 className="h-3.5 w-3.5" /> : sIdx + 1}
                            </span>
                            {current && (
                              <span className="text-[10px] font-bold text-[#464feb]">
                                LIVE
                              </span>
                            )}
                          </div>
                          <p className="text-xs font-bold text-slate-900">
                            {st.label}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}

                {app.interview && app.interview.status !== "CANCELLED" && (
                  <div className="mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-indigo-200 bg-indigo-50/60 p-4">
                    <div>
                      <p className="text-xs font-bold text-[#464feb] flex items-center gap-1.5">
                        <Calendar className="h-4 w-4" />
                        Interview Scheduled ({app.interview.platform.replace("_", " ")})
                      </p>
                      <p className="text-sm font-bold text-slate-900 mt-0.5">
                        {new Date(app.interview.scheduledAt).toLocaleString("en-US", {
                          dateStyle: "full",
                          timeStyle: "short",
                        })}
                      </p>
                    </div>
                    <a
                      href={app.interview.meetingLink}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#464feb] px-4 py-2 text-xs font-semibold text-white"
                    >
                      <Video className="h-4 w-4" />
                      Join Meeting <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                )}

                <div className="space-y-1.5 border-t border-slate-100 pt-3">
                  {(app.timeline || []).map((ev, i) => (
                    <div key={i} className="flex items-start gap-2 text-xs text-slate-600">
                      <Clock className="h-3.5 w-3.5 text-slate-400 mt-0.5 shrink-0" />
                      <span>
                        <strong className="text-slate-900">{ev.note}</strong> ·{" "}
                        {ev.actor} ·{" "}
                        {new Date(ev.timestamp).toLocaleString("en-US", {
                          month: "short",
                          day: "numeric",
                          hour: "numeric",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </DashboardLayout>
  );
}
