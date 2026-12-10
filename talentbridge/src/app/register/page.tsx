"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Building2, Loader2, UserCircle } from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const [role, setRole] = useState<"CANDIDATE" | "EMPLOYER">("CANDIDATE");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [companyWebsite, setCompanyWebsite] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          password,
          role,
          companyName: role === "EMPLOYER" ? companyName : undefined,
          companyWebsite: role === "EMPLOYER" ? companyWebsite : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Registration failed");
        return;
      }
      router.push(
        role === "EMPLOYER" ? "/employer/dashboard" : "/candidate/ats"
      );
      router.refresh();
    } catch {
      setError("Network error during registration.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-2xl border border-slate-200/90 bg-white p-8 shadow-lg shadow-slate-900/5">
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
              Create Your Account
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Join TalentBridge as a job seeker or verified employer
            </p>
          </div>

          {/* Role Toggle */}
          <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1 mb-5">
            <button
              type="button"
              onClick={() => setRole("CANDIDATE")}
              className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-all ${
                role === "CANDIDATE"
                  ? "bg-white text-[#464feb] shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <UserCircle className="h-4 w-4" />
              Job Seeker
            </button>
            <button
              type="button"
              onClick={() => setRole("EMPLOYER")}
              className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-all ${
                role === "EMPLOYER"
                  ? "bg-white text-[#464feb] shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Building2 className="h-4 w-4" />
              Employer
            </button>
          </div>

          {error && (
            <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Full Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Salome Adeyemi"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-[#464feb] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-[#464feb] focus:outline-none"
              />
            </div>

            {role === "EMPLOYER" && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Company Name
                  </label>
                  <input
                    type="text"
                    required
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="TechNova Labs"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-[#464feb] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Company Website (for Verification Badge)
                  </label>
                  <input
                    type="url"
                    value={companyWebsite}
                    onChange={(e) => setCompanyWebsite(e.target.value)}
                    placeholder="https://technova.io"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-[#464feb] focus:outline-none"
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Password (6+ characters)
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-[#464feb] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#464feb] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#3840d6] disabled:opacity-60"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              Create {role === "EMPLOYER" ? "Employer" : "Candidate"} Account
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-slate-600">
            Already registered?{" "}
            <Link
              href="/login"
              className="font-semibold text-[#464feb] hover:underline"
            >
              Sign in
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
