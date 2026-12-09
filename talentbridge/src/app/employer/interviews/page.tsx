"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Calendar, CheckCircle2, Clock, ExternalLink, Loader2, Video, XCircle } from "lucide-react";

interface InterviewRecord {
  id: string;
  scheduledAt: string;
  durationMinutes: number;
  platform: string;
  meetingLink: string;
  notes: string | null;
  emailPreview: string | null;
  status: string;
  job: { title: string; companyName: string };
  candidate: { id: string; name: string; email: string };
  application: { id: string; matchScore: number; anonymousMode: boolean };
}

export default function EmployerInterviewsPage() {
  const router = useRouter();
  const [interviews, setInterviews] = useState<InterviewRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedEmailId, setExpandedEmailId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/interviews")
      .then(async (res) => {
        if (!active) return;
        if (res.status === 401) {
          router.push("/login");
          return;
        }
        if (res.ok) {
          const data = await res.json();
          setInterviews(data.interviews || []);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [router]);

  async function updateStatus(id: string, status: string) {
    const res = await fetch("/api/interviews", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      setInterviews((prev) => prev.map((i) => (i.id === id ? { ...i, status } : i)));
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-8">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#464feb]/10 px-3 py-1 text-xs font-semibold text-[#464feb] mb-2">
              <Calendar className="h-3.5 w-3.5" />
              Built-In Interview Scheduler
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
              Scheduled Interviews
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Manage upcoming candidate interviews, meeting links, and automated invitation previews.
            </p>
          </div>
          <Link
            href="/employer/dashboard"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#464feb] px-4 py-2 text-xs font-semibold text-white hover:bg-[#3840d6]"
          >
            Schedule from Ranked Candidates
          </Link>
        </div>

        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
            <Loader2 className="h-6 w-6 animate-spin text-[#464feb] mx-auto mb-2" />
            Loading interviews...
          </div>
        ) : interviews.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
            <Calendar className="h-8 w-8 text-slate-300 mx-auto mb-2" />
            <p className="text-sm font-semibold text-slate-700">No interviews scheduled yet</p>
            <p className="text-xs text-slate-500 mt-1">
              Open Ranked Candidates to schedule a Google Meet, Zoom, or Teams interview.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {interviews.map((item) => (
              <div key={item.id} className="rounded-2xl border border-slate-200 bg-white p-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-bold text-slate-900">
                        {item.application.anonymousMode
                          ? `Candidate #${item.application.id.slice(-4).toUpperCase()}`
                          : item.candidate.name}
                      </h3>
                      <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-bold text-[#464feb]">
                        {item.application.matchScore}% Match
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          item.status === "COMPLETED"
                            ? "bg-emerald-50 text-emerald-700"
                            : item.status === "CANCELLED"
                              ? "bg-rose-50 text-rose-700"
                              : "bg-sky-50 text-sky-700"
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>

                    <p className="text-xs font-medium text-slate-600 mt-1">
                      Role: <strong className="text-slate-900">{item.job.title}</strong>
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {new Date(item.scheduledAt).toLocaleString()} ({item.durationMinutes} mins)
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Video className="h-3.5 w-3.5 text-[#464feb]" />
                        {item.platform.replace(/_/g, " ")}
                      </span>
                      {item.meetingLink.startsWith("http") ? (
                        <a
                          href={item.meetingLink}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 font-semibold text-[#464feb] hover:underline"
                        >
                          Join Link <ExternalLink className="h-3 w-3" />
                        </a>
                      ) : (
                        <span>{item.meetingLink}</span>
                      )}
                    </div>
                    {item.notes && (
                      <p className="text-xs text-slate-600 mt-2">Notes: {item.notes}</p>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {item.emailPreview && (
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedEmailId(expandedEmailId === item.id ? null : item.id)
                        }
                        className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                      >
                        {expandedEmailId === item.id ? "Hide Email" : "Email Preview"}
                      </button>
                    )}
                    {item.status === "SCHEDULED" && (
                      <>
                        <button
                          type="button"
                          onClick={() => updateStatus(item.id, "COMPLETED")}
                          className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" /> Complete
                        </button>
                        <button
                          type="button"
                          onClick={() => updateStatus(item.id, "CANCELLED")}
                          className="inline-flex items-center gap-1 rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                        >
                          <XCircle className="h-3.5 w-3.5" /> Cancel
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {expandedEmailId === item.id && item.emailPreview && (
                  <pre className="mt-4 whitespace-pre-wrap rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs text-slate-700 font-sans">
                    {item.emailPreview}
                  </pre>
                )}
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
