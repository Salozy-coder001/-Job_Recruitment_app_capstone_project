"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Camera,
  CheckCircle2,
  Loader2,
  RotateCcw,
  Square,
  Upload,
  Video,
} from "lucide-react";

interface VideoIntroRecorderProps {
  existingUrl?: string | null;
  existingDuration?: number | null;
  onUploaded?: (url: string, duration: number) => void;
}

export function VideoIntroRecorder({
  existingUrl,
  existingDuration,
  onUploaded,
}: VideoIntroRecorderProps) {
  const videoPreviewRef = useRef<HTMLVideoElement | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const [mode, setMode] = useState<"idle" | "camera" | "recording" | "recorded">(
    "idle"
  );
  const [seconds, setSeconds] = useState(0);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [recordedUrl, setRecordedUrl] = useState<string | null>(
    existingUrl || null
  );
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      stopStream();
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  function stopStream() {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  }

  async function enableCamera() {
    setError(null);
    setSavedNotice(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 1280, height: 720 },
        audio: true,
      });
      streamRef.current = stream;
      setMode("camera");
      setTimeout(() => {
        if (videoPreviewRef.current) {
          videoPreviewRef.current.srcObject = stream;
          videoPreviewRef.current.muted = true;
          videoPreviewRef.current.play().catch(() => {});
        }
      }, 50);
    } catch {
      setError(
        "Camera/microphone permission unavailable. You can still upload a pre-recorded .mp4 or .webm video below."
      );
    }
  }

  function startRecording() {
    if (!streamRef.current) return;
    setError(null);
    setSavedNotice(null);
    chunksRef.current = [];
    setSeconds(0);

    const recorder = new MediaRecorder(streamRef.current, {
      mimeType: MediaRecorder.isTypeSupported("video/webm;codecs=vp8")
        ? "video/webm;codecs=vp8"
        : "video/webm",
    });

    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunksRef.current.push(e.data);
    };

    recorder.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: "video/webm" });
      const url = URL.createObjectURL(blob);
      setRecordedBlob(blob);
      setRecordedUrl(url);
      setMode("recorded");
      stopStream();
    };

    mediaRecorderRef.current = recorder;
    recorder.start(250);
    setMode("recording");

    timerRef.current = setInterval(() => {
      setSeconds((prev) => {
        if (prev + 1 >= 60) {
          stopRecording();
          return 60;
        }
        return prev + 1;
      });
    }, 1000);
  }

  function stopRecording() {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== "inactive"
    ) {
      mediaRecorderRef.current.stop();
    }
  }

  async function uploadBlob(blob: Blob, durationSec: number) {
    setUploading(true);
    setError(null);
    setSavedNotice(null);
    try {
      const formData = new FormData();
      formData.append("video", blob, "intro.webm");
      formData.append("duration", String(Math.max(1, durationSec)));
      const res = await fetch("/api/upload/video", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Upload failed");
      }
      setRecordedUrl(data.videoIntroUrl);
      setSavedNotice("60-second video introduction saved to your profile!");
      onUploaded?.(data.videoIntroUrl, data.duration);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    await uploadBlob(file, 45);
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h3 className="text-base font-semibold text-slate-900 flex items-center gap-2">
            <Video className="h-4 w-4 text-[#464feb]" />
            60-Second Video Introduction
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Stand out to employers with a crisp 60-second pitch before interviews.
          </p>
        </div>
        {existingDuration && (
          <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 border border-emerald-200">
            Saved ({existingDuration}s)
          </span>
        )}
      </div>

      <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-slate-950 aspect-video flex items-center justify-center">
        {mode === "camera" || mode === "recording" ? (
          <video
            ref={videoPreviewRef}
            autoPlay
            playsInline
            muted
            className="h-full w-full object-cover"
          />
        ) : recordedUrl ? (
          <video
            src={recordedUrl}
            controls
            className="h-full w-full object-contain"
          />
        ) : (
          <div className="text-center px-6 py-8">
            <Camera className="h-10 w-10 text-slate-500 mx-auto mb-2" />
            <p className="text-sm font-medium text-slate-300">
              No video introduction recorded yet
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Introduce your background, top stack, and what excites you in 60s.
            </p>
          </div>
        )}

        {mode === "recording" && (
          <div className="absolute top-3 left-3 flex items-center gap-2 rounded-full bg-rose-600/90 px-3 py-1 text-xs font-semibold text-white shadow">
            <span className="h-2 w-2 rounded-full bg-white animate-pulse" />
            REC 00:{String(seconds).padStart(2, "0")} / 01:00
          </div>
        )}
      </div>

      {mode === "recording" && (
        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
          <div
            className="h-full bg-rose-600 transition-all duration-300"
            style={{ width: `${(seconds / 60) * 100}%` }}
          />
        </div>
      )}

      {error && (
        <p className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 border border-rose-200">
          {error}
        </p>
      )}

      {savedNotice && (
        <p className="mt-3 flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700 border border-emerald-200">
          <CheckCircle2 className="h-4 w-4" />
          {savedNotice}
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-2.5">
        {mode === "idle" || mode === "recorded" ? (
          <button
            type="button"
            onClick={enableCamera}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#464feb] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#3840d6] transition-colors"
          >
            {recordedUrl ? (
              <>
                <RotateCcw className="h-3.5 w-3.5" />
                Record New Intro
              </>
            ) : (
              <>
                <Camera className="h-3.5 w-3.5" />
                Open Webcam
              </>
            )}
          </button>
        ) : mode === "camera" ? (
          <button
            type="button"
            onClick={startRecording}
            className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-rose-700 transition-colors"
          >
            <span className="h-2.5 w-2.5 rounded-full bg-white" />
            Start 60s Recording
          </button>
        ) : (
          <button
            type="button"
            onClick={stopRecording}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 transition-colors"
          >
            <Square className="h-3.5 w-3.5 fill-current" />
            Stop Recording ({60 - seconds}s left)
          </button>
        )}

        {mode === "recorded" && recordedBlob && (
          <button
            type="button"
            disabled={uploading}
            onClick={() => uploadBlob(recordedBlob, seconds || 15)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
          >
            {uploading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <CheckCircle2 className="h-3.5 w-3.5" />
            )}
            Save Recording to Profile
          </button>
        )}

        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50">
          <Upload className="h-3.5 w-3.5" />
          Upload Video File (.mp4/.webm)
          <input
            type="file"
            accept="video/mp4,video/webm"
            onChange={handleFileUpload}
            className="hidden"
          />
        </label>
      </div>
    </div>
  );
}
