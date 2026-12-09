import React, { useEffect, useRef, useState } from "react";
import { Camera, CheckCircle2, Loader2, RotateCcw, Smartphone, Square, Upload, Video } from "lucide-react";
import { apiRequest } from "../services/api";

function pickSupportedRecorderFormat() {
  if (typeof MediaRecorder === "undefined") {
    return { mimeType: "", ext: "webm" };
  }
  const candidates = [
    { mimeType: "video/webm;codecs=vp8,opus", ext: "webm" },
    { mimeType: "video/webm", ext: "webm" },
    { mimeType: "video/mp4", ext: "mp4" },
  ];
  for (const item of candidates) {
    if (typeof MediaRecorder.isTypeSupported !== "function" || MediaRecorder.isTypeSupported(item.mimeType)) {
      return item;
    }
  }
  return { mimeType: "", ext: "webm" };
}

function getFileExtension(file, fallback = "webm") {
  const nameExt = file?.name?.split(".").pop()?.toLowerCase();
  if (nameExt && /^[a-z0-9]{2,5}$/.test(nameExt)) return nameExt;
  if (file?.type?.includes("mp4")) return "mp4";
  if (file?.type?.includes("3gpp")) return "3gp";
  if (file?.type?.includes("quicktime")) return "mov";
  return fallback;
}

