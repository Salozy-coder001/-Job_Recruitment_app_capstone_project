import {
  BarChart3,
  Briefcase,
  Building2,
  Calendar,
  Compass,
  FileSearch,
  LayoutDashboard,
  MessageSquareCode,
  Sparkles,
  UserCircle,
  Users,
} from "lucide-react";

export const SEEKER_NAV = [
  { to: "/seeker", label: "Overview", icon: LayoutDashboard },
  { to: "/seeker/applications", label: "Tracker", icon: Sparkles },
  { to: "/seeker/resume", label: "Resume & ATS", icon: FileSearch },
  { to: "/seeker/roadmap", label: "Career Roadmap", icon: Compass },
  { to: "/seeker/interview-practice", label: "AI Mock Interview", icon: MessageSquareCode },
  { to: "/seeker/profile", label: "Profile & Video", icon: UserCircle },
];

export const EMPLOYER_NAV = [
  { to: "/employer", label: "Overview", icon: LayoutDashboard },
  { to: "/employer/applicants", label: "Ranked Applicants", icon: Users },
  { to: "/employer/jobs", label: "Manage Jobs", icon: Briefcase },
  { to: "/employer/interviews", label: "Interviews", icon: Calendar },
  { to: "/employer/analytics", label: "Analytics", icon: BarChart3 },
  { to: "/employer/company", label: "Company Profile", icon: Building2 },
];
