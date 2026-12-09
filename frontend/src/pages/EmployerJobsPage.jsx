import React, { useEffect, useState } from "react";
import { DashboardLayout } from "../layouts/DashboardLayout";
import { apiRequest, formatSalary } from "../services/api";
import { EMPLOYER_NAV } from "../utils/navConfig";
import { Loader2, PlusCircle, Trash2 } from "lucide-react";

export function EmployerJobsPage() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState(null);

  const [title, setTitle] = useState("");
  const [location, setLocation] = useState("Remote");
  const [workMode, setWorkMode] = useState("REMOTE");
  const [experienceLevel, setExperienceLevel] = useState("MID");
  const [minExperienceYears, setMinExperienceYears] = useState(2);
  const [salaryMin, setSalaryMin] = useState(85000);
  const [salaryMax, setSalaryMax] = useState(120000);
  const [requiredSkills, setRequiredSkills] = useState("React, TypeScript, Node.js, PostgreSQL");
  const [description, setDescription] = useState("");

  async function loadJobs() {
    setLoading(true);
    try {
      const data = await apiRequest("/api/jobs?mine=true");
      setJobs(data.jobs || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadJobs();
  }, []);

  async function handleCreate(e) {
    e.preventDefault();
    setCreating(true);
    setError(null);
    try {
      await apiRequest("/api/jobs", {
        method: "POST",
        body: JSON.stringify({
          title,
          location,
          workMode,
          experienceLevel,
          minExperienceYears,
          salaryMin,
          salaryMax,
          requiredSkills,
          description,
        }),
      });
      setTitle("");
      setDescription("");
      await loadJobs();
    } catch (err) {
      setError(err.message || "Failed to publish job.");
    } finally {
      setCreating(false);
    }
  }

  async function toggleStatus(job) {
    const nextStatus = job.status === "OPEN" ? "CLOSED" : "OPEN";
    await apiRequest(`/api/jobs/${job.id}`, {
      method: "PUT",
      body: JSON.stringify({ status: nextStatus }),
    });
    setJobs((prev) =>
      prev.map((j) => (j.id === job.id ? { ...j, status: nextStatus } : j))
    );
  }

  async function removeJob(jobId) {
    await apiRequest(`/api/jobs/${jobId}`, { method: "DELETE" });
    setJobs((prev) => prev.filter((j) => j.id !== jobId));
  }

  return (
    <DashboardLayout
      title="Job Postings Management"
      subtitle="Create new roles, close filled positions, and manage required skills for AI ranking."
      navItems={EMPLOYER_NAV}
    >
      <div className="grid gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleCreate}
          className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 space-y-3.5 h-fit"
        >
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <PlusCircle className="h-4 w-4 text-[#464feb]" />
            Post a New Job
          </h2>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Job Title (e.g. Backend Engineer)"
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
          <div className="grid grid-cols-2 gap-2.5">
            <input
              type="text"
              required
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Location"
              className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
            />
            <select
              value={workMode}
              onChange={(e) => setWorkMode(e.target.value)}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
            >
              <option value="REMOTE">Remote</option>
              <option value="HYBRID">Hybrid</option>
              <option value="ONSITE">Onsite</option>
            </select>
          </div>
          <div className="grid grid-cols-3 gap-2.5">
            <select
              value={experienceLevel}
              onChange={(e) => setExperienceLevel(e.target.value)}
              className="rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs"
            >
              <option value="ENTRY">Entry</option>
              <option value="MID">Mid</option>
              <option value="SENIOR">Senior</option>
            </select>
            <input
              type="number"
              value={salaryMin}
              onChange={(e) => setSalaryMin(Number(e.target.value))}
              placeholder="Min $"
              className="rounded-xl border border-slate-300 px-2.5 py-2 text-xs"
            />
            <input
              type="number"
              value={salaryMax}
              onChange={(e) => setSalaryMax(Number(e.target.value))}
              placeholder="Max $"
              className="rounded-xl border border-slate-300 px-2.5 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Required Skills (comma separated)
            </label>
            <input
              type="text"
              value={requiredSkills}
              onChange={(e) => setRequiredSkills(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <textarea
            rows={4}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Role responsibilities and architecture focus..."
            className="w-full rounded-xl border border-slate-300 p-3 text-xs"
          />
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
              {error}
            </div>
          )}
          <button
            type="submit"
            disabled={creating}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#464feb] py-2.5 text-sm font-semibold text-white hover:bg-[#3840d6]"
          >
            {creating && <Loader2 className="h-4 w-4 animate-spin" />}
            Publish Job
          </button>
        </form>

        <div className="lg:col-span-7 space-y-3">
          {loading ? (
            <div className="flex justify-center py-20">
              <Loader2 className="h-7 w-7 animate-spin text-[#464feb]" />
            </div>
          ) : (
            jobs.map((job) => (
              <div
                key={job.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-slate-900">
                      {job.title}
                    </h3>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        job.status === "OPEN"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {job.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {job.location} · {formatSalary(job.salaryMin, job.salaryMax)} ·{" "}
                    {job.applicantCount} applicants
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => toggleStatus(job)}
                    className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    {job.status === "OPEN" ? "Close Job" : "Reopen"}
                  </button>
                  <button
                    type="button"
                    onClick={() => removeJob(job.id)}
                    className="rounded-xl border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
