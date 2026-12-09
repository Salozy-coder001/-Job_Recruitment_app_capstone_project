export function safeJsonParse(value, fallback) {
  if (!value) return fallback;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

export function slugify(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function generateMeetingLink(platform) {
  const c1 = Math.random().toString(36).slice(2, 5);
  const c2 = Math.random().toString(36).slice(2, 6);
  const c3 = Math.random().toString(36).slice(2, 5);
  if (platform === "ZOOM") {
    return `https://zoom.us/j/${Math.floor(10000000000 + Math.random() * 89999999999)}`;
  }
  if (platform === "TEAMS") {
    return `https://teams.microsoft.com/l/meetup-join/tb-${c1}-${c2}`;
  }
  if (platform === "ONSITE") {
    return "In-Person Company Office";
  }
  return `https://meet.google.com/${c1}-${c2}-${c3}`;
}
