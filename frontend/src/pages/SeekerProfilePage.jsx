import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { DashboardLayout } from "../layouts/DashboardLayout";
import { UserAvatar } from "../components/UserAvatar";
import { VideoIntroRecorder } from "../components/VideoIntroRecorder";
import { useAuth } from "../hooks/useAuth";
import { apiRequest } from "../services/api";
import { SEEKER_NAV } from "../utils/navConfig";
import { Camera, CheckCircle2, ExternalLink, Loader2, Plus, Save, Trash2, X } from "lucide-react";

export function SeekerProfilePage() {
  const { refreshUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState(null);

  const [name, setName] = useState("");
  const [avatarUrl, setAvatarUrl] = useState(null);
  const [photoUploading, setPhotoUploading] = useState(false);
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
        setAvatarUrl(u.avatarUrl || null);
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

  async function compressAvatar(file) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      const objUrl = URL.createObjectURL(file);
      img.onload = () => {
        URL.revokeObjectURL(objUrl);
        const maxDim = 256;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL("image/jpeg", 0.85));
      };
      img.onerror = () => {
        URL.revokeObjectURL(objUrl);
        reject(new Error("Invalid image file."));
      };
      img.src = objUrl;
    });
  }

  async function handlePhotoUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoUploading(true);
    setError(null);
    setSaved(false);
    try {
      const dataUrl = await compressAvatar(file);
      await apiRequest("/api/users/profile", {
        method: "PUT",
        body: JSON.stringify({ avatarUrl: dataUrl }),
      });
      setAvatarUrl(dataUrl);
      await refreshUser();
      setSaved(true);
    } catch (err) {
      setError(err.message || "Failed to upload profile photo.");
    } finally {
      setPhotoUploading(false);
    }
  }

  async function handleRemovePhoto() {
    setPhotoUploading(true);
    setError(null);
    try {
      await apiRequest("/api/users/profile", {
        method: "PUT",
        body: JSON.stringify({ avatarUrl: null }),
      });
      setAvatarUrl(null);
      await refreshUser();
    } catch (err) {
      setError(err.message || "Failed to remove profile photo.");
    } finally {
      setPhotoUploading(false);
    }
  }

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
          avatarUrl,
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

            {/* Profile Photo Upload */}
            <div className="flex flex-wrap items-center gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <UserAvatar user={{ name, avatarUrl }} size="xl" />
              <div className="min-w-0 flex-1 space-y-2">
                <div>
                  <p className="text-xs font-bold text-slate-900">Profile Photo</p>
                  <p className="text-[11px] text-slate-500">
                    Upload your photo to display across your dashboard, navigation bar, and portfolio.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#464feb] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#3840d6]">
                    {photoUploading ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Camera className="h-3.5 w-3.5" />
                    )}
                    {avatarUrl ? "Change Photo" : "Upload Photo"}
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif"
                      onChange={handlePhotoUpload}
                      disabled={photoUploading}
                      className="hidden"
                    />
                  </label>
                  {avatarUrl && (
                    <button
                      type="button"
                      onClick={handleRemovePhoto}
                      disabled={photoUploading}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Remove
                    </button>
                  )}
                </div>
              </div>
            </div>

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

            {/* Profile Photo Upload */}
            <div className="flex flex-wrap items-center gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <UserAvatar user={{ name, avatarUrl }} size="xl" />
              <div className="min-w-0 flex-1 space-y-2">
                <div>
                  <p className="text-xs font-bold text-slate-900">Profile Photo</p>
                  <p className="text-[11px] text-slate-500">
                    Upload your photo to display across your dashboard, navigation bar, and portfolio.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#464feb] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#3840d6]">
                    {photoUploading ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Camera className="h-3.5 w-3.5" />
                    )}
                    {avatarUrl ? "Change Photo" : "Upload Photo"}
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif"
                      onChange={handlePhotoUpload}
                      disabled={photoUploading}
                      className="hidden"
                    />
                  </label>
                  {avatarUrl && (
                    <button
                      type="button"
                      onClick={handleRemovePhoto}
                      disabled={photoUploading}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Remove
                    </button>
                  )}
                </div>
              </div>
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
