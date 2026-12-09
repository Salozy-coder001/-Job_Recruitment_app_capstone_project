export const APPLICATION_STAGES = [
  {
    key: "SUBMITTED",
    label: "Application Submitted",
    description: "Your application and CV have been received.",
  },
  {
    key: "VIEWED",
    label: "Viewed by Employer",
    description: "The hiring team has opened your profile.",
  },
  {
    key: "UNDER_REVIEW",
    label: "Under Review",
    description: "Recruiters are evaluating your match score & portfolio.",
  },
  {
    key: "SHORTLISTED",
    label: "Shortlisted",
    description: "You are among the top-ranked candidates for this role.",
  },
  {
    key: "INTERVIEW_SCHEDULED",
    label: "Interview Scheduled",
    description: "Your interview slot and meeting link are confirmed.",
  },
  {
    key: "OFFERED",
    label: "Offer Extended",
    description: "Congratulations! An offer has been sent.",
  },
] as const;

export type ApplicationStageKey =
  | (typeof APPLICATION_STAGES)[number]["key"]
  | "REJECTED";

export const EDUCATION_LEVELS = [
  { value: "HIGH_SCHOOL", label: "High School / Diploma", rank: 1 },
  { value: "ASSOCIATE", label: "Associate Degree", rank: 2 },
  { value: "BACHELORS", label: "Bachelor's Degree", rank: 3 },
  { value: "MASTERS", label: "Master's Degree", rank: 4 },
  { value: "PHD", label: "Ph.D. / Doctorate", rank: 5 },
] as const;

export const TARGET_ROLES = [
  "Frontend Developer",
  "Full Stack Developer",
  "Backend Engineer",
  "UI/UX Designer",
  "Data Analyst",
  "DevOps Engineer",
  "Mobile Developer",
] as const;

export function safeJsonParse<T>(value: string | null | undefined, fallback: T): T {
  if (!value) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

export function formatSalaryRange(
  min?: number | null,
  max?: number | null,
  currency = "USD"
): string {
  if (!min && !max) return "Competitive";
  const fmt = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  });
  if (min && max) return `${fmt.format(min)} – ${fmt.format(max)}`;
  if (min) return `From ${fmt.format(min)}`;
  return `Up to ${fmt.format(max!)}`;
}
