import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { MainLayout } from "../layouts/MainLayout";
import { useAuth } from "../hooks/useAuth";
import { Building2, CheckCircle2, Loader2 } from "lucide-react";

export function VendorActivatePage() {
  const { enableVendorSegment, segments } = useAuth();
  const navigate = useNavigate();
  const [companyName, setCompanyName] = useState("");
  const [industry, setIndustry] = useState("Technology");
  const [location, setLocation] = useState("Remote");
  const [website, setWebsite] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  async function handleActivate(e) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await enableVendorSegment({
        companyName,
        industry,
        location,
        website,
        description,
      });
      navigate("/employer");
    } catch (err) {
      setError(err.message || "Failed to activate Vendor segment.");
    } finally {
      setSaving(false);
    }
  }

  if (segments.vendor) {
    return (
      <MainLayout>
        <div className="mx-auto max-w-lg px-4 py-16 text-center">
          <div className="rounded-2xl border border-emerald-200 bg-white p-8 shadow-xs space-y-4">
            <CheckCircle2 className="h-10 w-10 text-emerald-600 mx-auto" />
            <h1 className="text-xl font-bold text-slate-900">
              Employer Mode Already Active
            </h1>
            <p className="text-xs text-slate-600">
              You can post jobs in your Employer Hub while still acting as a Candidate for other companies.
            </p>
            <button
              type="button"
              onClick={() => navigate("/employer")}
              className="rounded-xl bg-[#464feb] px-5 py-2.5 text-xs font-semibold text-white"
            >
              Open Employer Hub →
            </button>
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="mx-auto max-w-lg px-4 py-10">
        <form
          onSubmit={handleActivate}
          className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs space-y-4"
        >
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#464feb]/10 text-[#464feb]">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900">
                Activate Employer Account Mode
              </h1>
              <p className="text-xs text-slate-500">
                Post jobs &amp; hire talent while keeping your Candidate access to other companies.
              </p>
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Company / Organization Name
            </label>
            <input
              type="text"
              required
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="e.g. BrightStack Studio"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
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
              Website (Optional)
            </label>
            <input
              type="url"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              placeholder="https://example.com"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              About Your Organization
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe what your team builds and hires for..."
              className="w-full rounded-xl border border-slate-300 p-3 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#464feb] py-2.5 text-sm font-semibold text-white hover:bg-[#3840d6]"
          >
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            Enable Employer Mode
          </button>
        </form>
      </div>
    </MainLayout>
  );
}
