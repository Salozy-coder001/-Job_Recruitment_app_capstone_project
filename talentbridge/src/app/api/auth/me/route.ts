import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { normalizeSkillList } from "@/lib/ai-engine";
import { safeJsonParse } from "@/lib/constants";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ user: null }, { status: 401 });
  }

  const unreadCount = await prisma.notification.count({
    where: { userId: user.id, read: false },
  });

  const profile = user.candidateProfile
    ? {
        ...user.candidateProfile,
        skills: safeJsonParse<string[]>(user.candidateProfile.skills, []),
        certifications: safeJsonParse<string[]>(
          user.candidateProfile.certifications,
          []
        ),
        atsAnalysis: safeJsonParse(user.candidateProfile.atsAnalysis, null),
      }
    : null;

  return NextResponse.json({
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      title: user.title,
      location: user.location,
      bio: user.bio,
      companyName: user.companyName,
      companyWebsite: user.companyWebsite,
      companyVerified: user.companyVerified,
      candidateProfile: profile,
      unreadNotifications: unreadCount,
    },
  });
}

export async function PATCH(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();

  await prisma.user.update({
    where: { id: user.id },
    data: {
      name: body.name !== undefined ? String(body.name).trim() : user.name,
      title: body.title !== undefined ? String(body.title).trim() : user.title,
      location:
        body.location !== undefined
          ? String(body.location).trim()
          : user.location,
      bio: body.bio !== undefined ? String(body.bio).trim() : user.bio,
      companyName:
        body.companyName !== undefined
          ? String(body.companyName).trim()
          : user.companyName,
      companyWebsite:
        body.companyWebsite !== undefined
          ? String(body.companyWebsite).trim()
          : user.companyWebsite,
    },
  });

  if (user.role === "CANDIDATE") {
    const skills = Array.isArray(body.skills)
      ? normalizeSkillList(body.skills.map(String))
      : undefined;
    const certifications = Array.isArray(body.certifications)
      ? body.certifications.map((c: unknown) => String(c).trim()).filter(Boolean)
      : undefined;

    await prisma.candidateProfile.upsert({
      where: { userId: user.id },
      create: {
        userId: user.id,
        headline: body.headline ? String(body.headline).trim() : "Developer",
        targetRole: body.targetRole
          ? String(body.targetRole).trim()
          : "Full Stack Developer",
        skills: JSON.stringify(skills || []),
        experienceYears: Number(body.experienceYears ?? 0),
        educationLevel: String(body.educationLevel || "BACHELORS"),
        certifications: JSON.stringify(certifications || []),
      },
      update: {
        ...(body.headline !== undefined && {
          headline: String(body.headline).trim(),
        }),
        ...(body.targetRole !== undefined && {
          targetRole: String(body.targetRole).trim(),
        }),
        ...(skills !== undefined && { skills: JSON.stringify(skills) }),
        ...(body.experienceYears !== undefined && {
          experienceYears: Math.max(0, Number(body.experienceYears) || 0),
        }),
        ...(body.educationLevel !== undefined && {
          educationLevel: String(body.educationLevel),
        }),
        ...(certifications !== undefined && {
          certifications: JSON.stringify(certifications),
        }),
      },
    });
  }

  const updated = await getCurrentUser();
  return NextResponse.json({ user: updated });
}
