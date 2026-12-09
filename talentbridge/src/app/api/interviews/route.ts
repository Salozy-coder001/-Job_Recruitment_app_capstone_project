import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

function generateMeetingLink(platform: string): string {
  const code = Math.random().toString(36).slice(2, 5);
  const code2 = Math.random().toString(36).slice(2, 6);
  const code3 = Math.random().toString(36).slice(2, 5);
  if (platform === "ZOOM") {
    return `https://zoom.us/j/${Math.floor(10000000000 + Math.random() * 89999999999)}`;
  }
  if (platform === "TEAMS") {
    return `https://teams.microsoft.com/l/meetup-join/tb-${code}-${code2}`;
  }
  if (platform === "ONSITE") {
    return "In-Person Office Headquarters";
  }
  return `https://meet.google.com/${code}-${code2}-${code3}`;
}

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const interviews = await prisma.interview.findMany({
    where:
      user.role === "EMPLOYER"
        ? { employerId: user.id }
        : { candidateId: user.id },
    include: {
      job: { select: { title: true, companyName: true } },
      candidate: { select: { id: true, name: true, email: true } },
      employer: { select: { id: true, name: true, companyName: true } },
      application: { select: { id: true, matchScore: true, anonymousMode: true } },
    },
    orderBy: { scheduledAt: "asc" },
  });

  return NextResponse.json({ interviews });
}

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "EMPLOYER") {
      return NextResponse.json(
        { error: "Employer authentication required." },
        { status: 401 }
      );
    }

    const body = await req.json();
    const applicationId = String(body.applicationId || "");
    const date = String(body.date || "");
    const time = String(body.time || "10:00");
    const durationMinutes = Number(body.durationMinutes || 45);
    const platform = String(body.platform || "GOOGLE_MEET");
    const notes = body.notes ? String(body.notes).trim() : null;
    const customLink = body.meetingLink ? String(body.meetingLink).trim() : "";

    if (!applicationId || !date) {
      return NextResponse.json(
        { error: "Application and interview date are required." },
        { status: 400 }
      );
    }

    const application = await prisma.application.findUnique({
      where: { id: applicationId },
      include: { job: true, candidate: true },
    });

    if (!application || application.job.employerId !== user.id) {
      return NextResponse.json({ error: "Application not found." }, { status: 404 });
    }

    const scheduledAt = new Date(`${date}T${time}:00`);
    if (isNaN(scheduledAt.getTime())) {
      return NextResponse.json({ error: "Invalid date or time." }, { status: 400 });
    }

    const meetingLink = customLink || generateMeetingLink(platform);
    const platformName =
      platform === "GOOGLE_MEET"
        ? "Google Meet"
        : platform === "ZOOM"
          ? "Zoom"
          : platform === "TEAMS"
            ? "Microsoft Teams"
            : "In-Person";

    const emailPreview = `To: ${application.candidate.email}
Subject: Interview Scheduled — ${application.job.title} at ${application.job.companyName}

Hi ${application.candidate.name},

Great news! ${user.name} (${application.job.companyName}) has scheduled your ${durationMinutes}-minute interview.

Date & Time: ${scheduledAt.toLocaleString("en-US", {
      dateStyle: "full",
      timeStyle: "short",
    })}
Platform: ${platformName}
Meeting Link: ${meetingLink}
${notes ? `\nAgenda / Notes: ${notes}` : ""}

Track your interview anytime in your TalentBridge dashboard.`;

    const interview = await prisma.interview.upsert({
      where: { applicationId },
      create: {
        applicationId,
        jobId: application.jobId,
        employerId: user.id,
        candidateId: application.candidateId,
        scheduledAt,
        durationMinutes,
        platform,
        meetingLink,
        notes,
        emailPreview,
        status: "SCHEDULED",
      },
      update: {
        scheduledAt,
        durationMinutes,
        platform,
        meetingLink,
        notes,
        emailPreview,
        status: "SCHEDULED",
      },
    });

    await prisma.application.update({
      where: { id: applicationId },
      data: {
        status: "INTERVIEW_SCHEDULED",
        events: {
          create: {
            stage: "INTERVIEW_SCHEDULED",
            note: `${platformName} interview scheduled for ${scheduledAt.toLocaleString(
              "en-US",
              { dateStyle: "medium", timeStyle: "short" }
            )}.`,
            actorName: user.name,
          },
        },
      },
    });

    await prisma.notification.create({
      data: {
        userId: application.candidateId,
        title: `Interview Scheduled — ${application.job.companyName}`,
        message: `${platformName} interview for ${application.job.title} on ${scheduledAt.toLocaleDateString()}.`,
        type: "INTERVIEW",
        link: "/candidate/applications",
      },
    });

    return NextResponse.json({ interview, emailPreview }, { status: 201 });
  } catch (err) {
    console.error("Schedule interview error:", err);
    return NextResponse.json(
      { error: "Failed to schedule interview." },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || user.role !== "EMPLOYER") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const id = String(body.id || "");
  const status = String(body.status || "COMPLETED");

  const existing = await prisma.interview.findUnique({ where: { id } });
  if (!existing || existing.employerId !== user.id) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const interview = await prisma.interview.update({
    where: { id },
    data: { status },
  });

  return NextResponse.json({ interview });
}