export function VideoIntroRecorder({ existingUrl, existingDuration, onUploaded }) {
  const videoPreviewRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const streamRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);
  const objectUrlRef = useRef(null);

  const [mode, setMode] = useState("idle");
  const [seconds, setSeconds] = useState(0);
  const [recordedBlob, setRecordedBlob] = useState(null);
  const [recordedExt, setRecordedExt] = useState("webm");
  const [recordedUrl, setRecordedUrl] = useState(existingUrl || null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);
  const [savedNotice, setSavedNotice] = useState(null);

  const canInAppRecord =
    typeof navigator !== "undefined" &&
    Boolean(navigator.mediaDevices?.getUserMedia) &&
    typeof MediaRecorder !== "undefined";

  useEffect(() => {
    setRecordedUrl(existingUrl || null);
  }, [existingUrl]);

  useEffect(() => {
    return () => {
      if (streamRef.current) streamRef.current.getTracks().forEach((t) => t.stop());
      if (timerRef.current) clearInterval(timerRef.current);
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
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
    if (!canInAppRecord) {
      setError("In-browser webcam unavailable on this device. Use Record with Phone Camera or Upload Video below.");
      return;
    }

    try {
      let stream;
      try {
        // Lightweight constraints tuned for small/low-RAM Android phones
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: "user",
            width: { ideal: 640 },
            height: { ideal: 360 },
            frameRate: { ideal: 24, max: 30 },
          },
          audio: true,
        });
      } catch {
        stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      }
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
      setError("Camera unavailable. Use Record with Phone Camera or Upload Video below.");
    }
  }

  function startRecording() {
    if (!streamRef.current) return;
    setError(null);
    chunksRef.current = [];
    setSeconds(0);

    const { mimeType, ext } = pickSupportedRecorderFormat();
    const recorder = mimeType
      ? new MediaRecorder(streamRef.current, { mimeType })
      : new MediaRecorder(streamRef.current);
    const actualMime = recorder.mimeType || mimeType || "video/webm";
    const resolvedExt = actualMime.includes("mp4") ? "mp4" : ext;

    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunksRef.current.push(e.data);
    };
    recorder.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: actualMime });
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
      }
      const nextUrl = URL.createObjectURL(blob);
      objectUrlRef.current = nextUrl;
      setRecordedBlob(blob);
      setRecordedExt(resolvedExt);
      setRecordedUrl(nextUrl);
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
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }
  }

  async function uploadBlob(blob, durationSec, extOverride) {
    setUploading(true);
    setError(null);
    setSavedNotice(null);
    try {
      const ext = extOverride || getFileExtension(blob, recordedExt);
      const formData = new FormData();
      formData.append("video", blob, `intro.${ext}`);
      formData.append("duration", String(Math.max(1, durationSec)));
      const data = await apiRequest("/api/resume/video", {
        method: "POST",
        body: formData,
      });
      setRecordedUrl(data.videoIntroUrl);
      setSavedNotice("60-second video introduction saved to your profile!");
      onUploaded?.(data.videoIntroUrl, data.duration);
    } catch (err) {
      setError(err.message || "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div>
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Video className="h-4 w-4 text-[#464feb] shrink-0" />
            60-Second Video Introduction
          </h3>
          <p className="text-xs text-slate-500">
            Let employers meet you before scheduling an interview.
          </p>
        </div>
        {existingDuration && (
          <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
            Saved ({existingDuration}s)
          </span>
        )}
      </div>

      <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-slate-950 aspect-video flex items-center justify-center">
        {mode === "camera" || mode === "recording" ? (
          <video ref={videoPreviewRef} autoPlay playsInline muted className="h-full w-full object-cover" />
        ) : recordedUrl ? (
          <video src={recordedUrl} controls playsInline preload="metadata" className="h-full w-full object-contain" />
        ) : (
          <div className="text-center px-4 sm:px-6">
            <Camera className="h-8 w-8 sm:h-10 sm:w-10 text-slate-500 mx-auto mb-2" />
            <p className="text-xs sm:text-sm font-medium text-slate-300">No video intro saved yet</p>
          </div>
        )}
        {mode === "recording" && (
          <div className="absolute top-2.5 left-2.5 flex items-center gap-2 rounded-full bg-rose-600 px-2.5 py-1 text-[11px] font-semibold text-white">
            <span className="h-2 w-2 rounded-full bg-white animate-pulse" />
            REC 00:{String(seconds).padStart(2, "0")} / 01:00
          </div>
        )}
      </div>

      {error && <p className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700">{error}</p>}
      {savedNotice && (
        <p className="mt-3 flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-700">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          {savedNotice}
        </p>
      )}

      <div className="mt-4 flex flex-wrap gap-2">
        {mode === "idle" || mode === "recorded" ? (
          canInAppRecord && (
            <button
              type="button"
              onClick={enableCamera}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#464feb] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#3840d6]"
            >
              {recordedUrl ? <RotateCcw className="h-3.5 w-3.5" /> : <Camera className="h-3.5 w-3.5" />}
              {recordedUrl ? "Record New Intro" : "Open Camera"}
            </button>
          )
        ) : mode === "camera" ? (
          <button
            type="button"
            onClick={startRecording}
            className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-rose-700"
          >
            Start 60s Recording
          </button>
        ) : (
          <button
            type="button"
            onClick={stopRecording}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white"
          >
            <Square className="h-3.5 w-3.5 fill-current" />
            Stop ({60 - seconds}s left)
          </button>
        )}

        {mode === "recorded" && recordedBlob && (
          <button
            type="button"
            disabled={uploading}
            onClick={() => uploadBlob(recordedBlob, seconds || 15, recordedExt)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
          >
            {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <CheckCircle2 className="h-3.5 w-3.5" />}
            Save Recording
          </button>
        )}

        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50">
          <Smartphone className="h-3.5 w-3.5 text-[#464feb]" />
          Record with Phone Camera
          <input
            type="file"
            accept="video/*,video/mp4,video/webm,video/3gpp"
            capture="user"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) uploadBlob(f, 45);
            }}
            className="hidden"
          />
        </label>

        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50">
          <Upload className="h-3.5 w-3.5" />
          Upload Video
          <input
            type="file"
            accept="video/mp4,video/webm,video/quicktime,video/3gpp,.mp4,.webm,.mov,.3gp,.m4v"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) uploadBlob(f, 45);
            }}
            className="hidden"
          />
        </label>
      </div>
    </div>
  );
}
