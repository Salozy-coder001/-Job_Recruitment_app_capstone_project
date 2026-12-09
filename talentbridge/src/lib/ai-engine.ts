import { EDUCATION_LEVELS } from "./constants";

const SKILL_ALIASES: Record<string, string> = {
  js: "JavaScript",
  javascript: "JavaScript",
  ts: "TypeScript",
  typescript: "TypeScript",
  react: "React",
  reactjs: "React",
  "react.js": "React",
  next: "Next.js",
  nextjs: "Next.js",
  "next.js": "Next.js",
  node: "Node.js",
  nodejs: "Node.js",
  "node.js": "Node.js",
  express: "Express",
  expressjs: "Express",
  html: "HTML",
  html5: "HTML",
  css: "CSS",
  css3: "CSS",
  tailwind: "Tailwind CSS",
  tailwindcss: "Tailwind CSS",
  "tailwind css": "Tailwind CSS",
  python: "Python",
  django: "Django",
  fastapi: "FastAPI",
  flask: "Flask",
  java: "Java",
  spring: "Spring Boot",
  "spring boot": "Spring Boot",
  sql: "SQL",
  mysql: "MySQL",
  postgres: "PostgreSQL",
  postgresql: "PostgreSQL",
  mongodb: "MongoDB",
  mongo: "MongoDB",
  prisma: "Prisma",
  graphql: "GraphQL",
  rest: "REST API",
  "rest api": "REST API",
  "restful api": "REST API",
  "restful apis": "REST API",
  docker: "Docker",
  kubernetes: "Kubernetes",
  k8s: "Kubernetes",
  aws: "AWS",
  azure: "Azure",
  gcp: "Google Cloud",
  git: "Git",
  github: "GitHub",
  "ci/cd": "CI/CD",
  cicd: "CI/CD",
  jest: "Jest",
  cypress: "Cypress",
  playwright: "Playwright",
  figma: "Figma",
  redux: "Redux",
  vue: "Vue.js",
  vuejs: "Vue.js",
  angular: "Angular",
  linux: "Linux",
  terraform: "Terraform",
  redis: "Redis",
  pandas: "Pandas",
  numpy: "NumPy",
  tableau: "Tableau",
  powerbi: "Power BI",
  "power bi": "Power BI",
  excel: "Excel",
  flutter: "Flutter",
  "react native": "React Native",
  swift: "Swift",
  kotlin: "Kotlin",
  "machine learning": "Machine Learning",
  agile: "Agile",
  scrum: "Scrum",
};

const KNOWN_SKILLS = Array.from(new Set(Object.values(SKILL_ALIASES)));

const ROLE_BENCHMARKS: Record<string, string[]> = {
  "Frontend Developer": [
    "HTML",
    "CSS",
    "JavaScript",
    "TypeScript",
    "React",
    "Next.js",
    "Tailwind CSS",
    "REST API",
    "Git",
    "Jest",
  ],
  "Full Stack Developer": [
    "JavaScript",
    "TypeScript",
    "React",
    "Next.js",
    "Node.js",
    "PostgreSQL",
    "REST API",
    "Docker",
    "Git",
    "CI/CD",
  ],
  "Backend Engineer": [
    "Node.js",
    "Python",
    "TypeScript",
    "PostgreSQL",
    "MongoDB",
    "REST API",
    "Docker",
    "Redis",
    "CI/CD",
    "AWS",
  ],
  "UI/UX Designer": [
    "Figma",
    "HTML",
    "CSS",
    "Tailwind CSS",
    "Agile",
    "JavaScript",
    "React",
  ],
  "Data Analyst": [
    "SQL",
    "Python",
    "Excel",
    "Tableau",
    "Power BI",
    "Pandas",
    "PostgreSQL",
  ],
  "DevOps Engineer": [
    "Docker",
    "Kubernetes",
    "AWS",
    "Linux",
    "CI/CD",
    "Terraform",
    "Git",
    "Python",
  ],
  "Mobile Developer": [
    "React Native",
    "Flutter",
    "TypeScript",
    "JavaScript",
    "REST API",
    "Swift",
    "Kotlin",
    "Git",
  ],
};

