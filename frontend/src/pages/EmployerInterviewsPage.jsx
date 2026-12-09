import React, { useEffect, useState } from "react";
import { DashboardLayout } from "../layouts/DashboardLayout";
import { apiRequest } from "../services/api";
import { EMPLOYER_NAV } from "../utils/navConfig";
import { Calendar, ExternalLink, Loader2, Video, XCircle } from "lucide-react";

export function EmployerInterviewsPage() {
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    apiRequest("/api/interviews?segment=VENDOR")
      .then((d) => setInterviews(d.interviews || []))
      .catch((err) => setError(err.message || "Failed to load interviews."))
      .finally(() => setLoading(false));
  }, []);

  async function cancelInterview(id) {
    setError(null);
    try {
      await apiRequest(`/api/interviews/${id}`, { method: "DELETE" });
      setInterviews((prev) =>
        prev.map((i) => (i.id === id ? { ...i, status: "CANCELLED" } : i))
      );
    } catch (err) {
      setError(err.message || "Failed to cancel interview.");
    }
  }

  return (
    <DashboardLayout
      title="Interview Schedule"
      subtitle="Manage upcoming Google Meet, Zoom, and Teams interviews with automated candidate notifications."
      navItems={EMPLOYER_NAV}
    >
      {error && (
        <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700">
          {error}
        </div>
      )}
      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="h-7 w-7 animate-spin text-[#464feb]" />
        </div>
      ) : interviews.length === 0 ? (
        <div className="rounded-2xl border bg-white p-12 text-center text-sm text-slate-500">
          No interviews scheduled yet. Open Ranked Applicants to schedule one.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {interviews.map((iv) => (
            <div
              key={iv.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3"
            >
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-xs font-bold text-[#464feb]">
                    {iv.job.title}
                  </span>
                  <h3 className="text-base font-bold text-slate-900">
                    {iv.application?.anonymousMode
                      ? "Anonymous Candidate"
                      : iv.seeker.name}
                  </h3>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                    iv.status === "CANCELLED"
                      ? "bg-rose-50 text-rose-700"
                      : "bg-emerald-50 text-emerald-700"
                  }`}
                >
                  {iv.status}
                </span>
              </div>

              <div className="flex items-center gap-2 text-xs text-slate-700 font-medium">
                <Calendar className="h-4 w-4 text-[#464feb]" />
                {new Date(iv.scheduledAt).toLocaleString("en-US", {
                  dateStyle: "full",
                  timeStyle: "short",
                })}{" "}
                ({iv.durationMinutes}m · {iv.platform.replace("_", " ")})
              </div>

              {iv.notes && <p className="text-xs text-slate-600">{iv.notes}</p>}

              <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                <a
                  href={iv.meetingLink}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#464feb] px-3.5 py-2 text-xs font-semibold text-white"
                >
                  <Video className="h-3.5 w-3.5" />
                  Join Link <ExternalLink className="h-3 w-3" />
                </a>

                {iv.status !== "CANCELLED" && (
                  <button
                    type="button"
                    onClick={() => cancelInterview(iv.id)}
                    className="inline-flex items-center gap-1 rounded-xl border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    Cancel
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
