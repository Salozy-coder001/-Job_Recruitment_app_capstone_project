"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Building2, Loader2, Lock, Mail, UserCheck } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function loginWith(loginEmail: string, loginPassword: string) {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid credentials");
        return;
      }
      if (data.user.role === "EMPLOYER") {
        router.push("/employer/dashboard");
      } else {
        router.push("/jobs");
      }
      router.refresh();
    } catch {
      setError("Network error while signing in.");
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    loginWith(email, password);
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md space-y-6">
          <div className="rounded-2xl border border-slate-200/90 bg-white p-8 shadow-lg shadow-slate-900/5">
            <div className="text-center mb-6">
              <div className="mx-auto mb-3 h-14 w-14 overflow-hidden rounded-2xl ring-1 ring-slate-900/10 shadow-xs">
                <Image
                  src="/brand-logo.jpg"
                  alt="TalentBridge"
                  width={56}
                  height={56}
                  className="h-full w-full object-cover object-[center_20%] scale-125"
                />
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-950">
                Sign in to TalentBridge
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                Access your candidate career hub or recruiter dashboard
              </p>
            </div>

            {error && (
              <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2 text-sm focus:border-[#464feb] focus:outline-none focus:ring-2 focus:ring-[#464feb]/20"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2 text-sm focus:border-[#464feb] focus:outline-none focus:ring-2 focus:ring-[#464feb]/20"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#464feb] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#3840d6] disabled:opacity-60 transition-colors"
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                Sign In
              </button>
            </form>

            <p className="mt-5 text-center text-xs text-slate-600">
              Don&apos;t have an account?{" "}
              <Link
                href="/register"
                className="font-semibold text-[#464feb] hover:underline"
              >
                Create one now
              </Link>
            </p>
          </div>

          {/* 1-Click Demo Cards */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
              1-Click Demo Accounts (Password: Demo1234!)
            </p>
            <div className="grid gap-2.5">
              <button
                type="button"
                disabled={loading}
                onClick={() => loginWith("salome@talentbridge.dev", "Demo1234!")}
                className="flex items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2.5 text-left hover:border-[#464feb] hover:bg-[#464feb]/[0.03] transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <UserCheck className="h-4 w-4 text-[#464feb]" />
                  <div>
                    <p className="text-xs font-semibold text-slate-900">
                      Salome Adeyemi (Candidate)
                    </p>
                    <p className="text-[11px] text-slate-500">
                      salome@talentbridge.dev
                    </p>
                  </div>
                </div>
                <span className="text-xs font-semibold text-[#464feb]">
                  Sign in →
                </span>
              </button>

              <button
                type="button"
                disabled={loading}
                onClick={() => loginWith("employer@technova.io", "Demo1234!")}
                className="flex items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2.5 text-left hover:border-emerald-600 hover:bg-emerald-50/40 transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <Building2 className="h-4 w-4 text-emerald-600" />
                  <div>
                    <p className="text-xs font-semibold text-slate-900">
                      Sarah Chen · TechNova Labs (Employer)
                    </p>
                    <p className="text-[11px] text-slate-500">
                      employer@technova.io
                    </p>
                  </div>
                </div>
                <span className="text-xs font-semibold text-emerald-700">
                  Sign in →
                </span>
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
