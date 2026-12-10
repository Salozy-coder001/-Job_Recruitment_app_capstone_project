import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { MainLayout } from "../layouts/MainLayout";
import { useAuth } from "../hooks/useAuth";
import { Building2, Loader2, Lock, Mail, ShieldCheck, UserCheck } from "lucide-react";

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function doLogin(eVal, pVal) {
    setLoading(true);
    setError(null);
    try {
      const user = await login(eVal, pVal);
      if (user.role === "ADMIN" || user.activeSegment === "ADMIN") navigate("/admin");
      else if (user.activeSegment === "VENDOR" || user.role === "EMPLOYER") navigate("/employer");
      else navigate("/seeker");
    } catch (err) {
      setError(err.message || "Invalid credentials");
    } finally {
      setLoading(false);
    }
  }

  return (
    <MainLayout>
      <div className="flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md space-y-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-xs">
            <div className="mx-auto mb-3 h-14 w-14 overflow-hidden rounded-2xl border border-indigo-200/80 shadow-sm ring-4 ring-[#464feb]/10">
              <img
                src="/brand-logo.jpg"
                alt="TalentBridge"
                className="h-full w-full object-cover object-[center_20%] scale-125"
              />
            </div>
            <h1 className="text-2xl font-bold text-slate-900 text-center">
              Sign In to TalentBridge
            </h1>
            <p className="mt-1 text-center text-xs text-slate-500">
              Job Seeker &amp; Employer Portal Sign In
            </p>

            {error && (
              <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs font-medium text-rose-700">
                {error}
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                doLogin(email, password);
              }}
              className="mt-6 space-y-4"
            >
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Email
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2 text-sm focus:border-[#464feb] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <label className="text-xs font-semibold text-slate-700">
                    Password
                  </label>
                  <Link
                    to="/forgot-password"
                    className="text-xs font-semibold text-[#464feb] hover:underline"
                  >
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2 text-sm focus:border-[#464feb] focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#464feb] py-2.5 text-sm font-semibold text-white hover:bg-[#3840d6]"
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                Sign In
              </button>
            </form>

            <p className="mt-5 text-center text-xs text-slate-600">
              New here?{" "}
              <Link to="/register" className="font-semibold text-[#464feb] hover:underline">
                Create an account
              </Link>
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-2.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Dedicated Sign-In Portals
            </p>
            <div className="grid grid-cols-2 gap-2">
              <Link
                to="/seeker-portal"
                className="flex items-center justify-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50/40 px-3 py-2 text-xs font-semibold text-[#464feb] hover:bg-indigo-50"
              >
                <UserCheck className="h-4 w-4" />
                Job Seeker Link
              </Link>
              <Link
                to="/employer-portal"
                className="flex items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50/40 px-3 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-50"
              >
                <Building2 className="h-4 w-4" />
                Employer Link
              </Link>
            </div>
            <p className="pt-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              1-Click Demo Logins (Password: Demo1234!)
            </p>
            <button
              type="button"
              onClick={() => doLogin("salome@talentbridge.dev", "Demo1234!")}
              className="w-full flex items-center justify-between rounded-xl border border-slate-200 px-3 py-2 text-left text-xs hover:border-[#464feb]"
            >
              <span className="flex items-center gap-2 font-semibold text-slate-900">
                <UserCheck className="h-4 w-4 text-[#464feb]" />
                Job Seeker · Salome Adeyemi
              </span>
              <span className="text-[#464feb] font-semibold">Login →</span>
            </button>
            <button
              type="button"
              onClick={() => doLogin("employer@technova.io", "Demo1234!")}
              className="w-full flex items-center justify-between rounded-xl border border-slate-200 px-3 py-2 text-left text-xs hover:border-emerald-600"
            >
              <span className="flex items-center gap-2 font-semibold text-slate-900">
                <Building2 className="h-4 w-4 text-emerald-600" />
                Employer · Sarah Chen (TechNova)
              </span>
              <span className="text-emerald-700 font-semibold">Login →</span>
            </button>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
