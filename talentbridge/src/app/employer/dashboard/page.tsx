"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { ScoreRing } from "@/components/ScoreRing";
import {
  Award,
  Briefcase,
  Calendar,
  CheckCircle2,
  EyeOff,
  FileText,
  Loader2,
  PlusCircle,
  Sparkles,
  Video,
  X,
  XCircle,
} from "lucide-react";

interface EmployerJob {
  id: string;
  title: string;
  location: string;
  workMode: string;
  status: string;
  applicantCount: number;
}

interface MatchBreakdown {
  skillsScore?: number;
  experienceScore?: number;
  educationScore?: number;
  certificationScore?: number;
  matchedSkills?: string[];
  missingSkills?: string[];
}

interface RankedApplication {
  id: string;
  jobId: string;
  jobTitle: string;
  status: string;
  matchScore: number;
  matchBreakdown: MatchBreakdown;
  coverNote: string | null;
  anonymousMode: boolean;
  rank: number;
  createdAt: string;
  interview: {
    id: string;
    scheduledAt: string;
    platform: string;
    meetingLink: string;
    status: string;
  } | null;
  candidate: {
    id: string;
    displayName: string;
    email: string;
    location: string | null;
    headline: string;
    skills: string[];
    experienceYears: number;
    educationLevel: string;
    certifications: string[];
    atsScore: number | null;
    resumeFileName: string | null;
    resumeText: string | null;
    videoIntroUrl: string | null;
  };
}

const STATUS_BADGES: Record<string, string> = {
  SUBMITTED: "bg-slate-100 text-slate-700",
  VIEWED: "bg-sky-50 text-sky-700 border border-sky-200",
  UNDER_REVIEW: "bg-amber-50 text-amber-700 border border-amber-200",
  SHORTLISTED: "bg-indigo-50 text-[#464feb] border border-indigo-200",
  INTERVIEW_SCHEDULED: "bg-violet-50 text-violet-700 border border-violet-200",
  OFFERED: "bg-emerald-50 text-emerald-700 border border-emerald-200",
  REJECTED: "bg-rose-50 text-rose-700 border border-rose-200",
};

