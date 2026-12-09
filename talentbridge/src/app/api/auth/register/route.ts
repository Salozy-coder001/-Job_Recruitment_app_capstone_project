import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { setSessionCookie } from "@/lib/auth";
import { ensureDatabaseSeeded } from "@/lib/seed-data";

export async function POST(req: NextRequest) {
  try {
    await ensureDatabaseSeeded();
    const body = await req.json();
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    const role = body.role === "EMPLOYER" ? "EMPLOYER" : "CANDIDATE";
    const companyName = body.companyName ? String(body.companyName).trim() : null;
    const companyWebsite = body.companyWebsite
      ? String(body.companyWebsite).trim()
      : null;

    if (!name || !email || password.length < 6) {
      return NextResponse.json(
        { error: "Name, valid email, and password (6+ chars) are required." },
        { status: 400 }
      );
    }

    if (role === "EMPLOYER" && !companyName) {
      return NextResponse.json(
        { error: "Company name is required for employer accounts." },
        { status: 400 }
      );
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const slugBase = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    const uniqueSlug = `${slugBase || "candidate"}-${Math.random()
      .toString(36)
      .slice(2, 6)}`;

    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        role,
        companyName,
        companyWebsite,
        companyVerified:
          role === "EMPLOYER" &&
          Boolean(companyWebsite && !email.endsWith("@gmail.com")),
        candidateProfile:
          role === "CANDIDATE"
            ? {
                create: {
                  headline: "Aspiring Software Professional",
                  targetRole: "Full Stack Developer",
                  skills: JSON.stringify(["HTML", "CSS", "JavaScript"]),
                  experienceYears: 1,
                  educationLevel: "BACHELORS",
                  certifications: JSON.stringify([]),
                  portfolioSlug: uniqueSlug,
                },
              }
            : undefined,
      },
    });

    await prisma.notification.create({
      data: {
        userId: user.id,
        title: "Welcome to TalentBridge!",
        message:
          role === "CANDIDATE"
            ? "Upload your CV to unlock your AI ATS score and personalized job matches."
            : "Post your first role to see AI-ranked candidates automatically.",
        type: "SYSTEM",
        link: role === "CANDIDATE" ? "/candidate/ats" : "/employer/dashboard",
      },
    });

    await setSessionCookie({
      userId: user.id,
      email: user.email,
      role,
      name: user.name,
    });

    return NextResponse.json(
      {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          companyName: user.companyName,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Register error:", err);
    return NextResponse.json(
      { error: "Registration failed." },
      { status: 500 }
    );
  }
}