const ACTION_VERBS = [
  "built",
  "developed",
  "engineered",
  "designed",
  "architected",
  "led",
  "implemented",
  "optimized",
  "reduced",
  "increased",
  "improved",
  "launched",
  "deployed",
  "automated",
  "mentored",
  "collaborated",
  "delivered",
  "scaled",
];

export function normalizeSkill(raw: string): string {
  const cleaned = raw.trim();
  const key = cleaned.toLowerCase();
  return SKILL_ALIASES[key] || cleaned;
}

export function normalizeSkillList(skills: string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const s of skills) {
    const norm = normalizeSkill(s);
    if (!norm) continue;
    const lower = norm.toLowerCase();
    if (!seen.has(lower)) {
      seen.add(lower);
      result.push(norm);
    }
  }
  return result;
}

export function extractSkillsFromText(text: string): string[] {
  const lower = text.toLowerCase();
  const found = new Set<string>();

  for (const [alias, canonical] of Object.entries(SKILL_ALIASES)) {
    const escaped = alias.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(`(^|[^a-z0-9+#.])${escaped}([^a-z0-9+#.]|$)`, "i");
    if (regex.test(lower)) {
      found.add(canonical);
    }
  }

  for (const skill of KNOWN_SKILLS) {
    const escaped = skill.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(`(^|[^a-z0-9+#.])${escaped}([^a-z0-9+#.]|$)`, "i");
    if (regex.test(lower)) {
      found.add(skill);
    }
  }

  return Array.from(found);
}

export interface AtsAnalysisResult {
  score: number;
  grade: "Excellent" | "Strong" | "Needs Polish" | "Early Draft";
  targetRole: string;
  breakdown: {
    contactStructure: number; // max 15
    skillsAlignment: number; // max 35
    impactMetrics: number; // max 20
    sectionDepth: number; // max 20
    readability: number; // max 10
  };
  extractedSkills: string[];
  matchedKeywords: string[];
  missingKeywords: string[];
  suggestions: string[];
}