export default function EmployerDashboardPage() {
  const router = useRouter();
  const [jobs, setJobs] = useState<EmployerJob[]>([]);
  const [applications, setApplications] = useState<RankedApplication[]>([]);
  const [selectedJobId, setSelectedJobId] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Interview scheduling modal
  const [scheduleApp, setScheduleApp] = useState<RankedApplication | null>(null);
  const [intDate, setIntDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 2);
    return d.toISOString().slice(0, 10);
  });
  const [intTime, setIntTime] = useState("11:00");
  const [intDuration, setIntDuration] = useState(45);
  const [intPlatform, setIntPlatform] = useState("GOOGLE_MEET");
  const [intNotes, setIntNotes] = useState("");
  const [scheduling, setScheduling] = useState(false);
  const [emailPreview, setEmailPreview] = useState<string | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams();
    if (selectedJobId !== "ALL") params.set("jobId", selectedJobId);

    Promise.all([
      fetch("/api/jobs?mine=true"),
      fetch(`/api/applications?${params.toString()}`),
    ])
      .then(async ([jobsRes, appsRes]) => {
        if (!active) return;
        if (appsRes.status === 401) {
          router.push("/login");
          return;
        }
        if (jobsRes.ok) {
          const jobsData = await jobsRes.json();
          setJobs(jobsData.jobs || []);
        }
        if (appsRes.ok) {
          const appsData = await appsRes.json();
          setApplications(appsData.applications || []);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [selectedJobId, router]);

  async function refreshData() {
    const params = new URLSearchParams();
    if (selectedJobId !== "ALL") params.set("jobId", selectedJobId);
    const [jobsRes, appsRes] = await Promise.all([
      fetch("/api/jobs?mine=true"),
      fetch(`/api/applications?${params.toString()}`),
    ]);
    if (jobsRes.ok) {
      const jobsData = await jobsRes.json();
      setJobs(jobsData.jobs || []);
    }
    if (appsRes.ok) {
      const appsData = await appsRes.json();
      setApplications(appsData.applications || []);
    }
  }

  async function updateStage(applicationId: string, status: string, autoMarkViewed = false) {
    setUpdatingId(applicationId);
    try {
      const res = await fetch(`/api/applications/${applicationId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, autoMarkViewed }),
      });
      if (res.ok) {
        await refreshData();
      }
    } finally {
      setUpdatingId(null);
    }
  }

  async function toggleJobStatus(job: EmployerJob) {
    const nextStatus = job.status === "OPEN" ? "CLOSED" : "OPEN";
    const res = await fetch(`/api/jobs/${job.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      await refreshData();
    }
  }

  async function submitInterview(e: React.FormEvent) {
    e.preventDefault();
    if (!scheduleApp) return;
    setScheduling(true);
    setModalError(null);
    try {
      const res = await fetch("/api/interviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          applicationId: scheduleApp.id,
          date: intDate,
          time: intTime,
          durationMinutes: intDuration,
          platform: intPlatform,
          notes: intNotes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setModalError(data.error || "Failed to schedule interview.");
        return;
      }
      setEmailPreview(data.emailPreview || "Interview scheduled.");
      await refreshData();
    } finally {
      setScheduling(false);
    }
  }

  const filteredApps = applications.filter(
    (app) => statusFilter === "ALL" || app.status === statusFilter
  );

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-8">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#464feb]/10 px-3 py-1 text-xs font-semibold text-[#464feb] mb-2">
              <Award className="h-3.5 w-3.5" />
              AI Automated Candidate Ranking
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
              Employer Hiring Workspace
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Review ranked applicants by weighted match score, inspect skills & video intros, and schedule interviews.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Link
              href="/employer/analytics"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              View Analytics
            </Link>
            <Link
              href="/employer/jobs/new"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#464feb] px-4 py-2 text-xs font-semibold text-white hover:bg-[#3840d6]"
            >
              <PlusCircle className="h-4 w-4" />
              Post a Job
            </Link>
          </div>
        </div>

        {/* Open Roles Strip */}
        {jobs.length > 0 && (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 mb-6">
            {jobs.map((job) => (
              <div
                key={job.id}
                className={`rounded-2xl border p-4 bg-white transition-all ${
                  selectedJobId === job.id
                    ? "border-[#464feb] ring-2 ring-[#464feb]/15"
                    : "border-slate-200"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedJobId(selectedJobId === job.id ? "ALL" : job.id)
                    }
                    className="text-left"
                  >
                    <div className="text-sm font-bold text-slate-900 hover:text-[#464feb]">
                      {job.title}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {job.location} · {job.workMode}
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleJobStatus(job)}
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      job.status === "OPEN"
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {job.status}
                  </button>
                </div>
                <div className="mt-3 flex items-center justify-between text-xs text-slate-600">
                  <span>{job.applicantCount} applicants</span>
                  <span className="text-[#464feb] font-semibold">
                    {selectedJobId === job.id ? "Filtering active" : "Click title to filter"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Filters */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 mb-6 flex flex-wrap gap-3 items-center justify-between">
          <div className="flex flex-wrap gap-3 items-center">
            <select
              value={selectedJobId}
              onChange={(e) => setSelectedJobId(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800"
            >
              <option value="ALL">All Posted Jobs ({jobs.length})</option>
              {jobs.map((j) => (
                <option key={j.id} value={j.id}>
                  {j.title} ({j.applicantCount})
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800"
            >
              <option value="ALL">All Stages</option>
              <option value="SUBMITTED">Submitted</option>
              <option value="VIEWED">Viewed</option>
              <option value="UNDER_REVIEW">Under Review</option>
              <option value="SHORTLISTED">Shortlisted</option>
              <option value="INTERVIEW_SCHEDULED">Interview Scheduled</option>
              <option value="OFFERED">Offered</option>
              <option value="REJECTED">Rejected</option>
            </select>
          </div>

          <span className="text-xs font-medium text-slate-500">
            Showing {filteredApps.length} ranked applicant{filteredApps.length === 1 ? "" : "s"}
          </span>
        </div>

        {/* Applicants List */}
        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
            <Loader2 className="h-6 w-6 animate-spin text-[#464feb] mx-auto mb-2" />
            Loading ranked candidates...
          </div>
        ) : filteredApps.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
            <Briefcase className="h-8 w-8 text-slate-300 mx-auto mb-2" />
            <p className="text-sm font-semibold text-slate-700">No applications match this filter</p>
            <p className="text-xs text-slate-500 mt-1">
              Post a new role or adjust your job/stage filter above.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredApps.map((app) => {
              const isExpanded = expandedId === app.id;
              const matched = app.matchBreakdown?.matchedSkills || [];
              const missing = app.matchBreakdown?.missingSkills || [];

              return (
                <div
                  key={app.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <ScoreRing score={app.matchScore} size={80} strokeWidth={8} label="Match" />
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-md bg-slate-900 px-2 py-0.5 text-[11px] font-bold text-white">
                            Rank #{app.rank}
                          </span>
                          <h3 className="text-base font-bold text-slate-900">
                            {app.candidate.displayName}
                          </h3>
                          {app.anonymousMode && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700">
                              <EyeOff className="h-3 w-3" /> Anonymous Mode
                            </span>
                          )}
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                              STATUS_BADGES[app.status] || "bg-slate-100 text-slate-700"
                            }`}
                          >
                            {app.status.replace(/_/g, " ")}
                          </span>
                        </div>

                        <p className="text-xs font-medium text-slate-600 mt-1">
                          Applied for <strong className="text-slate-900">{app.jobTitle}</strong> ·{" "}
                          {app.candidate.headline}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {app.candidate.email} · {app.candidate.experienceYears} yrs exp ·{" "}
                          {app.candidate.educationLevel}
                          {app.candidate.atsScore !== null && ` · ATS ${app.candidate.atsScore}%`}
                        </p>

                        <div className="mt-2.5 flex flex-wrap gap-1.5">
                          {matched.map((s) => (
                            <span
                              key={s}
                              className="rounded-md bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[11px] font-semibold text-emerald-700"
                            >
                              ✓ {s}
                            </span>
                          ))}
                          {missing.map((s) => (
                            <span
                              key={s}
                              className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600"
                            >
                              Missing: {s}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setExpandedId(isExpanded ? null : app.id);
                          if (!isExpanded && app.status === "SUBMITTED") {
                            updateStage(app.id, "VIEWED", true);
                          }
                        }}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                      >
                        <FileText className="h-3.5 w-3.5" />
                        {isExpanded ? "Hide Profile" : "Inspect Profile"}
                      </button>

                      <button
                        type="button"
                        disabled={updatingId === app.id}
                        onClick={() => updateStage(app.id, "SHORTLISTED")}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-50 border border-indigo-200 px-3 py-2 text-xs font-semibold text-[#464feb] hover:bg-indigo-100 disabled:opacity-50"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        Shortlist
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setScheduleApp(app);
                          setEmailPreview(null);
                          setModalError(null);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#464feb] px-3 py-2 text-xs font-semibold text-white hover:bg-[#3840d6]"
                      >
                        <Calendar className="h-3.5 w-3.5" />
                        Schedule Interview
                      </button>

                      <button
                        type="button"
                        disabled={updatingId === app.id}
                        onClick={() => updateStage(app.id, "OFFERED")}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Offer
                      </button>

                      <button
                        type="button"
                        disabled={updatingId === app.id}
                        onClick={() => updateStage(app.id, "REJECTED")}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-50"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Reject
                      </button>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="mt-4 pt-4 border-t border-slate-100 grid gap-4 md:grid-cols-2">
                      <div className="space-y-3">
                        {app.coverNote && (
                          <div className="rounded-xl bg-slate-50 p-3 border border-slate-200">
                            <p className="text-[11px] font-bold uppercase text-slate-500 mb-1">
                              Candidate Cover Note
                            </p>
                            <p className="text-xs text-slate-700 leading-relaxed">{app.coverNote}</p>
                          </div>
                        )}
                        <div className="rounded-xl bg-slate-50 p-3 border border-slate-200">
                          <p className="text-[11px] font-bold uppercase text-slate-500 mb-1">
                            Skills & Certifications
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {app.candidate.skills.map((skill) => (
                              <span
                                key={skill}
                                className="rounded-md bg-white border border-slate-200 px-2 py-0.5 text-[11px] font-medium text-slate-700"
                              >
                                {skill}
                              </span>
                            ))}
                          </div>
                          {app.candidate.certifications.length > 0 && (
                            <p className="text-xs text-slate-600 mt-2">
                              Certifications: {app.candidate.certifications.join(", ")}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="space-y-3">
                        {app.candidate.videoIntroUrl && (
                          <div className="rounded-xl bg-slate-50 p-3 border border-slate-200">
                            <p className="text-[11px] font-bold uppercase text-slate-500 mb-2 flex items-center gap-1">
                              <Video className="h-3.5 w-3.5 text-[#464feb]" />
                              60-Second Video Introduction
                            </p>
                            <video
                              src={app.candidate.videoIntroUrl}
                              controls
                              className="w-full rounded-lg max-h-48 bg-black"
                            />
                          </div>
                        )}
                        {app.candidate.resumeText && (
                          <div className="rounded-xl bg-slate-50 p-3 border border-slate-200">
                            <p className="text-[11px] font-bold uppercase text-slate-500 mb-1">
                              Resume Summary ({app.candidate.resumeFileName || "CV"})
                            </p>
                            <pre className="whitespace-pre-wrap text-[11px] text-slate-700 font-sans max-h-40 overflow-y-auto">
                              {app.candidate.resumeText}
                            </pre>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Schedule Interview Modal */}
      {scheduleApp && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          onClick={() => setScheduleApp(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Schedule Interview</h3>
                <p className="text-xs text-slate-500">
                  {scheduleApp.candidate.displayName} · {scheduleApp.jobTitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setScheduleApp(null)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {modalError && (
              <div className="mb-3 rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs font-medium text-rose-700">
                {modalError}
              </div>
            )}

            {emailPreview ? (
              <div className="space-y-4">
                <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs font-semibold text-emerald-800">
                  Interview scheduled and candidate notified!
                </div>
                <pre className="whitespace-pre-wrap rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs text-slate-700 font-sans max-h-60 overflow-y-auto">
                  {emailPreview}
                </pre>
                <button
                  type="button"
                  onClick={() => setScheduleApp(null)}
                  className="w-full rounded-xl bg-[#464feb] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#3840d6]"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={submitInterview} className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Date</label>
                    <input
                      type="date"
                      required
                      value={intDate}
                      onChange={(e) => setIntDate(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Time</label>
                    <input
                      type="time"
                      required
                      value={intTime}
                      onChange={(e) => setIntTime(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Platform</label>
                    <select
                      value={intPlatform}
                      onChange={(e) => setIntPlatform(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                    >
                      <option value="GOOGLE_MEET">Google Meet</option>
                      <option value="ZOOM">Zoom</option>
                      <option value="TEAMS">Microsoft Teams</option>
                      <option value="ONSITE">In-Person</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Duration (mins)
                    </label>
                    <input
                      type="number"
                      min={15}
                      max={180}
                      value={intDuration}
                      onChange={(e) => setIntDuration(Number(e.target.value))}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Interview Notes / Agenda
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Technical walkthrough and team fit chat..."
                    value={intNotes}
                    onChange={(e) => setIntNotes(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setScheduleApp(null)}
                    className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={scheduling}
                    className="rounded-xl bg-[#464feb] px-4 py-2 text-xs font-semibold text-white hover:bg-[#3840d6] disabled:opacity-50"
                  >
                    {scheduling ? "Scheduling..." : "Confirm & Notify Candidate"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
