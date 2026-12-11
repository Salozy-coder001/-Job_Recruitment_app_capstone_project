import React, { useState } from "react";

const SIZE_CLASSES = {
  xs: "h-6 w-6 text-[10px]",
  sm: "h-8 w-8 text-xs",
  md: "h-9 w-9 text-xs",
  lg: "h-12 w-12 text-base",
  xl: "h-20 w-20 text-2xl",
};

export function UserAvatar({ user, size = "sm", className = "" }) {
  const [imgError, setImgError] = useState(false);
  const sizeCls = SIZE_CLASSES[size] || SIZE_CLASSES.sm;
  const initials = String(user?.name || "U")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p.charAt(0).toUpperCase())
    .join("");

  if (user?.avatarUrl && !imgError) {
    return (
      <div
        className={`${sizeCls} shrink-0 overflow-hidden rounded-full border border-slate-200 bg-slate-100 shadow-2xs ${className}`}
      >
        <img
          src={user.avatarUrl}
          alt={user.name || "User profile"}
          onError={() => setImgError(true)}
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      className={`${sizeCls} flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#464feb] to-indigo-600 font-bold text-white shadow-2xs ${className}`}
      aria-label={user?.name || "User"}
    >
      {initials || "U"}
    </div>
  );
}
