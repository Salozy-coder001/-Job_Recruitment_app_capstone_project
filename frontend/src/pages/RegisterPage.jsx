import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { MainLayout } from "../layouts/MainLayout";
import { useAuth } from "../hooks/useAuth";
import { Building2, Loader2, UserCircle } from "lucide-react";

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [role, setRole] = useState("JOB_SEEKER");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [website, setWebsite] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await register({
        name,
        email,
        password,
        role,
        companyName: role === "EMPLOYER" ? companyName : undefined,
        website: role === "EMPLOYER" ? website : undefined,
      });
      navigate(role === "EMPLOYER" ? "/employer" : "/seeker/resume");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <MainLayout>
      <div className="flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-xs">
          <div className="mx-auto mb-3 h-14 w-14 overflow-hidden rounded-2xl border border-indigo-200/80 shadow-sm ring-4 ring-[#464feb]/10">
            <img
              src="/brand-logo.jpg"
              alt="TalentBridge"
              className="h-full w-full object-cover object-[center_20%] scale-125"
            />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 text-center">
            Create Your Account
          </h1>
          <div className="mt-5 grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setRole("JOB_SEEKER")}
              className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold ${
                role === "JOB_SEEKER"
                  ? "bg-white text-[#464feb] shadow-2xs"
                  : "text-slate-600"
              }`}
            >
              <UserCircle className="h-4 w-4" />
              Job Seeker
            </button>
            <button
              type="button"
              onClick={() => setRole("EMPLOYER")}
              className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold ${
                role === "EMPLOYER"
                  ? "bg-white text-[#464feb] shadow-2xs"
                  : "text-slate-600"
              }`}
            >
              <Building2 className="h-4 w-4" />
              Employer
            </button>
          </div>
          <p className="mt-2 text-center text-[11px] text-slate-500">
            {role === "EMPLOYER"
              ? "Employer accounts can post jobs & hire talent, plus switch to Candidate mode to apply to other companies."
              : "Job Seeker accounts browse & apply to companies, and can enable Employer mode anytime."}
          </p>

          {error && (
            <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs text-rose-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Full Name"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email Address"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
            {role === "EMPLOYER" && (
              <>
                <input
                  type="text"
                  required
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="Company Name"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  type="url"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  placeholder="Company Website (optional)"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </>
            )}
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password (6+ characters)"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#464feb] py-2.5 text-sm font-semibold text-white hover:bg-[#3840d6]"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              Create Account
            </button>
          </form>

          <p className="mt-4 text-center text-xs text-slate-600">
            Already registered?{" "}
            <Link to="/login" className="font-semibold text-[#464feb] hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </MainLayout>
  );
}
