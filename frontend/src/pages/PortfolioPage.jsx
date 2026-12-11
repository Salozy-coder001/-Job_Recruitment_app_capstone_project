import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { MainLayout } from "../layouts/MainLayout";
import { UserAvatar } from "../components/UserAvatar";
import { apiRequest } from "../services/api";
import { Award, Briefcase, Download, GraduationCap, Loader2, MapPin, Video } from "lucide-react";

export function PortfolioPage() {
  const { slug } = useParams();
  const [portfolio, setPortfolio] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest(`/api/resume/portfolio/${slug}`)
      .then((d) => setPortfolio(d.portfolio))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [slug]);

  return (
    <MainLayout>
      <div className="mx-auto max-w-4xl px-3 py-6 sm:px-6 sm:py-10 lg:px-8">
        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="h-7 w-7 animate-spin text-[#464feb]" />
          </div>
        ) : !portfolio ? (
          <div className="rounded-2xl border bg-white p-12 text-center text-sm text-slate-500">
            Candidate portfolio not found.
          </div>
        ) : (
          <div className="space-y-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-xs">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="flex items-start gap-4">
                  <UserAvatar user={portfolio} size="xl" />
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-[#464feb]">
                      TalentBridge Verified Portfolio
                    </span>
                    <h1 className="mt-1 text-3xl font-extrabold text-slate-900">
                      {portfolio.name}
                    </h1>
                    <p className="mt-1 text-base text-slate-600">{portfolio.headline}</p>
                    <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-slate-500">
                      <MapPin className="h-3.5 w-3.5" />
                      {portfolio.location} · {portfolio.experienceYears} years experience
                    </p>
                  </div>
                </div>

                {portfolio.resume && (
                  <a
                    href={`/api/resume/portfolio/${slug}/download`}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#464feb] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#3840d6]"
                  >
                    <Download className="h-4 w-4" />
                    Download Resume
                  </a>
                )}
              </div>

              {portfolio.bio && (
                <p className="mt-5 border-t border-slate-100 pt-4 text-sm text-slate-700">
                  {portfolio.bio}
                </p>
              )}

              <div className="mt-5 flex flex-wrap gap-1.5">
                {portfolio.skills.map((s) => (
                  <span
                    key={s}
                    className="rounded-lg bg-[#464feb]/10 px-2.5 py-1 text-xs font-semibold text-[#464feb]"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>

            {portfolio.videoIntroUrl && (
              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <h2 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
                  <Video className="h-4 w-4 text-[#464feb]" />
                  60-Second Video Introduction
                </h2>
                <video
                  src={portfolio.videoIntroUrl}
                  controls
                  playsInline
                  preload="metadata"
                  className="w-full max-h-80 rounded-xl bg-slate-950"
                />
              </div>
            )}

            <div className="grid gap-6 md:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <h2 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
                  <Briefcase className="h-4 w-4 text-[#464feb]" />
                  Experience
                </h2>
                {portfolio.experienceDetails.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    {portfolio.experienceYears} years of industry experience.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {portfolio.experienceDetails.map((exp, i) => (
                      <div key={i} className="border-l-2 border-[#464feb]/30 pl-3">
                        <p className="text-sm font-bold text-slate-900">{exp.title}</p>
                        <p className="text-xs font-medium text-[#464feb]">
                          {exp.company} · {exp.period}
                        </p>
                        <p className="mt-1 text-xs text-slate-600">{exp.summary}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <h2 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
                  <GraduationCap className="h-4 w-4 text-emerald-600" />
                  Education &amp; Certifications
                </h2>
                {portfolio.educationDetails && (
                  <p className="text-xs font-semibold text-slate-800 mb-3">
                    {portfolio.educationDetails}
                  </p>
                )}
                <div className="space-y-2">
                  {portfolio.certifications.map((c, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-2 rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs font-medium text-emerald-800"
                    >
                      <Award className="h-3.5 w-3.5" />
                      {c}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {portfolio.projectsDetails.length > 0 && (
              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <h2 className="text-sm font-bold text-slate-900 mb-4">
                  Featured Projects
                </h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  {portfolio.projectsDetails.map((p, i) => (
                    <div key={i} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                      <h3 className="text-sm font-bold text-slate-900">{p.name}</h3>
                      <p className="text-[11px] font-semibold text-[#464feb] mt-0.5">
                        {p.stack}
                      </p>
                      <p className="mt-2 text-xs text-slate-600">{p.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </MainLayout>
  );
}
