import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { safeJsonParse } from "@/lib/constants";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== "EMPLOYER") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const jobs = await prisma.job.findMany({
    where: { employerId: user.id },
    include: {
      applications: {
        include: {
          candidate: {
            include: { candidateProfile: true },
          },
        },
      },
    },
  });

  const interviewsCount = await prisma.interview.count({
    where: { employerId: user.id, status: "SCHEDULED" },
  });

  const allApps = jobs.flatMap((j) => j.applications);
  const totalApplications = allApps.length;

  const oneWeekAgo = new Date(Date.now() - 7 * 24 * 3600 * 1000);
  const applicationsThisWeek = allApps.filter(
    (a) => a.createdAt >= oneWeekAgo
  ).length;

  const avgScore =
    totalApplications > 0
      ? Math.round(
          allApps.reduce((sum, a) => sum + a.matchScore, 0) / totalApplications
        )
      : 0;

  // Top skills across applicants
  const skillCounts = new Map<string, number>();
  for (const app of allApps) {
    const skills = safeJsonParse<string[]>(
      app.candidate.candidateProfile?.skills,
      []
    );
    for (const s of skills) {
      skillCounts.set(s, (skillCounts.get(s) || 0) + 1);
    }
  }
  const topSkills = Array.from(skillCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 7)
    .map(([skill, count]) => ({ skill, count }));

  // Pipeline funnel counts
  const stageCounts: Record<string, number> = {
    SUBMITTED: 0,
    VIEWED: 0,
    UNDER_REVIEW: 0,
    SHORTLISTED: 0,
    INTERVIEW_SCHEDULED: 0,
    OFFERED: 0,
  };
  for (const app of allApps) {
    if (stageCounts[app.status] !== undefined) {
      stageCounts[app.status]++;
    }
  }

  // Score distribution buckets
  const scoreBuckets = [
    { label: "90–100%", count: allApps.filter((a) => a.matchScore >= 90).length },
    {
      label: "75–89%",
      count: allApps.filter((a) => a.matchScore >= 75 && a.matchScore < 90).length,
    },
    {
      label: "60–74%",
      count: allApps.filter((a) => a.matchScore >= 60 && a.matchScore < 75).length,
    },
    { label: "< 60%", count: allApps.filter((a) => a.matchScore < 60).length },
  ];

  // Job breakdown
  const jobBreakdown = jobs.map((j) => ({
    id: j.id,
    title: j.title,
    applicants: j.applications.length,
    avgMatch:
      j.applications.length > 0
        ? Math.round(
            j.applications.reduce((s, a) => s + a.matchScore, 0) /
              j.applications.length
          )
        : 0,
  }));

  return NextResponse.json({
    summary: {
      totalJobs: jobs.length,
      openJobs: jobs.filter((j) => j.status === "OPEN").length,
      totalApplications,
      applicationsThisWeek,
      avgScore,
      scheduledInterviews: interviewsCount,
      topSkill: topSkills[0]?.skill || "React",
    },
    topSkills,
    pipeline: Object.entries(stageCounts).map(([stage, count]) => ({
      stage,
      count,
    })),
    scoreBuckets,
    jobBreakdown,
  });
}