export function analyzeResume(
  resumeText: string,
  targetRole = "Full Stack Developer",
  profileSkills: string[] = []
): AtsAnalysisResult {
  const text = resumeText.trim();
  const lower = text.toLowerCase();
  const words = text.split(/\s+/).filter(Boolean);
  const wordCount = words.length;

  // 1. Contact & Links (max 15)
  let contactStructure = 0;
  const hasEmail = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i.test(text);
  const hasPhone = /(\+?\d[\d\s\-()]{7,}\d)/.test(text);
  const hasLink = /(github\.com|linkedin\.com|https?:\/\/|portfolio)/i.test(text);
  if (hasEmail) contactStructure += 6;
  if (hasPhone) contactStructure += 4;
  if (hasLink) contactStructure += 5;

  // 2. Skills Alignment (max 35)
  const extractedFromText = extractSkillsFromText(text);
  const combinedSkills = normalizeSkillList([
    ...extractedFromText,
    ...profileSkills,
  ]);
  const combinedLower = new Set(combinedSkills.map((s) => s.toLowerCase()));

  const benchmark =
    ROLE_BENCHMARKS[targetRole] || ROLE_BENCHMARKS["Full Stack Developer"];
  const matchedKeywords = benchmark.filter((k) =>
    combinedLower.has(k.toLowerCase())
  );
  const missingKeywords = benchmark.filter(
    (k) => !combinedLower.has(k.toLowerCase())
  );

  const benchmarkRatio = matchedKeywords.length / Math.max(1, benchmark.length);
  const breadthBonus = Math.min(8, Math.floor(combinedSkills.length * 0.8));
  const skillsAlignment = Math.min(
    35,
    Math.round(benchmarkRatio * 27 + breadthBonus)
  );

  // 3. Impact Metrics & Action Verbs (max 20)
  const metricMatches =
    text.match(/\b\d+(\.\d+)?(%|\+|x|k|m)\b|\$\d[\d,]*/gi) || [];
  const verbHits = ACTION_VERBS.filter((v) =>
    new RegExp(`\\b${v}\\b`, "i").test(lower)
  );
  const impactMetrics = Math.min(
    20,
    Math.min(10, metricMatches.length * 3) + Math.min(10, verbHits.length * 2)
  );

  // 4. Section Depth (max 20)
  const sections = [
    { key: "summary", regex: /\b(summary|profile|objective|about)\b/i },
    { key: "experience", regex: /\b(experience|employment|work history)\b/i },
    { key: "projects", regex: /\b(projects|portfolio|key work)\b/i },
    { key: "education", regex: /\b(education|university|degree|b\.?sc|bachelor|master)\b/i },
    { key: "skills", regex: /\b(skills|technologies|tech stack|tools)\b/i },
  ];
  const presentSections = sections.filter((s) => s.regex.test(text));
  const sectionDepth = Math.min(20, presentSections.length * 4);

  // 5. Readability & Length (max 10)
  let readability = 4;
  if (wordCount >= 180 && wordCount <= 1200) readability = 10;
  else if (wordCount >= 90 && wordCount < 180) readability = 7;
  else if (wordCount > 1200) readability = 8;

  const score = Math.min(
    100,
    contactStructure + skillsAlignment + impactMetrics + sectionDepth + readability
  );

  let grade: AtsAnalysisResult["grade"] = "Early Draft";
  if (score >= 85) grade = "Excellent";
  else if (score >= 70) grade = "Strong";
  else if (score >= 50) grade = "Needs Polish";

  // Suggestions
  const suggestions: string[] = [];
  if (!hasEmail || !hasLink) {
    suggestions.push(
      "Include an email address and clickable GitHub/LinkedIn or portfolio links in your header."
    );
  }
  if (missingKeywords.length > 0) {
    suggestions.push(
      `Add missing ${targetRole} keywords if you have experience with them: ${missingKeywords
        .slice(0, 4)
        .join(", ")}.`
    );
  }
  if (metricMatches.length < 2) {
    suggestions.push(
      "Quantify achievements with numbers (e.g., 'Reduced page load time by 38%' or 'Served 10k+ active users')."
    );
  }
  if (!sections[2].regex.test(text)) {
    suggestions.push(
      "Add a dedicated Projects section detailing architecture, stack, and outcomes."
    );
  }
  if (!sections[4].regex.test(text)) {
    suggestions.push(
      "Include a clear Technical Skills section grouped by Languages, Frameworks, and Tools."
    );
  }
  if (verbHits.length < 3) {
    suggestions.push(
      "Start bullet points with strong action verbs such as Built, Architected, Optimized, or Led."
    );
  }
  if (wordCount < 150) {
    suggestions.push(
      "Expand your experience and project descriptions (aim for 250–650 words for optimal ATS parsing)."
    );
  }
  if (suggestions.length === 0) {
    suggestions.push(
      "Your resume is strongly optimized for ATS parsers! Tailor your top summary for each specific role."
    );
  }

  return {
    score,
    grade,
    targetRole,
    breakdown: {
      contactStructure,
      skillsAlignment,
      impactMetrics,
      sectionDepth,
      readability,
    },
    extractedSkills: combinedSkills,
    matchedKeywords,
    missingKeywords,
    suggestions,
  };
}

export interface MatchBreakdown {
  skillsScore: number;
  experienceScore: number;
  educationScore: number;
  certificationScore: number;
  matchedSkills: string[];
  missingSkills: string[];
  preferredMatched: string[];
}

export interface MatchCandidateInput {
  skills: string[];
  experienceYears: number;
  educationLevel: string;
  certifications: string[];
}

export interface MatchJobInput {
  requiredSkills: string[];
  preferredSkills: string[];
  minExperienceYears: number;
  educationRequired: string;
}

