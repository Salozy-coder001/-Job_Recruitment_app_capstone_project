import React, { useCallback, useEffect, useState } from "react";
import { DashboardLayout } from "../layouts/DashboardLayout";
import { ScoreRing } from "../components/ScoreRing";
import { apiRequest, downloadAuthenticatedFile } from "../services/api";
import { EMPLOYER_NAV } from "../utils/navConfig";
import {
  Award,
  Calendar,
  CheckCircle2,
  Download,
  EyeOff,
  Loader2,
  Mail,
  Video,
  X,
} from "lucide-react";

export function EmployerApplicantsPage() {
  const [jobs, setJobs] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState("ALL");
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);

  const [activeApp, setActiveApp] = useState(null);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  // Interview Scheduler modal state
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [date, setDate] = useState(
    new Date(Date.now() + 48 * 3600 * 1000).toISOString().slice(0, 10)
  );
  const [time, setTime] = useState("11:00");
  const [durationMinutes, setDurationMinutes] = useState(45);
  const [platform, setPlatform] = useState("GOOGLE_MEET");
  const [meetingLink, setMeetingLink] = useState("");
  const [notes, setNotes] = useState("");
  const [scheduling, setScheduling] = useState(false);
  const [emailPreview, setEmailPreview] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [jobsData, appsData] = await Promise.all([
        apiRequest("/api/jobs?mine=true"),
        apiRequest(`/api/applications?segment=VENDOR&jobId=${selectedJobId}`),
      ]);
      setJobs(jobsData.jobs || []);
      setApps(appsData.applications || []);
    } finally {
      setLoading(false);
    }
  }, [selectedJobId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function openCandidate(app) {
    setActiveApp(app);
    setEmailPreview(null);
    if (app.status === "APPLIED") {
      await apiRequest(`/api/applications/${app.id}`).catch(() => {});
      setApps((prev) =>
        prev.map((a) => (a.id === app.id ? { ...a, status: "UNDER_REVIEW" } : a))
      );
    }
  }

  async function changeStage(appId, status) {
    setUpdatingStatus(true);
    try {
      await apiRequest(`/api/applications/${appId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      setApps((prev) =>
        prev.map((a) => (a.id === appId ? { ...a, status } : a))
      );
      setActiveApp((prev) => (prev?.id === appId ? { ...prev, status } : prev));
    } finally {
      setUpdatingStatus(false);
    }
  }

  async function submitInterview(e) {
    e.preventDefault();
    if (!activeApp) return;
    setScheduling(true);
    try {
      const data = await apiRequest("/api/interviews", {
        method: "POST",
        body: JSON.stringify({
          applicationId: activeApp.id,
          date,
          time,
          durationMinutes,
          platform,
          meetingLink,
          notes,
        }),
      });
      setEmailPreview(data.emailPreview);
      setApps((prev) =>
        prev.map((a) =>
          a.id === activeApp.id
            ? { ...a, status: "INTERVIEW", interview: data.interview }
            : a
        )
      );
      setActiveApp((prev) =>
        prev ? { ...prev, status: "INTERVIEW", interview: data.interview } : null
      );
      setScheduleOpen(false);
    } finally {
      setScheduling(false);
    }
  }

  return (
    <DashboardLayout
      title="AI Candidate Ranking & Applicant Review"
      subtitle="Applicants are automatically ranked by weighted Skills, Experience, Education, and Certifications."
      navItems={EMPLOYER_NAV}
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <label className="text-xs font-semibold text-slate-700">
            Filter by Job:
          </label>
          <select
            value={selectedJobId}
            onChange={(e) => setSelectedJobId(e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold"
          >
            <option value="ALL">All Jobs ({apps.length})</option>
            {jobs.map((j) => (
              <option key={j.id} value={j.id}>
                {j.title} ({j.applicantCount})
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="h-7 w-7 animate-spin text-[#464feb]" />
        </div>
      ) : apps.length === 0 ? (
        <div className="rounded-2xl border bg-white p-12 text-center text-sm text-slate-500">
          No applications found for this filter.
        </div>
      ) : (
        <div className="space-y-3">
          {apps.map((app, index) => (
            <div
              key={app.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs hover:border-[#464feb]/50 transition-colors"
            >
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#464feb]/10 text-sm font-extrabold text-[#464feb]">
                  #{index + 1}
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-bold text-slate-900">
                      {app.candidate.displayName}
                    </h3>
                    {app.anonymousMode && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-700">
                        <EyeOff className="h-3 w-3" />
                        Anonymous Mode
                      </span>
                    )}
                    <span className="rounded-full bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 text-[10px] font-bold text-[#464feb]">
                      {app.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Applied for <strong>{app.jobTitle}</strong> ·{" "}
                    {app.candidate.experienceYears} yrs exp ·{" "}
                    {app.candidate.educationLevel}
                    {app.candidate.atsScore !== null &&
                      ` · ATS Score: ${app.candidate.atsScore}%`}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1">
                    {app.candidate.skills.slice(0, 6).map((s) => (
                      <span
                        key={s}
                        className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <div className="text-right">
                  <div className="text-xl font-extrabold text-emerald-600 leading-none">
                    {app.matchScore}%
                  </div>
                  <div className="text-[10px] font-semibold text-slate-500">
                    Match Score
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => openCandidate(app)}
                  className="rounded-xl bg-[#464feb] px-4 py-2 text-xs font-semibold text-white hover:bg-[#3840d6]"
                >
                  Review &amp; Schedule
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Candidate Review Modal */}
      {activeApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-2 sm:p-4 backdrop-blur-xs">
          <div className="tb-modal-panel max-h-[92dvh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-2xl space-y-4 sm:space-y-5">
            <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-4">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg sm:text-xl font-bold text-slate-900 break-words">
                    {activeApp.candidate.displayName}
                  </h2>
                  <span className="rounded-full bg-[#464feb]/10 px-2.5 py-0.5 text-xs font-bold text-[#464feb]">
                    {activeApp.status}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5 break-words">
                  {activeApp.candidate.headline} · {activeApp.candidate.email}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveApp(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {emailPreview && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs">
                <p className="font-bold text-emerald-800 flex items-center gap-1.5 mb-1.5">
                  <Mail className="h-4 w-4" />
                  Interview Scheduled! Candidate Notified (Dashboard + Email Preview):
                </p>
                <pre className="whitespace-pre-wrap font-mono text-[11px] text-emerald-900 bg-white/80 rounded-lg p-3 border border-emerald-200">
                  {emailPreview}
                </pre>
              </div>
            )}

            {/* Match Breakdown */}
            <div className="grid gap-5 sm:grid-cols-12 items-center rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="sm:col-span-4 flex justify-center">
                <ScoreRing score={activeApp.matchScore} size={110} label="Match" />
              </div>
              <div className="sm:col-span-8 grid grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-slate-500">Skills Match (50%)</span>
                  <p className="font-bold text-slate-900">
                    {activeApp.matchBreakdown?.skillsScore ?? 0}%
                  </p>
                </div>
                <div>
                  <span className="text-slate-500">Experience (25%)</span>
                  <p className="font-bold text-slate-900">
                    {activeApp.matchBreakdown?.experienceScore ?? 0}%
                  </p>
                </div>
                <div>
                  <span className="text-slate-500">Education (15%)</span>
                  <p className="font-bold text-slate-900">
                    {activeApp.matchBreakdown?.educationScore ?? 0}%
                  </p>
                </div>
                <div>
                  <span className="text-slate-500">Certifications (10%)</span>
                  <p className="font-bold text-slate-900">
                    {activeApp.matchBreakdown?.certificationScore ?? 0}%
                  </p>
                </div>
              </div>
            </div>

            {activeApp.candidate.videoIntroUrl && (
              <div className="rounded-xl border border-slate-200 p-4">
                <p className="text-xs font-bold text-slate-900 mb-2 flex items-center gap-1.5">
                  <Video className="h-4 w-4 text-[#464feb]" />
                  60-Second Video Introduction
                </p>
                <video
                  src={activeApp.candidate.videoIntroUrl}
                  controls
                  playsInline
                  preload="metadata"
                  className="w-full max-h-60 rounded-lg bg-slate-950"
                />
              </div>
            )}

            {activeApp.coverLetter && (
              <div>
                <p className="text-xs font-bold text-slate-700 mb-1">Cover Note</p>
                <p className="rounded-xl bg-slate-50 p-3 text-xs text-slate-700">
                  {activeApp.coverLetter}
                </p>
              </div>
            )}

            {activeApp.candidate.resumeId && (
              <div className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3 text-xs">
                <span className="font-semibold text-slate-800">
                  Resume: {activeApp.candidate.resumeFileName} (ATS:{" "}
                  {activeApp.candidate.atsScore ?? "—"}%)
                </span>
                <button
                  type="button"
                  onClick={() =>
                    downloadAuthenticatedFile(
                      `/api/resume/${activeApp.candidate.resumeId}/download`,
                      activeApp.candidate.resumeFileName || "Candidate_CV.txt"
                    )
                  }
                  className="inline-flex items-center gap-1 font-bold text-[#464feb] hover:underline"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download CV
                </button>
              </div>
            )}

            {/* Pipeline Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={updatingStatus}
                  onClick={() => changeStage(activeApp.id, "SHORTLISTED")}
                  className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Shortlist
                </button>
                <button
                  type="button"
                  disabled={updatingStatus}
                  onClick={() => changeStage(activeApp.id, "ACCEPTED")}
                  className="inline-flex items-center gap-1 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  <Award className="h-3.5 w-3.5" />
                  Accept / Offer
                </button>
                <button
                  type="button"
                  disabled={updatingStatus}
                  onClick={() => changeStage(activeApp.id, "REJECTED")}
                  className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                >
                  Reject
                </button>
              </div>

              <button
                type="button"
                onClick={() => setScheduleOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#464feb] px-4 py-2 text-xs font-semibold text-white hover:bg-[#3840d6]"
              >
                <Calendar className="h-4 w-4" />
                Schedule Interview
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Interview Scheduler Modal */}
      {scheduleOpen && activeApp && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/60 p-2 sm:p-4">
          <form
            onSubmit={submitInterview}
            className="tb-modal-panel max-h-[92dvh] overflow-y-auto w-full max-w-md rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">
                Schedule Interview
              </h3>
              <button
                type="button"
                onClick={() => setScheduleOpen(false)}
                className="p-1 text-slate-400"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="text-xs text-slate-600">
              Candidate: <strong>{activeApp.candidate.displayName}</strong> ·{" "}
              {activeApp.jobTitle}
            </p>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Date
                </label>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Time
                </label>
                <input
                  type="time"
                  required
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Platform
                </label>
                <select
                  value={platform}
                  onChange={(e) => setPlatform(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                >
                  <option value="GOOGLE_MEET">Google Meet</option>
                  <option value="ZOOM">Zoom</option>
                  <option value="TEAMS">Microsoft Teams</option>
                  <option value="ONSITE">In-Person</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Duration
                </label>
                <select
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                >
                  <option value={30}>30 mins</option>
                  <option value={45}>45 mins</option>
                  <option value={60}>60 mins</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Meeting Link (leave blank to auto-generate)
              </label>
              <input
                type="text"
                value={meetingLink}
                onChange={(e) => setMeetingLink(e.target.value)}
                placeholder="https://meet.google.com/..."
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Agenda / Notes
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Technical round covering React & SQL..."
                className="w-full rounded-xl border border-slate-300 p-2.5 text-xs"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setScheduleOpen(false)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={scheduling}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#464feb] px-4 py-2 text-xs font-semibold text-white"
              >
                {scheduling && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Confirm &amp; Notify Candidate
              </button>
            </div>
          </form>
        </div>
      )}
    </DashboardLayout>
  );
}
