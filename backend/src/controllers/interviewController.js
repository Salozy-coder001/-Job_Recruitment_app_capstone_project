import { prisma } from "../config/prisma.js";
import { getUserSegments } from "../middleware/auth.js";
import { generateMeetingLink, safeJsonParse } from "../utils/helpers.js";

export async function listInterviews(req, res) {
  const segments = getUserSegments(req.user);
  const requestedSegment = String(
    req.query.segment || segments.activeSegment || ""
  ).toUpperCase();

  const where =
    requestedSegment === "VENDOR" && segments.vendor
      ? { employerId: req.user.id }
      : requestedSegment === "CUSTOMER" || !segments.admin
        ? { seekerId: req.user.id }
        : {};

  const interviews = await prisma.interview.findMany({
    where,
    include: {
      job: { include: { company: true } },
      seeker: { select: { id: true, name: true, email: true } },
      employer: { select: { id: true, name: true, email: true } },
      application: { select: { id: true, matchScore: true, anonymousMode: true } },
    },
    orderBy: { scheduledAt: "asc" },
  });

  return res.json({ interviews });
}

export async function scheduleInterview(req, res) {
  try {
    const {
      applicationId,
      date,
      time = "10:00",
      durationMinutes = 45,
      platform = "GOOGLE_MEET",
      meetingLink = "",
      notes = "",
    } = req.body;

    if (!applicationId || !date) {
      return res
        .status(400)
        .json({ error: "Application and interview date are required." });
    }

    const app = await prisma.application.findUnique({
      where: { id: applicationId },
      include: { job: { include: { company: true } }, user: true },
    });

    if (!app || app.job.company.userId !== req.user.id) {
      return res.status(404).json({ error: "Application not found." });
    }

    const scheduledAt = new Date(`${date}T${time}:00`);
    if (isNaN(scheduledAt.getTime())) {
      return res.status(400).json({ error: "Invalid date or time." });
    }

    const finalLink =
      String(meetingLink).trim() || generateMeetingLink(platform);
    const platformLabel =
      platform === "GOOGLE_MEET"
        ? "Google Meet"
        : platform === "ZOOM"
          ? "Zoom"
          : platform === "TEAMS"
            ? "Microsoft Teams"
            : "In-Person";

    const emailPreview = `To: ${app.user.email}
Subject: Interview Scheduled — ${app.job.title} at ${app.job.company.name}

Hi ${app.user.name},

${req.user.name} from ${app.job.company.name} scheduled your ${durationMinutes}-minute interview.
Date & Time: ${scheduledAt.toLocaleString("en-US", {
      dateStyle: "full",
      timeStyle: "short",
    })}
Platform: ${platformLabel}
Meeting Link: ${finalLink}
${notes ? `\nNotes: ${notes}` : ""}`;

    const interview = await prisma.interview.upsert({
      where: { applicationId },
      create: {
        applicationId,
        jobId: app.jobId,
        employerId: req.user.id,
        seekerId: app.userId,
        scheduledAt,
        durationMinutes: Number(durationMinutes),
        platform,
        meetingLink: finalLink,
        notes: notes ? String(notes).trim() : null,
        emailPreview,
        status: "SCHEDULED",
      },
      update: {
        scheduledAt,
        durationMinutes: Number(durationMinutes),
        platform,
        meetingLink: finalLink,
        notes: notes ? String(notes).trim() : null,
        emailPreview,
        status: "RESCHEDULED",
      },
    });

    const timeline = safeJsonParse(app.timeline, []);
    timeline.push({
      status: "INTERVIEW",
      note: `${platformLabel} interview scheduled for ${scheduledAt.toLocaleString(
        "en-US",
        { dateStyle: "medium", timeStyle: "short" }
      )}.`,
      actor: req.user.name,
      timestamp: new Date().toISOString(),
    });

    await prisma.application.update({
      where: { id: applicationId },
      data: { status: "INTERVIEW", timeline: JSON.stringify(timeline) },
    });

    await prisma.notification.create({
      data: {
        userId: app.userId,
        title: `Interview Scheduled — ${app.job.company.name}`,
        message: `${platformLabel} interview for ${app.job.title} on ${scheduledAt.toLocaleDateString()}.`,
        type: "INTERVIEW",
        link: "/seeker/applications",
      },
    });

    return res.status(201).json({ interview, emailPreview });
  } catch (err) {
    console.error("Interview schedule error:", err);
    return res.status(500).json({ error: "Failed to schedule interview." });
  }
}

export async function updateInterview(req, res) {
  const { id } = req.params;
  const existing = await prisma.interview.findUnique({ where: { id } });
  if (!existing || existing.employerId !== req.user.id) {
    return res.status(404).json({ error: "Interview not found." });
  }

  const { date, time, platform, meetingLink, notes, status } = req.body;
  const scheduledAt =
    date && time ? new Date(`${date}T${time}:00`) : existing.scheduledAt;

  const interview = await prisma.interview.update({
    where: { id },
    data: {
      scheduledAt,
      ...(platform && { platform }),
      ...(meetingLink && { meetingLink }),
      ...(notes !== undefined && { notes }),
      status: status || "RESCHEDULED",
    },
  });

  await prisma.notification.create({
    data: {
      userId: existing.seekerId,
      title: "Interview Updated",
      message: `Your interview schedule was updated (${interview.status}).`,
      type: "INTERVIEW",
      link: "/seeker/applications",
    },
  });

  return res.json({ interview });
}

export async function cancelInterview(req, res) {
  const { id } = req.params;
  const existing = await prisma.interview.findUnique({ where: { id } });
  if (!existing || existing.employerId !== req.user.id) {
    return res.status(404).json({ error: "Interview not found." });
  }

  const interview = await prisma.interview.update({
    where: { id },
    data: { status: "CANCELLED" },
  });

  await prisma.notification.create({
    data: {
      userId: existing.seekerId,
      title: "Interview Cancelled",
      message: "Your scheduled interview was cancelled by the employer.",
      type: "INTERVIEW",
      link: "/seeker/applications",
    },
  });

  return res.json({ interview });
}
