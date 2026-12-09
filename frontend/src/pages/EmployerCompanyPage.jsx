import React, { useEffect, useState } from "react";
import { DashboardLayout } from "../layouts/DashboardLayout";
import { useAuth } from "../hooks/useAuth";
import { apiRequest } from "../services/api";
import { EMPLOYER_NAV } from "../utils/navConfig";
import { CheckCircle2, Loader2, Save, ShieldCheck, Upload } from "lucide-react";

export function EmployerCompanyPage() {
  const { user, refreshUser } = useAuth();
  const company = user?.companyProfile;

  const [name, setName] = useState("");
  const [industry, setIndustry] = useState("");
  const [location, setLocation] = useState("");
  const [website, setWebsite] = useState("");
  const [description, setDescription] = useState("");
  const [logoFile, setLogoFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (company) {
      setName(company.name || "");
      setIndustry(company.industry || "");
      setLocation(company.location || "");
      setWebsite(company.website || "");
      setDescription(company.description || "");
    }
  }, [company]);

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    setError(null);
    try {
      const fd = new FormData();
      fd.append("name", name);
      fd.append("industry", industry);
      fd.append("location", location);
      fd.append("website", website);
      fd.append("description", description);
      if (logoFile) fd.append("logo", logoFile);

      if (company) {
        await apiRequest(`/api/companies/${company.id}`, {
          method: "PUT",
          body: fd,
        });
      } else {
        await apiRequest("/api/companies", {
          method: "POST",
          body: fd,
        });
      }
      await refreshUser();
      setSaved(true);
    } catch (err) {
      setError(err.message || "Failed to update company profile.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <DashboardLayout
      title="Company Profile & Verification"
      subtitle="Update your company brand, upload a logo, and monitor verification status."
      navItems={EMPLOYER_NAV}
    >
      <div className="max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs space-y-5">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            {company?.logoUrl ? (
              <img
                src={company.logoUrl}
                alt={company.name}
                className="h-12 w-12 rounded-xl object-cover border"
              />
            ) : (
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#464feb]/10 text-lg font-bold text-[#464feb]">
                {(name || "C").charAt(0)}
              </div>
            )}
            <div>
              <h2 className="text-base font-bold text-slate-900">
                {name || "Your Company"}
              </h2>
              <p className="text-xs text-slate-500">{industry}</p>
            </div>
          </div>

          <span
            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ${
              company?.verificationStatus === "VERIFIED"
                ? "bg-emerald-50 border border-emerald-200 text-emerald-700"
                : "bg-amber-50 border border-amber-200 text-amber-700"
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            {company?.verificationStatus || "PENDING"}
          </span>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Company Name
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
                Industry
              </label>
              <input
                type="text"
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Headquarters / Location
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Official Website
              </label>
              <input
                type="url"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Company Description
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border border-slate-300 p-3 text-sm"
            />
          </div>

          <div>
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
              <Upload className="h-3.5 w-3.5" />
              {logoFile ? logoFile.name : "Upload Company Logo"}
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setLogoFile(e.target.files?.[0] || null)}
                className="hidden"
              />
            </label>
          </div>

          <div className="flex items-center justify-between pt-2">
            {error ? (
              <span className="text-xs font-semibold text-rose-700">
                {error}
              </span>
            ) : saved ? (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                <CheckCircle2 className="h-4 w-4" />
                Company profile saved!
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
              Save Company Info
            </button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}
