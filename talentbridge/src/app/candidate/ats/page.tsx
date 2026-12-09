"use client";

import React, { useEffect, useState } from "react";
import { Navbar } from "@/components/Navbar";
import { ScoreRing } from "@/components/ScoreRing";
import { TARGET_ROLES } from "@/lib/constants";
import type { AtsAnalysisResult } from "@/lib/ai-engine";
import {
  AlertCircle,
  CheckCircle2,
  FileSearch,
  FileText,
  Lightbulb,
  Loader2,
  Sparkles,
  Upload,
  XCircle,
} from "lucide-react";

const SAMPLE_CV = `Salome Adeyemi
salome@talentbridge.dev | +234 801 555 0194 | github.com/salome-dev

SUMMARY
Frontend Developer with 2 years of experience building responsive web interfaces using HTML, CSS, JavaScript, and React.

EXPERIENCE
Frontend Developer — BrightWave Digital (2024 – Present)
- Built 10+ responsive web pages with React and Tailwind CSS.
- Improved page speed by 28% across mobile browsers.

EDUCATION
B.Sc. Computer Science — University of Lagos

TECHNICAL SKILLS
HTML, CSS, JavaScript, React, Tailwind CSS, Git`;

export default function AtsAnalyzerPage() {
  const [targetRole, setTargetRole] = useState<string>("Full Stack Developer");
  const [resumeText, setResumeText] = useState<string>("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [analysis, setAnalysis] = useState<AtsAnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        const profile = data?.user?.candidateProfile;
        if (profile) {
          if (profile.targetRole) setTargetRole(profile.targetRole);
          if (profile.resumeText) setResumeText(profile.resumeText);
          if (profile.atsAnalysis) setAnalysis(profile.atsAnalysis);
        }
      })
      .catch(() => {});
  }, []);

  async function runAnalysis(e?: React.FormEvent) {
    e?.preventDefault();
    setLoading(true);
    setError(null);
    setSavedNotice(false);

    try {
      let res: Response;
      if (selectedFile) {
        const formData = new FormData();
        formData.append("file", selectedFile);
        formData.append("targetRole", targetRole);
        if (resumeText.trim()) formData.append("resumeText", resumeText.trim());
        res = await fetch("/api/ats/analyze", {
          method: "POST",
          body: formData,
        });
      } else {
        res = await fetch("/api/ats/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ resumeText, targetRole }),
        });
      }

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Analysis failed.");
        return;
      }
      setAnalysis(data.analysis);
      if (data.resumeText) setResumeText(data.resumeText);
      setSavedNotice(true);
    } catch {
      setError("Network error while analyzing CV.");
    } finally {
      setLoading(false);
    }
  }

  const breakdownItems = analysis
    ? [
        {
          label: "Technical Skills Alignment",
          score: analysis.breakdown.skillsAlignment,
          max: 35,
        },
        {
          label: "Impact Metrics & Action Verbs",
          score: analysis.breakdown.impactMetrics,
          max: 20,
        },
        {
          label: "Resume Sections & Depth",
          score: analysis.breakdown.sectionDepth,
          max: 20,
        },
        {
          label: "Contact & Portfolio Links",
          score: analysis.breakdown.contactStructure,
          max: 15,
        },
        {
          label: "Readability & Length",
          score: analysis.breakdown.readability,
          max: 10,
        },
      ]
    : [];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#464feb]/10 px-3 py-1 text-xs font-semibold text-[#464feb] mb-2">
            <Sparkles className="h-3.5 w-3.5" />
            AI Resume Intelligence
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
            AI CV Analysis &amp; ATS Score
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Upload your CV or paste resume text to get an instant 0–100 ATS
            score, missing keyword gaps, and tailored improvements.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left Input Panel */}
          <form
            onSubmit={runAnalysis}
            className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-5 h-fit"
          >
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Target Role Benchmark
              </label>
              <select
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium focus:border-[#464feb] focus:outline-none"
              >
                {TARGET_ROLES.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Upload CV File (.pdf, .txt, .md)
              </label>
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/70 px-4 py-5 text-center hover:border-[#464feb] hover:bg-[#464feb]/[0.02] transition-colors">
                <Upload className="h-6 w-6 text-[#464feb] mb-1.5" />
                <span className="text-xs font-semibold text-slate-800">
                  {selectedFile
                    ? selectedFile.name
                    : "Click to upload PDF or TXT resume"}
                </span>
                <span className="text-[11px] text-slate-500 mt-0.5">
                  Extracted skills automatically sync to your Candidate Profile
                </span>
                <input
                  type="file"
                  accept=".pdf,.txt,.md"
                  onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                  className="hidden"
                />
              </label>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-slate-700">
                  Or Paste Resume / CV Content
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedFile(null);
                    setResumeText(SAMPLE_CV);
                  }}
                  className="text-xs font-semibold text-[#464feb] hover:underline"
                >
                  Load Sample CV
                </button>
              </div>
              <textarea
                rows={10}
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
                placeholder="Paste your CV summary, work experience, projects, education, and skills..."
                className="w-full rounded-xl border border-slate-300 p-3 text-xs font-mono leading-relaxed focus:border-[#464feb] focus:outline-none"
              />
            </div>

            {error && (
              <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs font-medium text-rose-700">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || (!resumeText.trim() && !selectedFile)}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#464feb] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#3840d6] disabled:opacity-50 transition-colors"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <FileSearch className="h-4 w-4" />
              )}
              Analyze CV &amp; Calculate ATS Score
            </button>
          </form>

          {/* Right Analysis Panel */}
          <div className="lg:col-span-7 space-y-5">
            {!analysis ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-xs">
                <FileText className="h-12 w-12 text-slate-300 mx-auto mb-3" />
                <h3 className="text-base font-bold text-slate-900">
                  Ready to benchmark your resume
                </h3>
                <p className="mt-1 text-sm text-slate-500 max-w-md mx-auto">
                  Upload your CV or click &ldquo;Load Sample CV&rdquo; on the
                  left to see your ATS score, missing role keywords, and
                  actionable coaching tips.
                </p>
              </div>
            ) : (
              <>
                {/* Score Summary Card */}
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-6">
                    <ScoreRing score={analysis.score} size={124} label="ATS Score" />
                    <div className="flex-1 space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-[#464feb]/10 px-3 py-1 text-xs font-bold text-[#464feb]">
                          {analysis.grade}
                        </span>
                        <span className="text-xs font-medium text-slate-500">
                          Benchmark: {analysis.targetRole}
                        </span>
                        {savedNotice && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 border border-emerald-200">
                            <CheckCircle2 className="h-3 w-3" />
                            Synced to Profile
                          </span>
                        )}
                      </div>
                      <h2 className="text-lg font-bold text-slate-900">
                        {analysis.score >= 80
                          ? "Strong ATS compatibility!"
                          : analysis.score >= 65
                            ? "Good foundation — a few keywords will boost your ranking."
                            : "Needs optimization to pass automated screening."}
                      </h2>
                      <p className="text-xs text-slate-600">
                        Detected{" "}
                        <strong>{analysis.extractedSkills.length}</strong>{" "}
                        technical skills across your CV and profile.
                      </p>
                    </div>
                  </div>

                  {/* Breakdown */}
                  <div className="mt-6 grid gap-3 sm:grid-cols-2 border-t border-slate-100 pt-5">
                    {breakdownItems.map((b) => (
                      <div key={b.label} className="space-y-1">
                        <div className="flex justify-between text-xs font-medium">
                          <span className="text-slate-700">{b.label}</span>
                          <span className="font-bold text-slate-900">
                            {b.score} / {b.max}
                          </span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-[#464feb] transition-all duration-500"
                            style={{ width: `${(b.score / b.max) * 100}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Keywords Comparison */}
                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                    <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-1.5">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      Matched Keywords ({analysis.matchedKeywords.length})
                    </h3>
                    <div className="flex flex-wrap gap-1.5">
                      {analysis.matchedKeywords.length === 0 ? (
                        <p className="text-xs text-slate-500">
                          No benchmark keywords matched yet.
                        </p>
                      ) : (
                        analysis.matchedKeywords.map((kw) => (
                          <span
                            key={kw}
                            className="rounded-lg bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-xs font-medium text-emerald-700"
                          >
                            ✓ {kw}
                          </span>
                        ))
                      )}
                    </div>
                  </div>

                  <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                    <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-1.5">
                      <XCircle className="h-4 w-4 text-rose-500" />
                      Missing Keywords ({analysis.missingKeywords.length})
                    </h3>
                    <div className="flex flex-wrap gap-1.5">
                      {analysis.missingKeywords.length === 0 ? (
                        <p className="text-xs text-emerald-700 font-medium">
                          All core role keywords present!
                        </p>
                      ) : (
                        analysis.missingKeywords.map((kw) => (
                          <span
                            key={kw}
                            className="rounded-lg bg-rose-50 border border-rose-200 px-2.5 py-1 text-xs font-medium text-rose-700"
                          >
                            ✗ {kw}
                          </span>
                        ))
                      )}
                    </div>
                  </div>
                </div>

                {/* Suggestions */}
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                  <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-1.5">
                    <Lightbulb className="h-4 w-4 text-amber-500" />
                    AI Improvement Suggestions
                  </h3>
                  <ul className="space-y-2.5">
                    {analysis.suggestions.map((s, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 rounded-xl bg-amber-50/60 border border-amber-200/70 px-3.5 py-2.5 text-xs text-slate-800"
                      >
                        <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-amber-500 text-[10px] font-bold text-white">
                          {idx + 1}
                        </span>
                        {s}
                      </li>
                    ))}
                  </ul>
                </div>
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
