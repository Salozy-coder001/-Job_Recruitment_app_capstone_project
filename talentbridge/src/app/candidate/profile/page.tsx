"use client";

import React, { useEffect, useState } from "react";
import { Navbar } from "@/components/Navbar";
import { VideoIntroRecorder } from "@/components/VideoIntroRecorder";
import { EDUCATION_LEVELS, TARGET_ROLES } from "@/lib/constants";
import { CheckCircle2, Loader2, Plus, Save, X } from "lucide-react";

export default function CandidateProfilePage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [bio, setBio] = useState("");
  const [headline, setHeadline] = useState("");
  const [targetRole, setTargetRole] = useState("Full Stack Developer");
  const [experienceYears, setExperienceYears] = useState(0);
  const [educationLevel, setEducationLevel] = useState("BACHELORS");
  const [skills, setSkills] = useState<string[]>([]);
  const [certifications, setCertifications] = useState<string[]>([]);
  const [newSkill, setNewSkill] = useState("");
  const [newCert, setNewCert] = useState("");
  const [videoIntroUrl, setVideoIntroUrl] = useState<string | null>(null);
  const [videoIntroDuration, setVideoIntroDuration] = useState<number | null>(
    null
  );

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        const u = data?.user;
        if (u) {
          setName(u.name || "");
          setLocation(u.location || "");
          setBio(u.bio || "");
          if (u.candidateProfile) {
            setHeadline(u.candidateProfile.headline || "");
            setTargetRole(
              u.candidateProfile.targetRole || "Full Stack Developer"
            );
            setExperienceYears(u.candidateProfile.experienceYears ?? 0);
            setEducationLevel(
              u.candidateProfile.educationLevel || "BACHELORS"
            );
            setSkills(u.candidateProfile.skills || []);
            setCertifications(u.candidateProfile.certifications || []);
            setVideoIntroUrl(u.candidateProfile.videoIntroUrl || null);
            setVideoIntroDuration(
              u.candidateProfile.videoIntroDuration || null
            );
          }
        }
      })
      .finally(() => setLoading(false));
  }, []);

  function addSkill() {
    const val = newSkill.trim();
    if (!val) return;
    if (!skills.some((s) => s.toLowerCase() === val.toLowerCase())) {
      setSkills([...skills, val]);
    }
    setNewSkill("");
  }

  function addCert() {
    const val = newCert.trim();
    if (!val) return;
    setCertifications([...certifications, val]);
    setNewCert("");
  }

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    try {
      const res = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          location,
          bio,
          headline,
          targetRole,
          experienceYears,
          educationLevel,
          skills,
          certifications,
        }),
      });
      if (res.ok) setSaved(true);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
            Candidate Profile &amp; Video Studio
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Keep your skills, experience, and 60-second video pitch updated to
            maximize job match scores.
          </p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-7 w-7 animate-spin text-[#464feb]" />
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Profile Details Form */}
            <form
              onSubmit={saveProfile}
              className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-5"
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-[#464feb] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Location
                  </label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="City, Country / Remote"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-[#464feb] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Professional Headline
                </label>
                <input
                  type="text"
                  value={headline}
                  onChange={(e) => setHeadline(e.target.value)}
                  placeholder="Full Stack Developer | React, Next.js & Node.js"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-[#464feb] focus:outline-none"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Target Role
                  </label>
                  <select
                    value={targetRole}
                    onChange={(e) => setTargetRole(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#464feb] focus:outline-none"
                  >
                    {TARGET_ROLES.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Years of Experience
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={40}
                    value={experienceYears}
                    onChange={(e) => setExperienceYears(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-[#464feb] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Education Level
                  </label>
                  <select
                    value={educationLevel}
                    onChange={(e) => setEducationLevel(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#464feb] focus:outline-none"
                  >
                    {EDUCATION_LEVELS.map((ed) => (
                      <option key={ed.value} value={ed.value}>
                        {ed.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Bio / Summary
                </label>
                <textarea
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 p-3 text-sm focus:border-[#464feb] focus:outline-none"
                />
              </div>

              {/* Skills Tag Editor */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Verified Skills ({skills.length})
                </label>
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {skills.map((skill) => (
                    <span
                      key={skill}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#464feb]/10 px-2.5 py-1 text-xs font-semibold text-[#464feb]"
                    >
                      {skill}
                      <button
                        type="button"
                        onClick={() =>
                          setSkills(skills.filter((s) => s !== skill))
                        }
                        className="hover:text-rose-600"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newSkill}
                    onChange={(e) => setNewSkill(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addSkill();
                      }
                    }}
                    placeholder="Add skill (e.g., Docker, TypeScript)..."
                    className="flex-1 rounded-xl border border-slate-300 px-3 py-1.5 text-sm focus:border-[#464feb] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={addSkill}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add
                  </button>
                </div>
              </div>

              {/* Certifications Tag Editor */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Certifications ({certifications.length})
                </label>
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {certifications.map((cert, i) => (
                    <span
                      key={i}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-xs font-medium text-emerald-800"
                    >
                      {cert}
                      <button
                        type="button"
                        onClick={() =>
                          setCertifications(
                            certifications.filter((_, idx) => idx !== i)
                          )
                        }
                        className="hover:text-rose-600"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newCert}
                    onChange={(e) => setNewCert(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addCert();
                      }
                    }}
                    placeholder="Add certification (e.g., AWS Certified Developer)..."
                    className="flex-1 rounded-xl border border-slate-300 px-3 py-1.5 text-sm focus:border-[#464feb] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={addCert}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                {saved ? (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                    <CheckCircle2 className="h-4 w-4" />
                    Profile saved! Job match scores updated.
                  </span>
                ) : (
                  <span />
                )}

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#464feb] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#3840d6] disabled:opacity-60"
                >
                  {saving ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="h-4 w-4" />
                  )}
                  Save Profile
                </button>
              </div>
            </form>

            {/* Right: 60s Video Intro Studio */}
            <div className="lg:col-span-5">
              <VideoIntroRecorder
                existingUrl={videoIntroUrl}
                existingDuration={videoIntroDuration}
                onUploaded={(url, dur) => {
                  setVideoIntroUrl(url);
                  setVideoIntroDuration(dur);
                }}
              />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
