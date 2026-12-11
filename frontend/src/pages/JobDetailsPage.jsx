import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { MainLayout } from "../layouts/MainLayout";
import { useAuth } from "../hooks/useAuth";
import { apiRequest, formatSalary } from "../services/api";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  EyeOff,
  FileText,
  Loader2,
  MapPin,
  ShieldCheck,
  Star,
  Upload,
  X,
} from "lucide-react";

export function JobDetailsPage() {
  const { id } = useParams();
  const { user, segments } = useAuth();
  const navigate = useNavigate();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [coverLetter, setCoverLetter] = useState("");
  const [coverFileName, setCoverFileName] = useState("");
  const [resumeFile, setResumeFile] = useState(null);
  const [anonymousMode, setAnonymousMode] = useState(false);
  const [applying, setApplying] = useState(false);
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);

  // Company review form
  const [rating, setRating] = useState(5);
  const [pros, setPros] = useState("");
  const [cons, setCons] = useState("");
  const [reviewSaving, setReviewSaving] = useState(false);
  const [reviewError, setReviewError] = useState(null);

  useEffect(() => {
    apiRequest(`/api/jobs/${id}`)
      .then((d) => setJob(d.job))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  async function handleCoverLetterFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setCoverFileName(file.name);
    try {
      const text = await file.text();
      if (text.trim()) {
        setCoverLetter(text.trim().slice(0, 5000));
      }
    } catch {
      setCoverLetter((prev) => prev || `Attached cover letter file: ${file.name}`);
    }
  }

  async function handleApply(e) {
    e.preventDefault();
    if (!user) {
      navigate("/login");
      return;
    }
    setApplying(true);
    setError(null);
    try {
      let uploadedResumeId = undefined;
      if (resumeFile) {
        const fd = new FormData();
        fd.append("file", resumeFile);
        fd.append("targetRole", job.title);
        fd.append("allowFallback", "true");
        const up = await apiRequest("/api/resume/upload", {
          method: "POST",
          body: fd,
        });
        uploadedResumeId = up.resume?.id;
      }

      await apiRequest("/api/applications", {
        method: "POST",
        body: JSON.stringify({
          jobId: job.id,
          coverLetter,
          resumeId: uploadedResumeId,
          anonymousMode,
        }),
      });
      setJob((prev) => ({ ...prev, alreadyApplied: true }));
      setMessage("Application submitted! Track your progress live in Application Tracker.");
    } catch (err) {
      setError(err.message);
    } finally {
      setApplying(false);
    }
  }

  async function handleReview(e) {
    e.preventDefault();
    if (!user) return;
    setReviewSaving(true);
    setReviewError(null);
    try {
      const data = await apiRequest(`/api/companies/${job.company.id}/reviews`, {
        method: "POST",
        body: JSON.stringify({ rating, pros, cons }),
      });
      setJob((prev) => ({
        ...prev,
        companyReviews: [data.review, ...(prev.companyReviews || [])],
      }));
      setPros("");
      setCons("");
    } catch (err) {
      setReviewError(err.message || "Failed to post interview review.");
    } finally {
      setReviewSaving(false);
    }
  }

  return (
    <MainLayout>
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <Link
          to="/jobs"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 mb-4"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Jobs
        </Link>

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="h-7 w-7 animate-spin text-[#464feb]" />
          </div>
        ) : !job ? (
          <div className="rounded-2xl border bg-white p-10 text-center text-sm text-slate-500">
            Job not found.
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-8 space-y-6">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-bold text-[#464feb]">
                    {job.company.name}
                  </span>
                  {job.company.verificationStatus === "VERIFIED" && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      Verified Company
                    </span>
                  )}
                </div>
                <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold text-slate-900">
                  {job.title}
                </h1>
                <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-4 w-4" />
                    {job.location} ({job.workMode})
                  </span>
                  <span>{formatSalary(job.salaryMin, job.salaryMax)}</span>
                  <span>{job.minExperienceYears}+ yrs experience</span>
                </div>

                <div className="mt-6 space-y-5 border-t border-slate-100 pt-5">
                  <div>
                    <h2 className="text-sm font-bold text-slate-900 mb-2">
                      Role Description
                    </h2>
                    <p className="text-sm text-slate-700 leading-relaxed">
                      {job.description}
                    </p>
                  </div>

                  {job.requirements.length > 0 && (
                    <div>
                      <h2 className="text-sm font-bold text-slate-900 mb-2">
                        Requirements
                      </h2>
                      <ul className="list-disc pl-5 space-y-1 text-sm text-slate-700">
                        {job.requirements.map((r, i) => (
                          <li key={i}>{r}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {job.benefits.length > 0 && (
                    <div>
                      <h2 className="text-sm font-bold text-slate-900 mb-2">
                        Benefits &amp; Perks
                      </h2>
                      <ul className="list-disc pl-5 space-y-1 text-sm text-slate-700">
                        {job.benefits.map((b, i) => (
                          <li key={i}>{b}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>

              {/* Company Reviews */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs space-y-4">
                <h2 className="text-base font-bold text-slate-900">
                  Company Interview Reputation ({job.company.name})
                </h2>

                {(job.companyReviews || []).length === 0 ? (
                  <p className="text-xs text-slate-500">No interview reviews yet.</p>
                ) : (
                  <div className="space-y-3">
                    {job.companyReviews.map((rev) => (
                      <div
                        key={rev.id}
                        className="rounded-xl border border-slate-100 bg-slate-50 p-4 text-xs space-y-1"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-slate-900">
                            {rev.user?.name || "Candidate"}
                          </span>
                          <span className="inline-flex items-center gap-1 font-bold text-amber-600">
                            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                            {rev.rating}/5
                          </span>
                        </div>
                        <p className="text-emerald-700">
                          <strong>Pros:</strong> {rev.pros}
                        </p>
                        <p className="text-rose-700">
                          <strong>Cons:</strong> {rev.cons}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                {segments.customer && !job.isOwnVendorJob && (
                  <form
                    onSubmit={handleReview}
                    className="border-t border-slate-100 pt-4 space-y-3"
                  >
                    <p className="text-xs font-semibold text-slate-800">
                      Share your interview experience
                    </p>
                    {reviewError && (
                      <p className="rounded-lg bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-700">
                        {reviewError}
                      </p>
                    )}
                    <div className="flex flex-wrap gap-2">
                      <select
                        value={rating}
                        onChange={(e) => setRating(Number(e.target.value))}
                        className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                      >
                        {[5, 4, 3, 2, 1].map((n) => (
                          <option key={n} value={n}>
                            {n} Stars
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        required
                        value={pros}
                        onChange={(e) => setPros(e.target.value)}
                        placeholder="Pros (e.g. Fast feedback)"
                        className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                      />
                      <input
                        type="text"
                        required
                        value={cons}
                        onChange={(e) => setCons(e.target.value)}
                        placeholder="Cons (e.g. Long process)"
                        className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                      />
                      <button
                        type="submit"
                        disabled={reviewSaving}
                        className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white"
                      >
                        Post
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>

            {/* Right Sidebar: Skill Gap & Apply */}
            <div className="lg:col-span-4 space-y-5">
              {job.matchBreakdown && (
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Your Role Match
                    </span>
                    <span className="text-2xl font-extrabold text-[#464feb]">
                      {job.matchScore}%
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mb-3">
                    Skill Gap Breakdown:
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {job.requiredSkills.map((s) => {
                      const has = job.matchBreakdown.matchedSkills
                        .map((x) => x.toLowerCase())
                        .includes(s.toLowerCase());
                      return (
                        <span
                          key={s}
                          className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-xs font-medium ${
                            has
                              ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                              : "bg-rose-50 border-rose-200 text-rose-700"
                          }`}
                        >
                          {has ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
                          {s}
                        </span>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
                <h2 className="text-base font-bold text-slate-900 mb-3">
                  Apply for this Role
                </h2>

                {message && (
                  <div className="mb-3 rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs font-medium text-emerald-800">
                    <CheckCircle2 className="h-4 w-4 inline mr-1" />
                    {message}{" "}
                    <Link to="/seeker/applications" className="underline font-bold">
                      Open Tracker →
                    </Link>
                  </div>
                )}

                {error && (
                  <div className="mb-3 rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700">
                    {error}
                  </div>
                )}

                {job.alreadyApplied ? (
                  <Link
                    to="/seeker/applications"
                    className="block w-full rounded-xl bg-emerald-600 py-2.5 text-center text-xs font-semibold text-white"
                  >
                    Applied · Track Status
                  </Link>
                ) : job.isOwnVendorJob ? (
                  <div className="space-y-3">
                    <p className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800">
                      This listing belongs to your own Employer company profile. You can apply as a candidate to <strong>other companies&apos;</strong> jobs.
                    </p>
                    <Link
                      to="/employer/applicants"
                      className="block w-full rounded-xl bg-slate-900 py-2.5 text-center text-xs font-semibold text-white"
                    >
                      Manage Applicants in Employer Hub →
                    </Link>
                  </div>
                ) : segments.admin ? (
                  <p className="text-xs text-slate-500">
                    Admin accounts moderate listings rather than applying.
                  </p>
                ) : (
                  <form onSubmit={handleApply} className="space-y-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                        Upload Resume / CV (optional — defaults to profile CV)
                      </label>
                      <label className="flex items-center justify-between gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-600 cursor-pointer hover:border-[#464feb]">
                        <span className="inline-flex items-center gap-1.5 truncate">
                          <Upload className="h-3.5 w-3.5 text-[#464feb] shrink-0" />
                          <span className="truncate">
                            {resumeFile ? resumeFile.name : "Choose .pdf, .txt, or .md resume"}
                          </span>
                        </span>
                        <input
                          type="file"
                          accept=".pdf,.txt,.md,.doc,.docx"
                          onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
                          className="sr-only"
                        />
                      </label>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-[11px] font-semibold text-slate-700">
                          Cover Letter
                        </label>
                        <label className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#464feb] cursor-pointer hover:underline">
                          <FileText className="h-3 w-3" />
                          {coverFileName ? coverFileName : "Upload .txt/.md"}
                          <input
                            type="file"
                            accept=".txt,.md"
                            onChange={handleCoverLetterFile}
                            className="sr-only"
                          />
                        </label>
                      </div>
                      <textarea
                        rows={4}
                        value={coverLetter}
                        onChange={(e) => setCoverLetter(e.target.value)}
                        placeholder="Write or upload your cover letter explaining why you're a strong fit..."
                        className="w-full rounded-xl border border-slate-300 p-3 text-xs focus:border-[#464feb] focus:outline-none"
                      />
                    </div>
                    <label className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3 cursor-pointer text-xs">
                      <input
                        type="checkbox"
                        checked={anonymousMode}
                        onChange={(e) => setAnonymousMode(e.target.checked)}
                        className="mt-0.5"
                      />
                      <span>
                        <strong className="inline-flex items-center gap-1 text-slate-900">
                          <EyeOff className="h-3.5 w-3.5 text-[#464feb]" />
                          Anonymous Screening Mode
                        </strong>
                        <span className="block text-[11px] text-slate-500">
                          Hide name &amp; email during initial ranking.
                        </span>
                      </span>
                    </label>
                    <button
                      type="submit"
                      disabled={applying}
                      className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#464feb] py-2.5 text-sm font-semibold text-white hover:bg-[#3840d6]"
                    >
                      {applying && <Loader2 className="h-4 w-4 animate-spin" />}
                      {user ? "Submit Application" : "Sign In to Apply"}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </MainLayout>
  );
}
