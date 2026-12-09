import React, { useEffect, useState } from "react";
import { DashboardLayout } from "../layouts/DashboardLayout";
import { ScoreRing } from "../components/ScoreRing";
import { apiRequest } from "../services/api";
import { SEEKER_NAV } from "../utils/navConfig";
import { CheckCircle2, Lightbulb, Loader2, MessageSquareCode, Send } from "lucide-react";

export function SeekerInterviewPracticePage() {
  const [role, setRole] = useState("Frontend Developer");
  const [questions, setQuestions] = useState([]);
  const [activeQ, setActiveQ] = useState(null);
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    apiRequest("/api/recommendations/interview/questions", {
      method: "POST",
      body: JSON.stringify({ role }),
    }).then((d) => {
      setQuestions(d.questions || []);
      setActiveQ(d.questions?.[0] || null);
      setAnswer("");
      setFeedback(null);
    });
  }, [role]);

  async function evaluateAnswer(e) {
    e.preventDefault();
    if (!activeQ) return;
    setLoading(true);
    try {
      const data = await apiRequest("/api/recommendations/interview/evaluate", {
        method: "POST",
        body: JSON.stringify({ role, questionId: activeQ.id, answer }),
      });
      setFeedback(data.feedback);
    } finally {
      setLoading(false);
    }
  }

  return (
    <DashboardLayout
      title="AI Interview Simulator & Feedback"
      subtitle="Practice role-specific technical questions and receive instant AI coaching and score reports."
      navItems={SEEKER_NAV}
    >
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-4 space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Select Interview Role
            </label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium"
            >
              <option value="Frontend Developer">Frontend Developer</option>
              <option value="Full Stack Developer">Full Stack Developer</option>
              <option value="Backend Engineer">Backend Engineer</option>
            </select>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Practice Questions
            </p>
            {questions.map((q, i) => (
              <button
                key={q.id}
                type="button"
                onClick={() => {
                  setActiveQ(q);
                  setAnswer("");
                  setFeedback(null);
                }}
                className={`w-full rounded-xl border p-3 text-left text-xs transition-colors ${
                  activeQ?.id === q.id
                    ? "border-[#464feb] bg-[#464feb]/5 font-semibold text-slate-900"
                    : "border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >
                Q{i + 1}: {q.question}
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-8 space-y-5">
          {activeQ && (
            <form
              onSubmit={evaluateAnswer}
              className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4"
            >
              <div className="flex items-start gap-2.5">
                <MessageSquareCode className="h-5 w-5 text-[#464feb] mt-0.5 shrink-0" />
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#464feb]">
                    {role} Mock Question
                  </span>
                  <h2 className="text-base font-bold text-slate-900 mt-0.5">
                    {activeQ.question}
                  </h2>
                </div>
              </div>

              <textarea
                rows={6}
                required
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder="Type your interview answer here as if speaking to a senior engineer..."
                className="w-full rounded-xl border border-slate-300 p-3.5 text-sm focus:border-[#464feb] focus:outline-none"
              />

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={loading || answer.trim().length < 5}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#464feb] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#3840d6] disabled:opacity-50"
                >
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                  Evaluate My Answer
                </button>
              </div>
            </form>
          )}

          {feedback && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
              <div className="flex flex-col sm:flex-row items-center gap-6">
                <ScoreRing score={feedback.score} size={110} label="Score" />
                <div>
                  <span className="rounded-full bg-[#464feb]/10 px-3 py-1 text-xs font-bold text-[#464feb]">
                    {feedback.verdict}
                  </span>
                  <h3 className="text-lg font-bold text-slate-900 mt-2">
                    AI Evaluation Report
                  </h3>
                  <p className="text-xs text-slate-600 mt-1">
                    Key concepts detected:{" "}
                    {feedback.coveredConcepts.length > 0
                      ? feedback.coveredConcepts.join(", ")
                      : "None yet"}
                  </p>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl bg-emerald-50/70 border border-emerald-200 p-4">
                  <p className="text-xs font-bold text-emerald-800 mb-2 flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4" />
                    Strengths
                  </p>
                  <ul className="space-y-1 text-xs text-emerald-900">
                    {feedback.strengths.map((s, i) => (
                      <li key={i}>• {s}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl bg-amber-50/70 border border-amber-200 p-4">
                  <p className="text-xs font-bold text-amber-800 mb-2 flex items-center gap-1.5">
                    <Lightbulb className="h-4 w-4" />
                    How to Level Up
                  </p>
                  <ul className="space-y-1 text-xs text-amber-900">
                    {feedback.improvements.map((s, i) => (
                      <li key={i}>• {s}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
