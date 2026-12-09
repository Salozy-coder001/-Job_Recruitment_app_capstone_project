import React, { useEffect, useState } from "react";
import { DashboardLayout } from "../layouts/DashboardLayout";
import { apiRequest } from "../services/api";
import { SEEKER_NAV } from "../utils/navConfig";
import { BookOpen, CheckCircle2, Circle, Compass, Loader2 } from "lucide-react";

export function SeekerRoadmapPage() {
  const [targetLevel, setTargetLevel] = useState("Full Stack Developer");
  const [roadmap, setRoadmap] = useState(null);
  const [loading, setLoading] = useState(true);

  async function loadRoadmap(target) {
    setLoading(true);
    try {
      const data = await apiRequest(
        `/api/recommendations/skills?targetLevel=${encodeURIComponent(target)}`
      );
      setRoadmap(data.roadmap);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadRoadmap(targetLevel);
  }, [targetLevel]);

  return (
    <DashboardLayout
      title="AI Career Roadmap & Learning Hub"
      subtitle="Step-by-step skill progression and recommended courses to reach your target role."
      navItems={SEEKER_NAV}
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex items-center gap-3">
          <Compass className="h-6 w-6 text-[#464feb]" />
          <div>
            <p className="text-xs font-semibold text-slate-500">
              Current Level: {roadmap?.currentLevel || "Junior Developer"}
            </p>
            <p className="text-sm font-bold text-slate-900">
              Career Goal: {targetLevel}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={targetLevel}
            onChange={(e) => setTargetLevel(e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold"
          >
            <option value="Full Stack Developer">Full Stack Developer</option>
            <option value="Frontend Developer">Frontend Developer</option>
            <option value="Backend Engineer">Backend Engineer</option>
            <option value="UI/UX Designer">UI/UX Designer</option>
            <option value="Data Analyst">Data Analyst</option>
            <option value="DevOps Engineer">DevOps Engineer</option>
          </select>

          {roadmap && (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2 text-xs font-bold text-emerald-700">
              {roadmap.readiness}% Ready ({roadmap.completedCount}/{roadmap.totalSteps})
            </div>
          )}
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="h-7 w-7 animate-spin text-[#464feb]" />
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {roadmap?.steps.map((s) => (
            <div
              key={s.step}
              className={`rounded-2xl border p-5 ${
                s.completed
                  ? "border-emerald-200 bg-emerald-50/40"
                  : "border-slate-200 bg-white"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  {s.completed ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
                  ) : (
                    <Circle className="h-5 w-5 text-slate-300 shrink-0" />
                  )}
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      Step {s.step}
                    </span>
                    <h3 className="text-base font-bold text-slate-900">
                      {s.skill}
                    </h3>
                  </div>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                    s.completed
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-amber-100 text-amber-800"
                  }`}
                >
                  {s.completed ? "Completed" : "Skill Gap"}
                </span>
              </div>

              <p className="mt-2.5 text-xs text-slate-600">{s.milestone}</p>

              {!s.completed && (
                <div className="mt-3 flex items-center justify-between rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#464feb]">
                    <BookOpen className="h-3.5 w-3.5" />
                    {s.course}
                  </span>
                  <span className="text-slate-500">
                    {s.provider} · {s.duration}
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
