import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useTheme } from "../context/ThemeContext";
import { UserAvatar } from "./UserAvatar";
import { apiRequest } from "../services/api";
import {
  Bell,
  Briefcase,
  Building2,
  CheckCheck,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Sparkles,
  Sun,
  UserCircle,
  X,
} from "lucide-react";

export function Navbar() {
  const { user, segments, activeSegment, switchSegment, logout, refreshUser } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [switching, setSwitching] = useState(false);

  async function toggleNotif() {
    const next = !notifOpen;
    setNotifOpen(next);
    if (next && user) {
      const data = await apiRequest("/api/notifications").catch(() => ({ notifications: [] }));
      setNotifications(data.notifications || []);
    }
  }

  async function markAllRead() {
    await apiRequest("/api/notifications/read-all", { method: "PATCH" }).catch(() => {});
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    refreshUser();
  }

  async function handleSwitchSegment(targetSegment, targetPath) {
    setMobileOpen(false);
    if (!user) return;
    setSwitching(true);
    try {
      await switchSegment(targetSegment);
      navigate(targetPath);
    } catch {
      navigate(targetPath);
    } finally {
      setSwitching(false);
    }
  }

  function handleLogout() {
    logout();
    navigate("/login");
  }

  const publicLinks = [
    { to: "/about", label: "About" },
    { to: "/jobs", label: "Browse Jobs" },
    { to: "/seeker/resume", label: "ATS Analyzer" },
  ];

  const isOnVendorRoute = location.pathname.startsWith("/employer");
  const isOnCustomerRoute = location.pathname.startsWith("/seeker");
  const isOnAdminRoute = location.pathname.startsWith("/admin");
  const currentViewSegment = isOnAdminRoute
    ? "ADMIN"
    : isOnVendorRoute
      ? "VENDOR"
      : isOnCustomerRoute
        ? "CUSTOMER"
        : activeSegment;

  const dashboardPath =
    currentViewSegment === "VENDOR" && segments.vendor
      ? "/employer"
      : segments.admin
        ? "/admin"
        : "/seeker";

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="tb-header-bar mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-3 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-4 md:gap-8">
          <Link to="/" className="flex min-w-0 items-center gap-2 sm:gap-2.5 group">
            <div className="relative flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl shadow-xs">
              <img
                src="/logo-mark.svg"
                alt="TalentBridge Logo"
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
            </div>
            <div className="min-w-0">
              <span className="block truncate text-base sm:text-lg font-bold tracking-tight text-slate-900 leading-none">
                TalentBridge
              </span>
              <span className="tb-brand-subtitle block truncate text-[10px] font-semibold uppercase tracking-wider text-[#464feb]">
                AI Career Ecosystem
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {publicLinks.map((item) => {
              const active = location.pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    active
                      ? "bg-[#464feb]/10 text-[#464feb]"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}

            {user && segments.admin && (
              <div className="ml-1 inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-100 p-0.5">
                <button
                  type="button"
                  disabled={switching}
                  onClick={() => handleSwitchSegment("ADMIN", "/admin")}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                    currentViewSegment === "ADMIN"
                      ? "bg-white text-[#464feb] shadow-2xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <LayoutDashboard className="h-3.5 w-3.5" />
                  Admin Console
                </button>
                {segments.vendor && (
                  <button
                    type="button"
                    disabled={switching}
                    onClick={() => handleSwitchSegment("VENDOR", "/employer")}
                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                      currentViewSegment === "VENDOR"
                        ? "bg-white text-emerald-700 shadow-2xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    <Building2 className="h-3.5 w-3.5" />
                    Employer Hub
                  </button>
                )}
              </div>
            )}

            {user && !segments.admin && segments.customer && segments.vendor && (
              <div
                className="ml-2 inline-flex items-center rounded-xl border border-slate-200 bg-slate-100 p-0.5"
                role="group"
                aria-label="Segment Switcher"
              >
                <button
                  type="button"
                  disabled={switching}
                  onClick={() => handleSwitchSegment("CUSTOMER", "/seeker")}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                    currentViewSegment === "CUSTOMER"
                      ? "bg-white text-[#464feb] shadow-2xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <UserCircle className="h-3.5 w-3.5" />
                  Candidate
                </button>
                <button
                  type="button"
                  disabled={switching}
                  onClick={() => handleSwitchSegment("VENDOR", "/employer")}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                    currentViewSegment === "VENDOR"
                      ? "bg-white text-emerald-700 shadow-2xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Building2 className="h-3.5 w-3.5" />
                  Employer
                </button>
              </div>
            )}

            {user && !segments.admin && !segments.vendor && (
              <>
                <Link
                  to="/seeker"
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
                    isOnCustomerRoute
                      ? "bg-[#464feb]/10 text-[#464feb]"
                      : "text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  <LayoutDashboard className="h-4 w-4" />
                  Candidate Hub
                </Link>
                <Link
                  to="/vendor/activate"
                  className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-50"
                >
                  + Become an Employer
                </Link>
              </>
            )}
          </nav>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
          >
            {isDark ? (
              <>
                <Sun className="h-4 w-4 text-amber-400" />
                <span className="hidden lg:inline">Light</span>
              </>
            ) : (
              <>
                <Moon className="h-4 w-4 text-slate-600" />
                <span className="hidden lg:inline">Dark</span>
              </>
            )}
          </button>

          {user ? (
            <>
              <div className="relative">
                <button
                  type="button"
                  onClick={toggleNotif}
                  className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                >
                  <Bell className="h-4 w-4" />
                  {(user.unreadNotifications || 0) > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                      {user.unreadNotifications}
                    </span>
                  )}
                </button>
                {notifOpen && (
                  <div className="fixed left-2 right-2 top-[4.25rem] sm:absolute sm:left-auto sm:right-0 sm:top-auto sm:mt-2 sm:w-96 max-w-[calc(100vw-1rem)] rounded-xl border border-slate-200 bg-white shadow-xl z-50">
                    <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                      <span className="text-sm font-semibold text-slate-900">
                        Notifications
                      </span>
                      <button
                        type="button"
                        onClick={markAllRead}
                        className="flex items-center gap-1 text-xs font-medium text-[#464feb] hover:underline"
                      >
                        <CheckCheck className="h-3.5 w-3.5" />
                        Mark all read
                      </button>
                    </div>
                    <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                      {notifications.length === 0 ? (
                        <p className="px-4 py-6 text-center text-xs text-slate-500">
                          No notifications yet.
                        </p>
                      ) : (
                        notifications.map((n) => (
                          <Link
                            key={n.id}
                            to={n.link || dashboardPath}
                            onClick={() => setNotifOpen(false)}
                            className={`block px-4 py-3 hover:bg-slate-50 ${
                              !n.read ? "bg-[#464feb]/[0.04]" : ""
                            }`}
                          >
                            <p className="text-xs font-semibold text-slate-900">{n.title}</p>
                            <p className="mt-0.5 text-xs text-slate-600">{n.message}</p>
                          </Link>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              <Link
                to={
                  segments.admin && currentViewSegment === "ADMIN"
                    ? "/admin"
                    : currentViewSegment === "VENDOR"
                      ? "/employer/company"
                      : "/seeker/profile"
                }
                title="Manage Profile Photo"
                className="sm:hidden"
              >
                <UserAvatar user={user} size="sm" />
              </Link>

              <Link
                to={
                  segments.admin && currentViewSegment === "ADMIN"
                    ? "/admin"
                    : currentViewSegment === "VENDOR"
                      ? "/employer/company"
                      : "/seeker/profile"
                }
                className="hidden sm:flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 hover:border-[#464feb]"
              >
                <UserAvatar user={user} size="xs" />
                <div className="text-left">
                  <p className="text-xs font-semibold text-slate-900 leading-tight">{user.name}</p>
                  <p className="text-[10px] font-medium text-slate-500 leading-tight">
                    {segments.admin
                      ? "ADMIN"
                      : currentViewSegment === "VENDOR"
                        ? "EMPLOYER MODE"
                        : "CANDIDATE MODE"}
                  </p>
                </div>
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign out
              </button>
            </>
          ) : (
            <div className="hidden sm:flex items-center gap-2">
              <Link
                to="/login"
                className="rounded-lg px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                Sign in
              </Link>
              <Link
                to="/register"
                className="rounded-lg bg-[#464feb] px-4 py-2 text-sm font-semibold text-white hover:bg-[#3840d6]"
              >
                Get Started
              </Link>
            </div>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden rounded-lg p-2 text-slate-600 hover:bg-slate-100"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1.5">
          {publicLinks.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              <Briefcase className="h-4 w-4" />
              {item.label}
            </Link>
          ))}
          {user ? (
            <>
              {segments.admin ? (
                <div className="space-y-1 rounded-xl border border-slate-200 bg-slate-50 p-2">
                  <button
                    type="button"
                    onClick={() => handleSwitchSegment("ADMIN", "/admin")}
                    className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold ${
                      currentViewSegment === "ADMIN"
                        ? "bg-[#464feb] text-white"
                        : "text-slate-700 hover:bg-white"
                    }`}
                  >
                    <LayoutDashboard className="h-4 w-4" />
                    Admin Console
                  </button>
                  {segments.vendor && (
                    <button
                      type="button"
                      onClick={() => handleSwitchSegment("VENDOR", "/employer")}
                      className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold ${
                        currentViewSegment === "VENDOR"
                          ? "bg-emerald-600 text-white"
                          : "text-slate-700 hover:bg-white"
                      }`}
                    >
                      <Building2 className="h-4 w-4" />
                      Employer Hub
                    </button>
                  )}
                </div>
              ) : (
                <div className="space-y-1 rounded-xl border border-slate-200 bg-slate-50 p-2">
                  <p className="px-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Account Mode
                  </p>
                  <button
                    type="button"
                    onClick={() => handleSwitchSegment("CUSTOMER", "/seeker")}
                    className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold ${
                      currentViewSegment === "CUSTOMER"
                        ? "bg-[#464feb] text-white"
                        : "text-slate-700 hover:bg-white"
                    }`}
                  >
                    <UserCircle className="h-4 w-4" />
                    Candidate Mode (Job Seeker)
                  </button>
                  {segments.vendor ? (
                    <button
                      type="button"
                      onClick={() => handleSwitchSegment("VENDOR", "/employer")}
                      className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold ${
                        currentViewSegment === "VENDOR"
                          ? "bg-emerald-600 text-white"
                          : "text-slate-700 hover:bg-white"
                      }`}
                    >
                      <Building2 className="h-4 w-4" />
                      Employer Mode (Hiring Hub)
                    </button>
                  ) : (
                    <Link
                      to="/vendor/activate"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-emerald-700 hover:bg-white"
                    >
                      <Building2 className="h-4 w-4" />
                      + Become an Employer
                    </Link>
                  )}
                </div>
              )}
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-rose-600"
              >
                <LogOut className="h-4 w-4" />
                Sign out
              </button>
            </>
          ) : (
            <div className="flex gap-2 pt-2">
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="flex-1 rounded-lg border border-slate-200 py-2 text-center text-sm font-medium"
              >
                Sign in
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileOpen(false)}
                className="flex-1 rounded-lg bg-[#464feb] py-2 text-center text-sm font-semibold text-white"
              >
                Get Started
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
