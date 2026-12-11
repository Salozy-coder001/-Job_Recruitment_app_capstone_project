import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Building2, UserCircle } from "lucide-react";
import { Navbar } from "../components/Navbar";
import { UserAvatar } from "../components/UserAvatar";
import { useAuth } from "../hooks/useAuth";

export function DashboardLayout({ title, subtitle, navItems, segment, children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, segments, switchSegment } = useAuth();

  const resolvedSegment =
    segment ||
    (location.pathname.startsWith("/employer")
      ? "VENDOR"
      : location.pathname.startsWith("/seeker")
        ? "CUSTOMER"
        : segments.admin
          ? "ADMIN"
          : "CUSTOMER");

  async function goToSegment(target, path) {
    await switchSegment(target).catch(() => {});
    navigate(path);
  }

  return (
    <div className="min-h-screen min-h-dvh flex flex-col bg-slate-50">
      <Navbar />
      <div className="mx-auto w-full max-w-7xl flex-1 px-3 py-4 sm:px-6 sm:py-6 lg:px-8">
        {!segments.admin && (resolvedSegment === "CUSTOMER" || resolvedSegment === "VENDOR") && (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-bold ${
                  resolvedSegment === "VENDOR"
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                    : "bg-[#464feb]/10 text-[#464feb] border border-[#464feb]/20"
                }`}
              >
                {resolvedSegment === "VENDOR" ? (
                  <Building2 className="h-3.5 w-3.5" />
                ) : (
                  <UserCircle className="h-3.5 w-3.5" />
                )}
                {resolvedSegment === "VENDOR"
                  ? "Employer Mode"
                  : "Candidate Mode"}
              </span>
              <span className="text-slate-600">
                {resolvedSegment === "VENDOR"
                  ? "Manage your job listings, applicants & interviews."
                  : segments.vendor
                    ? "Browsing as a Candidate — explore & apply to other companies."
                    : "Apply to companies, analyze CVs & prepare for interviews."}
              </span>
            </div>

            {segments.vendor && (
              <button
                type="button"
                onClick={() =>
                  resolvedSegment === "VENDOR"
                    ? goToSegment("CUSTOMER", "/seeker")
                    : goToSegment("VENDOR", "/employer")
                }
                className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1 font-semibold text-slate-700 hover:bg-slate-100"
              >
                {resolvedSegment === "VENDOR"
                  ? "Switch to Candidate Mode →"
                  : "Switch to Employer Mode →"}
              </button>
            )}
          </div>
        )}

        <div className="mb-5 sm:mb-6 flex flex-col gap-3 sm:gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex min-w-0 items-center gap-3.5">
            {user && (
              <Link
                to={
                  resolvedSegment === "VENDOR"
                    ? "/employer/company"
                    : resolvedSegment === "ADMIN"
                      ? "/admin"
                      : "/seeker/profile"
                }
                title="Update profile photo"
              >
                <UserAvatar user={user} size="lg" />
              </Link>
            )}
            <div className="min-w-0">
              <h1 className="text-xl sm:text-3xl font-bold text-slate-900 break-words">{title}</h1>
              {subtitle && <p className="mt-1 text-xs sm:text-sm text-slate-600">{subtitle}</p>}
            </div>
          </div>
          {navItems && navItems.length > 0 && (
            <nav className="tb-nav-scroller flex flex-wrap gap-1.5 rounded-xl border border-slate-200 bg-white p-1.5 shadow-2xs">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = location.pathname === item.to;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                      active
                        ? "bg-[#464feb] text-white"
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                    }`}
                  >
                    {Icon && <Icon className="h-3.5 w-3.5" />}
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          )}
        </div>
        {children}
      </div>
    </div>
  );
}
