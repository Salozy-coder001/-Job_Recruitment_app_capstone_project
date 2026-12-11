import React, { useEffect, useState } from "react";
import { DashboardLayout } from "../layouts/DashboardLayout";
import { ScoreRing } from "../components/ScoreRing";
import { useAuth } from "../hooks/useAuth";
import { apiRequest, downloadAuthenticatedFile } from "../services/api";
import { SEEKER_NAV } from "../utils/navConfig";
import {
  CheckCircle2,
  Download,
  FileSearch,
  Lightbulb,
  Loader2,
  Upload,
  XCircle,
} from "lucide-react";

const SAMPLE_CV = `Salome Adeyemi
salome@talentbridge.dev | +234 801 555 0194 | github.com/salome-dev

SUMMARY
Frontend Developer with 2 years of experience building React and JavaScript apps.

EXPERIENCE
Frontend Developer — BrightWave Digital (2024 – Present)
- Built 10+ responsive web pages with React and Tailwind CSS.
- Improved page load speed by 28%.

EDUCATION
B.Sc. Computer Science

SKILLS
HTML, CSS, JavaScript, React, Tailwind CSS, Git`;

export function SeekerResumeAtsPage() {
  const { user, refreshUser } = useAuth();
  const [targetRole, setTargetRole] = useState("Full Stack Developer");
  const [resumeText, setResumeText] = useState("");
  const [file, setFile] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (user?.jobSeekerProfile?.atsAnalysis) {
      setAnalysis(user.jobSeekerProfile.atsAnalysis);
    }
    if (user) {
      apiRequest("/api/users/profile")
        .then((d) => {
          setResumes(d.resumes || []);
          const savedText = d.resumes?.[0]?.extractedText || "";
          // Filter out previously corrupted raw-PDF stream saves if any
          if (savedText && !savedText.includes("D:2026") && !savedText.includes("endstream")) {
            setResumeText(savedText);
          }
        })
        .catch(() => {});
    }
  }, [user]);

  async function handleAnalyze(e) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      let data;
      if (file) {
        const fd = new FormData();
        fd.append("file", file);
        fd.append("targetRole", targetRole);
        const endpoint = user ? "/api/resume/upload" : "/api/ats/analyze";
        data = await apiRequest(endpoint, {
          method: "POST",
          body: fd,
        });
        const nextText = data.resume?.extractedText || data.extractedText;
        if (nextText) setResumeText(nextText);
        if (data.resume) {
          setResumes((prev) => [data.resume, ...prev]);
        }
        setFile(null);
      } else {
        data = await apiRequest("/api/ats/analyze", {
          method: "POST",
          body: JSON.stringify({ resumeText, targetRole }),
        });
      }
      setAnalysis(data.analysis);
      await refreshUser().catch(() => {});
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <DashboardLayout
      title="Resume Management & AI ATS Analyzer"
      subtitle="Upload your CV, download stored versions, and get instant 0–100 ATS keyword scoring."
      navItems={user ? SEEKER_NAV : []}
    >
      <div className="grid gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleAnalyze}
          className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs space-y-4 h-fit"
        >
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Target Role
            </label>
            <select
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <option value="Full Stack Developer">Full Stack Developer</option>
              <option value="Frontend Developer">Frontend Developer</option>
              <option value="Backend Engineer">Backend Engineer</option>
              <option value="UI/UX Designer">UI/UX Designer</option>
              <option value="Data Analyst">Data Analyst</option>
              <option value="DevOps Engineer">DevOps Engineer</option>
            </select>
          </div>

          <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-5 text-center hover:border-[#464feb]">
            <Upload className="h-6 w-6 text-[#464feb] mb-1" />
            <span className="text-xs font-semibold text-slate-800 break-all">
              {file ? file.name : "Upload CV (.pdf, .docx, .txt, .md)"}
            </span>
            <input
              type="file"
              accept=".pdf,.docx,.txt,.md"
              onChange={(e) => {
                setFile(e.target.files?.[0] || null);
                setError(null);
              }}
              className="hidden"
            />
          </label>

          <div>
            <div className="flex justify-between mb-1">
              <label className="text-xs font-semibold text-slate-700">
                Or Paste CV Text
              </label>
              <button
                type="button"
                onClick={() => {
                  setFile(null);
                  setResumeText(SAMPLE_CV);
                }}
                className="text-xs font-semibold text-[#464feb] hover:underline"
              >
                Load Sample CV
              </button>
            </div>
            <textarea
              rows={9}
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
              placeholder="Paste resume content..."
              className="w-full rounded-xl border border-slate-300 p-3 text-xs font-mono"
            />
          </div>

          {error && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || (!resumeText.trim() && !file)}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#464feb] py-2.5 text-sm font-semibold text-white hover:bg-[#3840d6] disabled:opacity-50"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileSearch className="h-4 w-4" />}
            Analyze CV &amp; Calculate ATS Score
          </button>

          {resumes.length > 0 && (
            <div className="border-t border-slate-100 pt-4">
              <p className="text-xs font-bold text-slate-700 mb-2">
                Stored Resumes
              </p>
              <div className="space-y-1.5">
                {resumes.slice(0, 3).map((r) => (
                  <div
                    key={r.id}
                    className="flex items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2 text-xs"
                  >
                    <span className="min-w-0 flex-1 truncate font-medium text-slate-800">
                      {r.fileName} ({r.atsScore ?? "—"}%)
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        downloadAuthenticatedFile(
                          `/api/resume/${r.id}/download`,
                          r.fileName
                        )
                      }
                      className="inline-flex shrink-0 whitespace-nowrap items-center gap-1 font-semibold text-[#464feb] hover:underline"
                    >
                      <Download className="h-3.5 w-3.5 shrink-0" />
                      Download
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </form>

        <div className="lg:col-span-7 space-y-5">
          {!analysis ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
              Upload or paste your CV to view your 0–100 ATS score and keyword analysis.
            </div>
          ) : (
            <>
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs flex flex-col sm:flex-row items-center gap-6">
                <ScoreRing score={analysis.score} size={120} label="ATS Score" />
                <div className="flex-1 space-y-1.5">
                  <span className="rounded-full bg-[#464feb]/10 px-3 py-1 text-xs font-bold text-[#464feb]">
                    {analysis.grade} · {analysis.targetRole}
                  </span>
                  <h2 className="text-lg font-bold text-slate-900">
                    Detected {analysis.extractedSkills.length} technical skills
                  </h2>
                  <p className="text-xs text-slate-600">
                    Matched {analysis.matchedKeywords.length} core keywords;{" "}
                    {analysis.missingKeywords.length} missing keywords identified.
                  </p>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-slate-200 bg-white p-5">
                  <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    Matched Keywords
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {analysis.matchedKeywords.map((k) => (
                      <span
                        key={k}
                        className="rounded-lg bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-xs font-medium text-emerald-700"
                      >
                        ✓ {k}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5">
                  <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-1.5">
                    <XCircle className="h-4 w-4 text-rose-500" />
                    Missing Keywords
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {analysis.missingKeywords.map((k) => (
                      <span
                        key={k}
                        className="rounded-lg bg-rose-50 border border-rose-200 px-2.5 py-1 text-xs font-medium text-rose-700"
                      >
                        ✗ {k}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-1.5">
                  <Lightbulb className="h-4 w-4 text-amber-500" />
                  Suggestions to Improve Score
                </h3>
                <ul className="space-y-2">
                  {analysis.suggestions.map((s, i) => (
                    <li
                      key={i}
                      className="rounded-xl bg-amber-50/70 border border-amber-200 px-3.5 py-2.5 text-xs text-slate-800"
                    >
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
            </>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