function getEducationRank(level: string): number {
  const found = EDUCATION_LEVELS.find((e) => e.value === level);
  return found ? found.rank : 3;
}

export function calculateCandidateMatch(
  candidate: MatchCandidateInput,
  job: MatchJobInput
): { matchScore: number; breakdown: MatchBreakdown } {
  const candSkills = normalizeSkillList(candidate.skills);
  const candLower = new Set(candSkills.map((s) => s.toLowerCase()));

  const reqSkills = normalizeSkillList(job.requiredSkills);
  const prefSkills = normalizeSkillList(job.preferredSkills);

  const matchedSkills = reqSkills.filter((s) => candLower.has(s.toLowerCase()));
  const missingSkills = reqSkills.filter((s) => !candLower.has(s.toLowerCase()));
  const preferredMatched = prefSkills.filter((s) =>
    candLower.has(s.toLowerCase())
  );

  // Skills score (0-100)
  const reqRatio =
    reqSkills.length > 0 ? matchedSkills.length / reqSkills.length : 1;
  const prefBonus =
    prefSkills.length > 0
      ? (preferredMatched.length / prefSkills.length) * 15
      : 0;
  const skillsScore = Math.min(100, Math.round(reqRatio * 88 + prefBonus));

  // Experience score (0-100)
  let experienceScore = 100;
  if (job.minExperienceYears > 0) {
    if (candidate.experienceYears >= job.minExperienceYears) {
      experienceScore = 100;
    } else {
      experienceScore = Math.max(
        25,
        Math.round((candidate.experienceYears / job.minExperienceYears) * 85)
      );
    }
  }

  // Education score (0-100)
  const candEduRank = getEducationRank(candidate.educationLevel);
  const reqEduRank = getEducationRank(job.educationRequired);
  let educationScore = 100;
  if (candEduRank < reqEduRank) {
    educationScore = Math.max(50, 100 - (reqEduRank - candEduRank) * 20);
  }

  // Certifications score (0-100)
  const certs = candidate.certifications.filter(Boolean);
  let certificationScore = 45;
  if (certs.length === 1) certificationScore = 78;
  else if (certs.length >= 2) certificationScore = 95;

  const jobKeywordsLower = [...reqSkills, ...prefSkills].map((s) =>
    s.toLowerCase()
  );
  const certRelevant = certs.some((c) =>
    jobKeywordsLower.some((kw) => c.toLowerCase().includes(kw))
  );
  if (certRelevant) {
    certificationScore = 100;
  }

  const matchScore = Math.min(
    100,
    Math.round(
      skillsScore * 0.5 +
        experienceScore * 0.25 +
        educationScore * 0.15 +
        certificationScore * 0.1
    )
  );

  return {
    matchScore,
    breakdown: {
      skillsScore,
      experienceScore,
      educationScore,
      certificationScore,
      matchedSkills,
      missingSkills,
      preferredMatched,
    },
  };
}

export function extractTextFromBuffer(buffer: Buffer, fileName: string): string {
  const lower = fileName.toLowerCase();
  if (lower.endsWith(".txt") || lower.endsWith(".md")) {
    return buffer.toString("utf-8");
  }

  // Lightweight pure-JS PDF text heuristic extractor for standard uncompressed/text PDFs
  const raw = buffer.toString("latin1");
  const matches = raw.match(/\(([^()\\]{2,120})\)/g);
  if (matches && matches.length > 5) {
    const cleaned = matches
      .map((m) => m.slice(1, -1).replace(/\\[nrt]/g, " "))
      .filter((s) => /[a-zA-Z0-9]/.test(s))
      .join(" ")
      .replace(/\s+/g, " ")
      .trim();
    if (cleaned.length > 60) {
      return cleaned;
    }
  }

  // Fallback printable ASCII extraction
  const ascii = buffer
    .toString("utf-8")
    .replace(/[^\x20-\x7E\n\r\t]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return ascii.slice(0, 6000);
}
