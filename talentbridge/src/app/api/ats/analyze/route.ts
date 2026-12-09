import { NextRequest, NextResponse } from "next/server";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  analyzeResume,
  extractTextFromBuffer,
  normalizeSkillList,
} from "@/lib/ai-engine";
import { safeJsonParse } from "@/lib/constants";

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    const contentType = req.headers.get("content-type") || "";

    let resumeText = "";
    let targetRole = "Full Stack Developer";
    let saveToProfile = true;
    let mergeSkills = true;
    let resumeFileName: string | undefined;
    let resumeFileUrl: string | undefined;

    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      const file = formData.get("file") as File | null;
      const pasted = formData.get("resumeText");
      targetRole = String(formData.get("targetRole") || "Full Stack Developer");
      saveToProfile = formData.get("saveToProfile") !== "false";
      mergeSkills = formData.get("mergeSkills") !== "false";

      if (file && file.size > 0) {
        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);
        resumeFileName = file.name;

        if (!process.env.VERCEL) {
          const uploadDir = path.join(
            process.cwd(),
            "public",
            "uploads",
            "resumes"
          );
          await mkdir(uploadDir, { recursive: true });
          const safeName = `${Date.now()}-${file.name.replace(
            /[^a-zA-Z0-9._-]/g,
            "_"
          )}`;
          await writeFile(path.join(uploadDir, safeName), buffer);
          resumeFileUrl = `/uploads/resumes/${safeName}`;
        }

        resumeText = extractTextFromBuffer(buffer, file.name);
      }

      if (pasted && String(pasted).trim().length > resumeText.length) {
        resumeText = String(pasted).trim();
      }
    } else {
      const body = await req.json();
      resumeText = String(body.resumeText || "").trim();
      targetRole = String(body.targetRole || "Full Stack Developer");
      saveToProfile = body.saveToProfile !== false;
      mergeSkills = body.mergeSkills !== false;
      resumeFileName = body.resumeFileName
        ? String(body.resumeFileName)
        : undefined;
    }

    if (!resumeText || resumeText.length < 20) {
      return NextResponse.json(
        {
          error:
            "Could not extract enough readable text from the CV. Please paste your CV text or upload a text-based PDF / .txt file.",
        },
        { status: 400 }
      );
    }

    const existingSkills = user?.candidateProfile
      ? safeJsonParse<string[]>(user.candidateProfile.skills, [])
      : [];

    const analysis = analyzeResume(resumeText, targetRole, existingSkills);

    if (user && user.role === "CANDIDATE" && saveToProfile) {
      const updatedSkills = mergeSkills
        ? normalizeSkillList([...existingSkills, ...analysis.extractedSkills])
        : existingSkills;

      await prisma.candidateProfile.upsert({
        where: { userId: user.id },
        create: {
          userId: user.id,
          targetRole,
          skills: JSON.stringify(updatedSkills),
          resumeText,
          resumeFileName: resumeFileName || "Uploaded_CV.txt",
          resumeFileUrl,
          atsScore: analysis.score,
          atsAnalysis: JSON.stringify(analysis),
        },
        update: {
          targetRole,
          skills: JSON.stringify(updatedSkills),
          resumeText,
          ...(resumeFileName && { resumeFileName }),
          ...(resumeFileUrl && { resumeFileUrl }),
          atsScore: analysis.score,
          atsAnalysis: JSON.stringify(analysis),
        },
      });
    }

    return NextResponse.json({
      analysis,
      resumeText,
      resumeFileName,
      resumeFileUrl,
    });
  } catch (err) {
    console.error("ATS analysis error:", err);
    return NextResponse.json(
      { error: "Failed to analyze CV." },
      { status: 500 }
    );
  }
}
