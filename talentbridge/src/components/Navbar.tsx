"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  Briefcase,
  CheckCheck,
  FileSearch,
  LayoutDashboard,
  LogOut,
  Sparkles,
  UserCircle,
  Calendar,
  BarChart3,
  PlusCircle,
  Menu,
  X,
} from "lucide-react";

export interface NavUser {
  id: string;
  name: string;
  email: string;
  role: "CANDIDATE" | "EMPLOYER";
  companyName?: string | null;
  unreadNotifications?: number;
}

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: string;
  link?: string | null;
  read: boolean;
  createdAt: string;
}

export function Navbar({ initialUser }: { initialUser?: NavUser | null }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<NavUser | null>(initialUser ?? null);
  const [notifOpen, setNotifOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me")
      .then((res) => (res.ok ? res.json() : { user: null }))
      .then((data) => {
        if (active && data.user) setUser(data.user);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [pathname]);

  async function loadNotifications() {
    const res = await fetch("/api/notifications");
    if (res.ok) {
      const data = await res.json();
      setNotifications(data.notifications || []);
    }
  }

  async function toggleNotif() {
    const next = !notifOpen;
    setNotifOpen(next);
    if (next) {
      await loadNotifications();
    }
  }

  async function markAllRead() {
    await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    setUser((prev) => (prev ? { ...prev, unreadNotifications: 0 } : prev));
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    router.push("/login");
    router.refresh();
  }

  const candidateLinks = [
    { href: "/jobs", label: "Recommended Jobs", icon: Briefcase },
    { href: "/candidate/ats", label: "ATS CV Analyzer", icon: FileSearch },
    {
      href: "/candidate/applications",
      label: "Application Tracker",
      icon: Sparkles,
    },
    { href: "/candidate/profile", label: "Profile & Video", icon: UserCircle },
  ];

  const employerLinks = [
    {
      href: "/employer/dashboard",
      label: "Ranked Candidates",
      icon: LayoutDashboard,
    },
    { href: "/employer/analytics", label: "Analytics", icon: BarChart3 },
    { href: "/employer/interviews", label: "Interviews", icon: Calendar },
    { href: "/employer/jobs/new", label: "Post a Job", icon: PlusCircle },
  ];

  const guestLinks = [
    { href: "/jobs", label: "Browse Jobs", icon: Briefcase },
    { href: "/candidate/ats", label: "ATS CV Analyzer", icon: FileSearch },
  ];

  const links =
    user?.role === "EMPLOYER"
      ? employerLinks
      : user?.role === "CANDIDATE"
        ? candidateLinks
        : guestLinks;

  const unreadCount = user?.unreadNotifications ?? 0;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="relative h-10 w-10 overflow-hidden rounded-xl ring-1 ring-slate-900/10 shadow-xs transition-transform group-hover:scale-[1.03]">
              <Image
                src="/brand-logo.jpg"
                alt="TalentBridge Logo"
                width={40}
                height={40}
                className="h-full w-full object-cover object-[center_20%] scale-125"
                priority
              />
            </div>
            <div className="flex flex-col">
              <span className="text-base font-bold tracking-tight text-slate-950 leading-none">
                TalentBridge
              </span>
              <span className="mt-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-indigo-700">
                Talent Intelligence
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {links.map((item) => {
              const Icon = item.icon;
              const active =
                pathname === item.href ||
                (item.href !== "/" && pathname.startsWith(item.href));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                    active
                      ? "bg-slate-900 text-white shadow-xs"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-950"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          {user ? (
            <>
              <div className="relative">
                <button
                  type="button"
                  onClick={toggleNotif}
                  className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors"
                  aria-label="Notifications"
                >
                  <Bell className="h-4 w-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-xl border border-slate-200 bg-white shadow-xl z-50">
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
                        <p className="px-4 py-6 text-center text-sm text-slate-500">
                          No notifications yet.
                        </p>
                      ) : (
                        notifications.map((n) => (
                          <Link
                            key={n.id}
                            href={n.link || "#"}
                            onClick={() => setNotifOpen(false)}
                            className={`block px-4 py-3 hover:bg-slate-50 transition-colors ${
                              !n.read ? "bg-[#464feb]/[0.04]" : ""
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <p className="text-xs font-semibold text-slate-900">
                                {n.title}
                              </p>
                              {!n.read && (
                                <span className="mt-1 h-2 w-2 rounded-full bg-[#464feb] shrink-0" />
                              )}
                            </div>
                            <p className="mt-0.5 text-xs text-slate-600 line-clamp-2">
                              {n.message}
                            </p>
                          </Link>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div className="hidden sm:flex items-center gap-2.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5">
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#464feb] text-xs font-bold text-white">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <div className="flex flex-col">
                  <span className="text-xs font-semibold text-slate-900 leading-tight">
                    {user.name}
                  </span>
                  <span className="text-[10px] font-medium text-slate-500 leading-tight">
                    {user.role === "EMPLOYER"
                      ? user.companyName || "Employer"
                      : "Candidate"}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="hidden sm:flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign out
              </button>
            </>
          ) : (
            <div className="hidden sm:flex items-center gap-2">
              <Link
                href="/login"
                className="rounded-lg px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
              >
                Sign in
              </Link>
              <Link
                href="/register"
                className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-indigo-700 transition-colors"
              >
                Get Started
              </Link>
            </div>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden rounded-lg p-2 text-slate-600 hover:bg-slate-100"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1">
          {links.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
          {user ? (
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-rose-600 hover:bg-rose-50"
            >
              <LogOut className="h-4 w-4" />
              Sign out ({user.name})
            </button>
          ) : (
            <div className="flex gap-2 pt-2">
              <Link
                href="/login"
                onClick={() => setMobileOpen(false)}
                className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-center text-sm font-medium"
              >
                Sign in
              </Link>
              <Link
                href="/register"
                onClick={() => setMobileOpen(false)}
                className="flex-1 rounded-lg bg-[#464feb] px-3 py-2 text-center text-sm font-semibold text-white"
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
