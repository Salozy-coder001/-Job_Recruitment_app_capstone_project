import React, { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { MainLayout } from "../layouts/MainLayout";
import { useAuth } from "../hooks/useAuth";
import {
  ArrowRight,
  Building2,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  UserCheck,
} from "lucide-react";

const PORTAL_CONFIG = {
  ADMIN: {
    title: "Platform Governance Access",
    subtitle: "Restricted Administrative & Compliance Portal",
    badge: "Admin Restricted Link",
    accent: "bg-slate-950 text-white border-slate-800",
    buttonClass: "bg-slate-900 hover:bg-slate-800 text-white",
    icon: ShieldCheck,
    iconBg: "bg-amber-500/15 text-amber-400 border-amber-400/30",
    targetPath: "/admin",
    placeholderEmail: "admin@company.com",
    isDark: true,
  },
  EMPLOYER: {
    title: "Employer Hiring Portal",
    subtitle: "Sign in to manage jobs, rank applicants, and schedule interviews",
    badge: "Employer Workspace",
    accent: "bg-white text-slate-900 border-slate-200",
    buttonClass: "bg-emerald-600 hover:bg-emerald-700 text-white",
    icon: Building2,
    iconBg: "bg-emerald-50 text-emerald-700 border-emerald-200",
    targetPath: "/employer",
    placeholderEmail: "employer@company.com",
    isDark: false,
  },
  SEEKER: {
    title: "Job Seeker Career Portal",
    subtitle: "Sign in to run ATS scans, track applications, and practice interviews",
    badge: "Candidate Workspace",
    accent: "bg-white text-slate-900 border-slate-200",
    buttonClass: "bg-[#464feb] hover:bg-[#3840d6] text-white",
    icon: UserCheck,
    iconBg: "bg-indigo-50 text-[#464feb] border-indigo-200",
    targetPath: "/seeker",
    placeholderEmail: "candidate@example.com",
    isDark: false,
  },
};

export function PortalLoginPage({ portal = "SEEKER" }) {
  const cfg = PORTAL_CONFIG[portal] || PORTAL_CONFIG.SEEKER;
  const Icon = cfg.icon;
  const { user, segments, activeSegment, login, switchSegment } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  if (user) {
    if (portal === "ADMIN" && segments.admin && activeSegment === "ADMIN") {
      return <Navigate to="/admin" replace />;
    }
    if (portal === "EMPLOYER" && segments.vendor && activeSegment === "VENDOR") {
      return <Navigate to="/employer" replace />;
    }
    if (portal === "SEEKER" && segments.customer && activeSegment === "CUSTOMER") {
      return <Navigate to="/seeker" replace />;
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await login(email, password, portal);
      navigate(cfg.targetPath);
    } catch (err) {
      setError(err.message || "Authentication failed.");
    } finally {
      setLoading(false);
    }
  }

  async function handleQuickSwitch(seg, path) {
    setLoading(true);
    setError(null);
    try {
      await switchSegment(seg);
      navigate(path);
    } catch (err) {
      setError(err.message || "Unable to open workspace.");
    } finally {
      setLoading(false);
    }
  }

  const card = (
    <div className={`w-full max-w-md rounded-2xl border p-8 shadow-lg ${cfg.accent}`}>
      <div className="flex items-center justify-between mb-5">
        <div className="h-12 w-12 overflow-hidden rounded-xl border border-indigo-200/40 shadow-sm">
          <img
            src="/brand-logo.jpg"
            alt="TalentBridge"
            className="h-full w-full object-cover object-[center_20%] scale-125"
          />
        </div>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold ${cfg.iconBg}`}
        >
          <Icon className="h-3.5 w-3.5" />
          {cfg.badge}
        </span>
      </div>

      <h1
        className={`text-2xl font-bold ${cfg.isDark ? "text-white" : "text-slate-900"}`}
      >
        {cfg.title}
      </h1>
      <p
        className={`mt-1 text-xs ${cfg.isDark ? "text-slate-400" : "text-slate-500"}`}
      >
        {cfg.subtitle}
      </p>

      {user &&
        ((portal === "ADMIN" && segments.admin) ||
          (portal === "EMPLOYER" && segments.vendor) ||
          (portal === "SEEKER" && segments.customer)) && (
          <div className="mt-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs">
            <p className={cfg.isDark ? "text-emerald-200" : "text-emerald-800"}>
              Signed in as <strong>{user.email}</strong>.
            </p>
            <button
              type="button"
              disabled={loading}
              onClick={() =>
                handleQuickSwitch(
                  portal === "ADMIN"
                    ? "ADMIN"
                    : portal === "EMPLOYER"
                      ? "VENDOR"
                      : "CUSTOMER",
                  cfg.targetPath
                )
              }
              className="mt-2 inline-flex items-center gap-1 font-bold underline"
            >
              Open {cfg.badge}
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

      {error && (
        <div className="mt-4 rounded-xl border border-rose-300/60 bg-rose-500/10 px-3 py-2.5 text-xs font-medium text-rose-500">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label
            className={`block text-xs font-semibold mb-1 ${
              cfg.isDark ? "text-slate-300" : "text-slate-700"
            }`}
          >
            Email Address
          </label>
          <div className="relative">
            <Mail className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="email"
              required
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={cfg.placeholderEmail}
              className={`w-full rounded-xl border pl-9 pr-3 py-2 text-sm focus:outline-none ${
                cfg.isDark
                  ? "border-slate-700 bg-slate-900 text-white placeholder:text-slate-500 focus:border-amber-400"
                  : "border-slate-300 bg-white text-slate-900 focus:border-[#464feb]"
              }`}
            />
          </div>
        </div>

        <div>
          <div className="flex justify-between mb-1">
            <label
              className={`text-xs font-semibold ${
                cfg.isDark ? "text-slate-300" : "text-slate-700"
              }`}
            >
              Password
            </label>
            {!cfg.isDark && (
              <Link
                to="/forgot-password"
                className="text-xs font-semibold text-[#464feb] hover:underline"
              >
                Forgot password?
              </Link>
            )}
          </div>
          <div className="relative">
            <Lock className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className={`w-full rounded-xl border pl-9 pr-3 py-2 text-sm focus:outline-none ${
                cfg.isDark
                  ? "border-slate-700 bg-slate-900 text-white placeholder:text-slate-500 focus:border-amber-400"
                  : "border-slate-300 bg-white text-slate-900 focus:border-[#464feb]"
              }`}
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className={`w-full inline-flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold transition-colors ${cfg.buttonClass}`}
        >
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          Sign In to {cfg.badge}
        </button>
      </form>

      {!cfg.isDark && (
        <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
          <Link
            to={portal === "EMPLOYER" ? "/seeker-portal" : "/employer-portal"}
            className="font-semibold text-[#464feb] hover:underline"
          >
            {portal === "EMPLOYER"
              ? "Switch to Job Seeker Portal →"
              : "Switch to Employer Portal →"}
          </Link>
          <Link to="/register" className="font-semibold text-slate-700 hover:underline">
            Create Account
          </Link>
        </div>
      )}
    </div>
  );

  if (portal === "ADMIN") {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center px-4 py-12">
        {card}
        <Link
          to="/"
          className="mt-6 text-xs font-medium text-slate-500 hover:text-slate-300"
        >
          ← Return to TalentBridge Home
        </Link>
      </div>
    );
  }

  return (
    <MainLayout>
      <div className="flex items-center justify-center px-4 py-12">{card}</div>
    </MainLayout>
  );
}
