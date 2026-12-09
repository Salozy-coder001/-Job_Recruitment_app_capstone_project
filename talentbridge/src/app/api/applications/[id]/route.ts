import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const STAGE_LABELS: Record<string, string> = {
  SUBMITTED: "Application Submitted",
  VIEWED: "Viewed by Employer",
  UNDER_REVIEW: "Under Review",
  SHORTLISTED: "Shortlisted",
  INTERVIEW_SCHEDULED: "Interview Scheduled",
  OFFERED: "Offer Extended",
  REJECTED: "Application Closed",
};

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const user = await getCurrentUser();
    if (!user || user.role !== "EMPLOYER") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const application = await prisma.application.findUnique({
      where: { id },
      include: { job: true },
    });

    if (!application || application.job.employerId !== user.id) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const body = await req.json();
    const newStatus = String(body.status || "").toUpperCase();
    const note = body.note ? String(body.note).trim() : "";

    if (!STAGE_LABELS[newStatus]) {
      return NextResponse.json(
        { error: "Invalid application stage." },
        { status: 400 }
      );
    }

    // Avoid duplicate event if already in that exact status and triggered automatically (like auto-VIEWED)
    if (application.status === newStatus && body.autoMarkViewed) {
      return NextResponse.json({ application });
    }

    const updated = await prisma.application.update({
      where: { id },
      data: {
        status: newStatus,
        events: {
          create: {
            stage: newStatus,
            note:
              note ||
              `${STAGE_LABELS[newStatus]} by ${
                user.companyName || user.name
              }.`,
            actorName: user.name,
          },
        },
      },
      include: {
        events: { orderBy: { createdAt: "asc" } },
        interview: true,
      },
    });

    await prisma.notification.create({
      data: {
        userId: application.candidateId,
        title: `Application Update: ${STAGE_LABELS[newStatus]}`,
        message: `Your application for ${application.job.title} at ${application.job.companyName} moved to ${STAGE_LABELS[newStatus]}.`,
        type: "STATUS_UPDATE",
        link: "/candidate/applications",
      },
    });

    return NextResponse.json({ application: updated });
  } catch (err) {
    console.error("Update application error:", err);
    return NextResponse.json(
      { error: "Failed to update application." },
      { status: 500 }
    );
  }
}
