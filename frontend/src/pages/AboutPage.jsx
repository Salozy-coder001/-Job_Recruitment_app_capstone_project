import React from "react";
import { MainLayout } from "../layouts/MainLayout";
import { Award, ShieldCheck, Sparkles, Target } from "lucide-react";

export function AboutPage() {
  return (
    <MainLayout>
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs grid gap-6 md:grid-cols-12 md:items-center">
          <div className="md:col-span-8">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#464feb]/10 px-3 py-1 text-xs font-semibold text-[#464feb] mb-3">
              <Sparkles className="h-3.5 w-3.5" />
              About TalentBridge
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              Transforming Recruitment Into a Transparent Career Ecosystem
            </h1>
            <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
              Traditional job boards leave applicants in the dark and overwhelm
              recruiters with unranked PDFs. TalentBridge unifies AI resume
              scoring, weighted candidate ranking, real-time application tracking,
              interview scheduling, career roadmaps, and mock interview coaching in
              a modular React + Express architecture.
            </p>
          </div>
          <div className="md:col-span-4 overflow-hidden rounded-2xl border border-slate-200 h-52 sm:h-60">
            <img
              src="/brand-logo.jpg"
              alt="TalentBridge Platform"
              className="h-full w-full object-cover object-[center_18%] scale-125"
            />
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <Target className="h-6 w-6 text-[#464feb] mb-3" />
            <h2 className="text-base font-bold text-slate-900">Our Mission</h2>
            <p className="mt-2 text-sm text-slate-600">
              Give every job seeker clear feedback on skill gaps and ATS
              readiness while helping employers surface top-fit talent fairly.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <Award className="h-6 w-6 text-emerald-600 mb-3" />
            <h2 className="text-base font-bold text-slate-900">Our Vision</h2>
            <p className="mt-2 text-sm text-slate-600">
              Turn every job application into a measurable growth opportunity
              with guided learning paths and interactive interview practice.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <ShieldCheck className="h-6 w-6 text-amber-600 mb-3" />
            <h2 className="text-base font-bold text-slate-900">Trust &amp; Fairness</h2>
            <p className="mt-2 text-sm text-slate-600">
              Verified employer badges, transparent interview reviews, and
              anonymous first-round screening reduce bias and hiring fraud.
            </p>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
