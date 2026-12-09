"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { APPLICATION_STAGES } from "@/lib/constants";
import {
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Video,
  XCircle,
} from "lucide-react";

interface ApplicationEventItem {
  id: string;
  stage: string;
  note: string;
  actorName: string;
  createdAt: string;
}

interface InterviewItem {
  id: string;
  scheduledAt: string;
  durationMinutes: number;
  platform: string;
  meetingLink: string;
  notes: string | null;
  status: string;
}

interface ApplicationItem {
  id: string;
  status: string;
  matchScore: number;
  anonymousMode: boolean;
  createdAt: string;
  updatedAt: string;
  job: {
    id: string;
    title: string;
    companyName: string;
    location: string;
    workMode: string;
    employer: {
      companyVerified: boolean;
    };
  };
  events: ApplicationEventItem[];
  interview: InterviewItem | null;
}

export default function CandidateApplicationsPage() {
  const [applications, setApplications] = useState<ApplicationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [liveSync, setLiveSync] = useState(true);

  const loadApps = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    else setRefreshing(true);
    try {
      const res = await fetch("/api/applications");
      if (res.ok) {
        const data = await res.json();
        setApplications(data.applications || []);
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/applications")
      .then(async (res) => {
        if (res.ok && active) {
          const data = await res.json();
          setApplications(data.applications || []);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!liveSync) return;
    const timer = setInterval(() => {
      loadApps(true);
    }, 10000);
    return () => clearInterval(timer);
  }, [liveSync, loadApps]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-8">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#464feb]/10 px-3 py-1 text-xs font-semibold text-[#464feb] mb-2">
              <Sparkles className="h-3.5 w-3.5" />
              Package-Delivery Style Live Tracking
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
              Real-Time Application Tracker
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Follow every milestone from submission and recruiter review to
              shortlist and scheduled interviews.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <label className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 cursor-pointer">
              <span
                className={`h-2 w-2 rounded-full ${
                  liveSync ? "bg-emerald-500 animate-pulse" : "bg-slate-300"
                }`}
              />
              <input
                type="checkbox"
                checked={liveSync}
                onChange={(e) => setLiveSync(e.target.checked)}
                className="sr-only"
              />
              Live Auto-Sync {liveSync ? "ON" : "OFF"}
            </label>

            <button
              type="button"
              onClick={() => loadApps(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`}
              />
              Refresh
            </button>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-7 w-7 animate-spin text-[#464feb]" />
          </div>
        ) : applications.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
            <p className="text-base font-bold text-slate-900">
              No applications submitted yet
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Browse personalized job recommendations and apply in one click.
            </p>
            <Link
              href="/jobs"
              className="mt-4 inline-flex items-center rounded-xl bg-[#464feb] px-4 py-2 text-xs font-semibold text-white"
            >
              Browse Recommended Jobs
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {applications.map((app) => {
              const stageIndex = APPLICATION_STAGES.findIndex(
                (s) => s.key === app.status
              );
              const isRejected = app.status === "REJECTED";

              return (
                <div
                  key={app.id}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-[#464feb]">
                          {app.job.companyName}
                        </span>
                        {app.job.employer.companyVerified && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 border border-emerald-200">
                            <ShieldCheck className="h-3 w-3" />
                            Verified
                          </span>
                        )}
                        {app.anonymousMode && (
                          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                            Anonymous Mode
                          </span>
                        )}
                      </div>
                      <h2 className="mt-1 text-lg font-bold text-slate-900">
                        {app.job.title}
                      </h2>
                      <p className="text-xs text-slate-500">
                        {app.job.location} · {app.job.workMode} · Applied{" "}
                        {new Date(app.createdAt).toLocaleDateString()}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-1.5 text-center">
                        <div className="text-sm font-extrabold text-[#464feb]">
                          {app.matchScore}%
                        </div>
                        <div className="text-[10px] font-medium text-slate-500">
                          Match Score
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Visual Delivery Stepper */}
                  {isRejected ? (
                    <div className="my-5 flex items-center gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
                      <XCircle className="h-5 w-5 text-rose-600 shrink-0" />
                      <div>
                        <p className="font-semibold">
                          Application Not Selected
                        </p>
                        <p className="text-xs text-rose-700">
                          The employer has moved forward with other candidates
                          for this cycle. Keep improving your ATS match!
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="my-6">
                      <div className="grid grid-cols-2 sm:grid-cols-6 gap-3">
                        {APPLICATION_STAGES.map((stage, idx) => {
                          const completed = idx <= stageIndex;
                          const isCurrent = idx === stageIndex;
                          return (
                            <div
                              key={stage.key}
                              className={`relative rounded-xl border p-3 transition-all ${
                                isCurrent
                                  ? "border-[#464feb] bg-[#464feb]/[0.05] shadow-xs"
                                  : completed
                                    ? "border-emerald-200 bg-emerald-50/60"
                                    : "border-slate-200 bg-slate-50/50 opacity-60"
                              }`}
                            >
                              <div className="flex items-center justify-between mb-1.5">
                                <span
                                  className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                                    isCurrent
                                      ? "bg-[#464feb] text-white"
                                      : completed
                                        ? "bg-emerald-600 text-white"
                                        : "bg-slate-200 text-slate-500"
                                  }`}
                                >
                                  {completed ? (
                                    <CheckCircle2 className="h-3.5 w-3.5" />
                                  ) : (
                                    idx + 1
                                  )}
                                </span>
                                {isCurrent && (
                                  <span className="text-[10px] font-bold uppercase text-[#464feb]">
                                    Current
                                  </span>
                                )}
                              </div>
                              <p className="text-xs font-bold text-slate-900 leading-snug">
                                {stage.label}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Scheduled Interview Highlight */}
                  {app.interview && app.interview.status === "SCHEDULED" && (
                    <div className="mb-5 rounded-xl border border-indigo-200 bg-indigo-50/60 p-4">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#464feb]">
                            <Calendar className="h-4 w-4" />
                            Confirmed Interview (
                            {app.interview.platform.replace("_", " ")})
                          </div>
                          <p className="text-sm font-bold text-slate-900">
                            {new Date(app.interview.scheduledAt).toLocaleString(
                              "en-US",
                              {
                                dateStyle: "full",
                                timeStyle: "short",
                              }
                            )}{" "}
                            · {app.interview.durationMinutes} mins
                          </p>
                          {app.interview.notes && (
                            <p className="text-xs text-slate-600">
                              {app.interview.notes}
                            </p>
                          )}
                        </div>
                        <a
                          href={app.interview.meetingLink}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-xl bg-[#464feb] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#3840d6] shrink-0"
                        >
                          <Video className="h-4 w-4" />
                          Join Meeting
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      </div>
                    </div>
                  )}

                  {/* Audit Timeline */}
                  <div className="border-t border-slate-100 pt-4">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
                      Activity Timeline
                    </p>
                    <div className="space-y-2.5">
                      {app.events.map((ev) => (
                        <div
                          key={ev.id}
                          className="flex items-start gap-2.5 text-xs"
                        >
                          <Clock className="h-3.5 w-3.5 text-slate-400 mt-0.5 shrink-0" />
                          <div className="flex-1">
                            <span className="font-semibold text-slate-900">
                              {ev.note}
                            </span>{" "}
                            <span className="text-slate-500">
                              · by {ev.actorName} ·{" "}
                              {new Date(ev.createdAt).toLocaleString("en-US", {
                                month: "short",
                                day: "numeric",
                                hour: "numeric",
                                minute: "2-digit",
                              })}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
