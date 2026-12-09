import { NextRequest, NextResponse } from "next/server";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "CANDIDATE") {
      return NextResponse.json(
        { error: "Candidate authentication required." },
        { status: 401 }
      );
    }

    const formData = await req.formData();
    const video = formData.get("video") as File | null;
    const duration = Math.min(60, Math.max(1, Number(formData.get("duration") || 30)));

    if (!video || video.size === 0) {
      return NextResponse.json(
        { error: "No video file provided." },
        { status: 400 }
      );
    }

    if (video.size > 35 * 1024 * 1024) {
      return NextResponse.json(
        { error: "Video must be under 35MB." },
        { status: 400 }
      );
    }

    const bytes = await video.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const ext = video.type.includes("mp4") ? "mp4" : "webm";
    let videoIntroUrl: string;

    if (process.env.VERCEL) {
      const mime = video.type || (ext === "mp4" ? "video/mp4" : "video/webm");
      videoIntroUrl = `data:${mime};base64,${buffer.toString("base64")}`;
    } else {
      const uploadDir = path.join(process.cwd(), "public", "uploads", "videos");
      await mkdir(uploadDir, { recursive: true });
      const fileName = `intro-${user.id}-${Date.now()}.${ext}`;
      await writeFile(path.join(uploadDir, fileName), buffer);
      videoIntroUrl = `/uploads/videos/${fileName}`;
    }

    await prisma.candidateProfile.upsert({
      where: { userId: user.id },
      create: {
        userId: user.id,
        videoIntroUrl,
        videoIntroDuration: duration,
      },
      update: {
        videoIntroUrl,
        videoIntroDuration: duration,
      },
    });

    return NextResponse.json({ videoIntroUrl, duration });
  } catch (err) {
    console.error("Video upload error:", err);
    return NextResponse.json(
      { error: "Failed to upload video introduction." },
      { status: 500 }
    );
  }
}
