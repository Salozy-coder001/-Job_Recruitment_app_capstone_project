import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { DashboardLayout } from "../layouts/DashboardLayout";
import { VideoIntroRecorder } from "../components/VideoIntroRecorder";
import { useAuth } from "../hooks/useAuth";
import { apiRequest } from "../services/api";
import { SEEKER_NAV } from "../utils/navConfig";
import { CheckCircle2, ExternalLink, Loader2, Plus, Save, X } from "lucide-react";

export function SeekerProfilePage() {
  const { refreshUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState(null);

  const [name, setName] = useState("");
  const [headline, setHeadline] = useState("");
  const [currentLevel, setCurrentLevel] = useState("Junior Developer");
  const [targetLevel, setTargetLevel] = useState("Full Stack Developer");
  const [location, setLocation] = useState("");
  const [bio, setBio] = useState("");
  const [experienceYears, setExperienceYears] = useState(1);
  const [educationLevel, setEducationLevel] = useState("BACHELORS");
  const [educationDetails, setEducationDetails] = useState("");
  const [skills, setSkills] = useState([]);
  const [certifications, setCertifications] = useState([]);
  const [newSkill, setNewSkill] = useState("");
  const [newCert, setNewCert] = useState("");
  const [portfolioSlug, setPortfolioSlug] = useState("");
  const [videoIntroUrl, setVideoIntroUrl] = useState(null);
  const [videoIntroDuration, setVideoIntroDuration] = useState(null);

  useEffect(() => {
    apiRequest("/api/users/profile")
      .then((d) => {
        const u = d.user;
        const p = u.jobSeekerProfile;
        setName(u.name || "");
        if (p) {
          setHeadline(p.headline || "");
          setCurrentLevel(p.currentLevel || "Junior Developer");
          setTargetLevel(p.targetLevel || "Full Stack Developer");
          setLocation(p.location || "");
          setBio(p.bio || "");
          setExperienceYears(p.experienceYears ?? 1);
          setEducationLevel(p.educationLevel || "BACHELORS");
          setEducationDetails(p.educationDetails || "");
          setSkills(p.skills || []);
          setCertifications(p.certifications || []);
          setPortfolioSlug(p.portfolioSlug || "");
          setVideoIntroUrl(p.videoIntroUrl || null);
          setVideoIntroDuration(p.videoIntroDuration || null);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  async function saveProfile(e) {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    setError(null);
    try {
      await apiRequest("/api/users/profile", {
        method: "PUT",
        body: JSON.stringify({
          name,
          headline,
          currentLevel,
          targetLevel,
          location,
          bio,
          experienceYears,
          educationLevel,
          educationDetails,
          skills,
          certifications,
        }),
      });
      await refreshUser();
      setSaved(true);
    } catch (err) {
      setError(err.message || "Failed to update profile.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <DashboardLayout
      title="Profile, Skills & Video Studio"
      subtitle="Manage your skills, education, public portfolio link, and 60-second video pitch."
      navItems={SEEKER_NAV}
    >
      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="h-7 w-7 animate-spin text-[#464feb]" />
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={saveProfile}
            className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs space-y-4"
          >
            {portfolioSlug && (
              <div className="flex items-center justify-between rounded-xl bg-indigo-50/70 border border-indigo-200 px-4 py-2.5 text-xs">
                <span className="font-medium text-slate-700">
                  Public Resume Portfolio URL:
                </span>
                <Link
                  to={`/portfolio/${portfolioSlug}`}
                  className="inline-flex items-center gap-1 font-bold text-[#464feb] hover:underline"
                >
                  /portfolio/{portfolioSlug}
                  <ExternalLink className="h-3.5 w-3.5" />
                </Link>
              </div>
            )}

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
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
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
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Headline
              </label>
              <input
                type="text"
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Current Level
                </label>
                <input
                  type="text"
                  value={currentLevel}
                  onChange={(e) => setCurrentLevel(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Target Career Goal
                </label>
                <select
                  value={targetLevel}
                  onChange={(e) => setTargetLevel(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  <option value="Frontend Developer">Frontend Developer</option>
                  <option value="Full Stack Developer">Full Stack Developer</option>
                  <option value="Backend Engineer">Backend Engineer</option>
                  <option value="UI/UX Designer">UI/UX Designer</option>
                  <option value="Data Analyst">Data Analyst</option>
                  <option value="DevOps Engineer">DevOps Engineer</option>
                </select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Years Exp
                </label>
                <input
                  type="number"
                  min={0}
                  value={experienceYears}
                  onChange={(e) => setExperienceYears(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Education Level
                </label>
                <select
                  value={educationLevel}
                  onChange={(e) => setEducationLevel(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  <option value="HIGH_SCHOOL">High School</option>
                  <option value="ASSOCIATE">Associate</option>
                  <option value="BACHELORS">Bachelor&apos;s</option>
                  <option value="MASTERS">Master&apos;s</option>
                  <option value="PHD">Ph.D.</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Degree / School
                </label>
                <input
                  type="text"
                  value={educationDetails}
                  onChange={(e) => setEducationDetails(e.target.value)}
                  placeholder="B.Sc. Computer Science"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Bio
              </label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full rounded-xl border border-slate-300 p-3 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Skills ({skills.length})
              </label>
              <div className="flex flex-wrap gap-1.5 mb-2">
                {skills.map((s) => (
                  <span
                    key={s}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#464feb]/10 px-2.5 py-1 text-xs font-semibold text-[#464feb]"
                  >
                    {s}
                    <button
                      type="button"
                      onClick={() => setSkills(skills.filter((x) => x !== s))}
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
                  placeholder="Add skill (e.g., Docker)..."
                  className="flex-1 rounded-xl border border-slate-300 px-3 py-1.5 text-sm"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (newSkill.trim()) {
                      setSkills([...skills, newSkill.trim()]);
                      setNewSkill("");
                    }
                  }}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Certifications
              </label>
              <div className="flex flex-wrap gap-1.5 mb-2">
                {certifications.map((c, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-xs font-medium text-emerald-800"
                  >
                    {c}
                    <button
                      type="button"
                      onClick={() =>
                        setCertifications(certifications.filter((_, i) => i !== idx))
                      }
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
                  placeholder="Add certification..."
                  className="flex-1 rounded-xl border border-slate-300 px-3 py-1.5 text-sm"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (newCert.trim()) {
                      setCertifications([...certifications, newCert.trim()]);
                      setNewCert("");
                    }
                  }}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              {error ? (
                <span className="text-xs font-semibold text-rose-700">
                  {error}
                </span>
              ) : saved ? (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                  <CheckCircle2 className="h-4 w-4" />
                  Profile updated!
                </span>
              ) : (
                <span />
              )}
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-[#464feb] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#3840d6]"
              >
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                Save Profile
              </button>
            </div>
          </form>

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
    </DashboardLayout>
  );
}
