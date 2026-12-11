import zlib from "zlib";

const EDUCATION_RANKS = {
  HIGH_SCHOOL: 1,
  ASSOCIATE: 2,
  BACHELORS: 3,
  MASTERS: 4,
  PHD: 5,
};

const SKILL_ALIASES = {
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
  "spring boot": "Spring Boot",
  sql: "SQL",
  mysql: "MySQL",
  postgres: "PostgreSQL",
  postgresql: "PostgreSQL",
  mongodb: "MongoDB",
  prisma: "Prisma",
  graphql: "GraphQL",
  rest: "REST API",
  "rest api": "REST API",
  "restful api": "REST API",
  docker: "Docker",
  kubernetes: "Kubernetes",
  k8s: "Kubernetes",
  aws: "AWS",
  azure: "Azure",
  git: "Git",
  github: "GitHub",
  "ci/cd": "CI/CD",
  cicd: "CI/CD",
  jest: "Jest",
  cypress: "Cypress",
  playwright: "Playwright",
  figma: "Figma",
  redux: "Redux",
  linux: "Linux",
  redis: "Redis",
  pandas: "Pandas",
  "power bi": "Power BI",
  excel: "Excel",
  flutter: "Flutter",
  "react native": "React Native",
  agile: "Agile",
};

const KNOWN_SKILLS = Array.from(new Set(Object.values(SKILL_ALIASES)));

export const ROLE_BENCHMARKS = {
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
    "Node.js",
    "Express",
    "PostgreSQL",
    "MongoDB",
    "REST API",
    "Docker",
    "Git",
  ],
  "Backend Engineer": [
    "Node.js",
    "Express",
    "Python",
    "TypeScript",
    "PostgreSQL",
    "MongoDB",
    "REST API",
    "Docker",
    "Redis",
    "AWS",
  ],
  "UI/UX Designer": [
    "Figma",
    "HTML",
    "CSS",
    "Tailwind CSS",
    "React",
    "JavaScript",
    "Agile",
  ],
  "Data Analyst": [
    "SQL",
    "Python",
    "PostgreSQL",
    "Power BI",
    "Pandas",
    "Excel",
  ],
  "DevOps Engineer": [
    "Docker",
    "Kubernetes",
    "AWS",
    "Linux",
    "CI/CD",
    "Git",
    "Python",
  ],
};

const LEARNING_HUB = {
  React: {
    course: "Modern React & Hooks Mastery",
    provider: "TalentBridge Academy",
    duration: "12 hrs",
    level: "Intermediate",
  },
  TypeScript: {
    course: "TypeScript for Production Web Apps",
    provider: "TalentBridge Academy",
    duration: "8 hrs",
    level: "Intermediate",
  },
  "Node.js": {
    course: "Node.js & Express API Architecture",
    provider: "Backend Guild",
    duration: "14 hrs",
    level: "Intermediate",
  },
  Express: {
    course: "RESTful Microservices with Express",
    provider: "Backend Guild",
    duration: "6 hrs",
    level: "Intermediate",
  },
  PostgreSQL: {
    course: "Relational Database Design & SQL Optimization",
    provider: "DataCraft",
    duration: "10 hrs",
    level: "Intermediate",
  },
  MongoDB: {
    course: "MongoDB Schema Modeling & Aggregations",
    provider: "DataCraft",
    duration: "7 hrs",
    level: "Beginner",
  },
  Docker: {
    course: "Docker Essentials & Container Workflows",
    provider: "CloudNative Lab",
    duration: "8 hrs",
    level: "Intermediate",
  },
  AWS: {
    course: "AWS Cloud Practitioner & Deployment Basics",
    provider: "CloudNative Lab",
    duration: "15 hrs",
    level: "Beginner",
  },
  "REST API": {
    course: "API Design, Auth & Security Best Practices",
    provider: "Backend Guild",
    duration: "6 hrs",
    level: "Beginner",
  },
  Jest: {
    course: "Automated Testing with Jest & React Testing Library",
    provider: "QualityFirst",
    duration: "7 hrs",
    level: "Intermediate",
  },
  "CI/CD": {
    course: "GitHub Actions & Automated Delivery Pipelines",
    provider: "CloudNative Lab",
    duration: "5 hrs",
    level: "Intermediate",
  },
  Figma: {
    course: "Design Systems & Component Libraries in Figma",
    provider: "DesignHub",
    duration: "9 hrs",
    level: "Beginner",
  },
  "Tailwind CSS": {
    course: "Utility-First UI Engineering with Tailwind",
    provider: "TalentBridge Academy",
    duration: "5 hrs",
    level: "Beginner",
  },
  "Next.js": {
    course: "Full Stack React with Next.js",
    provider: "TalentBridge Academy",
    duration: "11 hrs",
    level: "Intermediate",
  },
  Python: {
    course: "Python for Data & Backend Automation",
    provider: "DataCraft",
    duration: "12 hrs",
    level: "Beginner",
  },
  SQL: {
    course: "Practical SQL Queries & Analytics",
    provider: "DataCraft",
    duration: "8 hrs",
    level: "Beginner",
  },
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
  "delivered",
  "scaled",
];

export function normalizeSkill(raw) {
  const cleaned = String(raw || "").trim();
  const key = cleaned.toLowerCase();
  return SKILL_ALIASES[key] || cleaned;
}

export function normalizeSkillList(skills) {
  const seen = new Set();
  const out = [];
  for (const s of skills || []) {
    const norm = normalizeSkill(s);
    if (!norm) continue;
    const lower = norm.toLowerCase();
    if (!seen.has(lower)) {
      seen.add(lower);
      out.push(norm);
    }
  }
  return out;
}

export function extractSkillsFromText(text) {
  const lower = String(text || "").toLowerCase();
  const found = new Set();

  for (const [alias, canonical] of Object.entries(SKILL_ALIASES)) {
    const escaped = alias.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(`(^|[^a-z0-9+#.])${escaped}([^a-z0-9+#.]|$)`, "i");
    if (regex.test(lower)) found.add(canonical);
  }

  for (const skill of KNOWN_SKILLS) {
    const escaped = skill.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(`(^|[^a-z0-9+#.])${escaped}([^a-z0-9+#.]|$)`, "i");
    if (regex.test(lower)) found.add(skill);
  }

  return Array.from(found);
}

function decodeXmlEntities(str) {
  return str
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#39;/g, "'");
}

function isReadableCvText(text) {
  const s = String(text || "").trim();
  if (s.length < 20) return false;
  const words = s.match(/[A-Za-z]{2,}/g) || [];
  if (words.length < 4) return false;
  const weirdChars = (s.match(/[^A-Za-z0-9\s.,;:'"!?()\[\]/\\@#$%&*+\-_=–—|•\n\r]/g) || []).length;
  if (weirdChars / s.length > 0.12) return false;
  const vowelWords = words.filter((w) => /[aeiouAEIOU]/.test(w));
  return vowelWords.length / words.length >= 0.45;
}

function extractDocxTextFromBuffer(buffer) {
  let offset = 0;
  while (offset + 30 < buffer.length) {
    if (
      buffer[offset] === 0x50 &&
      buffer[offset + 1] === 0x4b &&
      buffer[offset + 2] === 0x03 &&
      buffer[offset + 3] === 0x04
    ) {
      const compressionMethod = buffer.readUInt16LE(offset + 8);
      const compressedSize = buffer.readUInt32LE(offset + 18);
      const fileNameLen = buffer.readUInt16LE(offset + 26);
      const extraLen = buffer.readUInt16LE(offset + 28);
      const nameStart = offset + 30;
      const fileName = buffer.toString("utf-8", nameStart, nameStart + fileNameLen);
      const dataStart = nameStart + fileNameLen + extraLen;
      if (fileName === "word/document.xml" && compressedSize > 0 && dataStart + compressedSize <= buffer.length) {
        const compressedData = buffer.subarray(dataStart, dataStart + compressedSize);
        let xml = "";
        if (compressionMethod === 0) {
          xml = compressedData.toString("utf-8");
        } else if (compressionMethod === 8) {
          xml = zlib.inflateRawSync(compressedData).toString("utf-8");
        }
        return decodeXmlEntities(
          xml
            .replace(/<\/w:p>/g, "\n")
            .replace(/<w:br\s*\/?>/g, "\n")
            .replace(/<w:tab\s*\/?>/g, " ")
            .replace(/<[^>]+>/g, " ")
        )
          .replace(/[ \t]+/g, " ")
          .replace(/\n\s+/g, "\n")
          .trim()
          .slice(0, 12000);
      }
      offset = dataStart + Math.max(0, compressedSize);
    } else {
      offset++;
    }
  }
  return "";
}

function parseToUnicodeCMap(text, cmap) {
  const decodeHexToUnicode = (hex) => {
    const clean = hex.replace(/\s+/g, "");
    let out = "";
    for (let i = 0; i + 3 < clean.length; i += 4) {
      out += String.fromCharCode(parseInt(clean.slice(i, i + 4), 16));
    }
    return out || (clean.length === 2 ? String.fromCharCode(parseInt(clean, 16)) : "");
  };

  const bfcharRegex = /beginbfchar([\s\S]*?)endbfchar/g;
  let m;
  while ((m = bfcharRegex.exec(text)) !== null) {
    const pairRegex = /<([0-9a-fA-F]+)>\s*<([0-9a-fA-F]+)>/g;
    let p;
    while ((p = pairRegex.exec(m[1])) !== null) {
      cmap.set(p[1].toUpperCase(), decodeHexToUnicode(p[2]));
    }
  }

  const bfrangeRegex = /beginbfrange([\s\S]*?)endbfrange/g;
  while ((m = bfrangeRegex.exec(text)) !== null) {
    const lines = m[1].split(/\r?\n/);
    for (const line of lines) {
      const simple = line.match(/<([0-9a-fA-F]+)>\s*<([0-9a-fA-F]+)>\s*<([0-9a-fA-F]+)>/);
      if (simple) {
        const start = parseInt(simple[1], 16);
        const end = parseInt(simple[2], 16);
        const dstStart = parseInt(simple[3], 16);
        const keyLen = simple[1].length;
        for (let code = start; code <= end && code - start < 512; code++) {
          const hexKey = code.toString(16).toUpperCase().padStart(keyLen, "0");
          cmap.set(hexKey, String.fromCharCode(dstStart + (code - start)));
        }
      }
    }
  }
}

function decodePdfLiteral(str) {
  return str
    .replace(/\\([0-7]{1,3})/g, (_, oct) => String.fromCharCode(parseInt(oct, 8)))
    .replace(/\\n/g, "\n")
    .replace(/\\r/g, " ")
    .replace(/\\t/g, " ")
    .replace(/\\\(/g, "(")
    .replace(/\\\)/g, ")")
    .replace(/\\\\/g, "\\");
}

function decodePdfHex(hex, cmap) {
  const clean = hex.replace(/\s+/g, "").toUpperCase();
  if (!clean) return "";
  if (cmap.size > 0) {
    for (const step of [4, 2]) {
      if (clean.length % step === 0) {
        let mapped = "";
        let hits = 0;
        for (let i = 0; i < clean.length; i += step) {
          const chunk = clean.slice(i, i + step);
          if (cmap.has(chunk)) {
            mapped += cmap.get(chunk);
            hits++;
          }
        }
        if (hits > 0 && hits >= (clean.length / step) * 0.4) {
          return mapped;
        }
      }
    }
  }
  if (clean.startsWith("FEFF") && clean.length >= 8) {
    let u16 = "";
    for (let i = 4; i + 3 < clean.length; i += 4) {
      u16 += String.fromCharCode(parseInt(clean.slice(i, i + 4), 16));
    }
    return u16;
  }
  let ascii = "";
  for (let i = 0; i + 1 < clean.length; i += 2) {
    const code = parseInt(clean.slice(i, i + 2), 16);
    if (code >= 32 && code <= 126) ascii += String.fromCharCode(code);
  }
  return ascii;
}

function extractTextOperators(content, cmap) {
  const chunks = [];
  const btBlocks = content.match(/BT[\s\S]*?ET/g) || [content];
  for (const block of btBlocks) {
    const tokenRegex = /\[([\s\S]*?)\]\s*TJ|(\((?:\\.|[^\\()])*\)|<([0-9a-fA-F\s]+)>)\s*(?:Tj|'|")/g;
    let tm;
    while ((tm = tokenRegex.exec(block)) !== null) {
      if (tm[1] !== undefined) {
        let line = "";
        const itemRegex = /\(((?:\\.|[^\\()])*)\)|<([0-9a-fA-F\s]+)>|(-?\d+(?:\.\d+)?)/g;
        let im;
        while ((im = itemRegex.exec(tm[1])) !== null) {
          if (im[1] !== undefined) line += decodePdfLiteral(im[1]);
          else if (im[2] !== undefined) line += decodePdfHex(im[2], cmap);
          else if (im[3] !== undefined && Number(im[3]) < -120) line += " ";
        }
        if (line.trim()) chunks.push(line.trim());
      } else if (tm[2]?.startsWith("(")) {
        const val = decodePdfLiteral(tm[2].slice(1, -1));
        if (val.trim()) chunks.push(val.trim());
      } else if (tm[3] !== undefined) {
        const val = decodePdfHex(tm[3], cmap);
        if (val.trim()) chunks.push(val.trim());
      }
    }
  }
  return chunks.join(" ");
}

function extractPdfTextFromBuffer(buffer) {
  const latin = buffer.toString("latin1");
  const streams = [];
  let cursor = 0;

  while (cursor < latin.length) {
    const sIdx = latin.indexOf("stream", cursor);
    if (sIdx === -1) break;
    let dataStart = sIdx + 6;
    if (latin[dataStart] === "\r" && latin[dataStart + 1] === "\n") dataStart += 2;
    else if (latin[dataStart] === "\n" || latin[dataStart] === "\r") dataStart += 1;

    const eIdx = latin.indexOf("endstream", dataStart);
    if (eIdx === -1) break;
    let dataEnd = eIdx;
    while (dataEnd > dataStart && (latin[dataEnd - 1] === "\n" || latin[dataEnd - 1] === "\r")) {
      dataEnd--;
    }

    const slice = buffer.subarray(dataStart, dataEnd);
    let textStream = "";
    try {
      textStream = zlib.inflateSync(slice).toString("latin1");
    } catch {
      try {
        textStream = zlib.inflateRawSync(slice).toString("latin1");
      } catch {
        textStream = slice.toString("latin1");
      }
    }
    if (textStream) streams.push(textStream);
    cursor = eIdx + 9;
  }

  const cmap = new Map();
  for (const st of streams) {
    if (st.includes("beginbfchar") || st.includes("beginbfrange")) {
      parseToUnicodeCMap(st, cmap);
    }
  }
  if (latin.includes("beginbfchar") || latin.includes("beginbfrange")) {
    parseToUnicodeCMap(latin, cmap);
  }

  const extractedParts = [];
  for (const st of streams) {
    if (st.includes("BT") || st.includes("Tj") || st.includes("TJ")) {
      const part = extractTextOperators(st, cmap);
      if (part) extractedParts.push(part);
    }
  }

  if (extractedParts.length === 0) {
    const topLevel = extractTextOperators(latin, cmap);
    if (topLevel) extractedParts.push(topLevel);
  }

  const combined = extractedParts.join("\n").replace(/[ \t]+/g, " ").trim().slice(0, 12000);
  return isReadableCvText(combined) ? combined : "";
}

export function extractTextFromBuffer(buffer, fileName) {
  const lower = String(fileName || "").toLowerCase();
  if (lower.endsWith(".txt") || lower.endsWith(".md")) {
    return buffer.toString("utf-8").trim().slice(0, 12000);
  }
  if (lower.endsWith(".docx")) {
    try {
      const docxText = extractDocxTextFromBuffer(buffer);
      if (isReadableCvText(docxText)) return docxText;
    } catch {
      // fall through cleanly
    }
    return "";
  }
  if (lower.endsWith(".pdf") || buffer.subarray(0, 4).toString("ascii") === "%PDF") {
    return extractPdfTextFromBuffer(buffer);
  }
  const plain = buffer
    .toString("utf-8")
    .replace(/[^\x20-\x7E\n\r\t]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 12000);
  return isReadableCvText(plain) ? plain : "";
}

export function analyzeResume(
  resumeText,
  targetRole = "Full Stack Developer",
  profileSkills = []
) {
  const text = String(resumeText || "").trim();
  const lower = text.toLowerCase();
  const wordCount = text.split(/\s+/).filter(Boolean).length;

  let contactStructure = 0;
  const hasEmail = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i.test(text);
  const hasPhone = /(\+?\d[\d\s\-()]{7,}\d)/.test(text);
  const hasLink = /(github\.com|linkedin\.com|https?:\/\/|portfolio)/i.test(text);
  if (hasEmail) contactStructure += 6;
  if (hasPhone) contactStructure += 4;
  if (hasLink) contactStructure += 5;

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

  const metricMatches =
    text.match(/\b\d+(\.\d+)?(%|\+|x|k|m)\b|\$\d[\d,]*/gi) || [];
  const verbHits = ACTION_VERBS.filter((v) =>
    new RegExp(`\\b${v}\\b`, "i").test(lower)
  );
  const impactMetrics = Math.min(
    20,
    Math.min(10, metricMatches.length * 3) + Math.min(10, verbHits.length * 2)
  );

  const sections = [
    { key: "summary", regex: /\b(summary|profile|objective|about)\b/i },
    { key: "experience", regex: /\b(experience|employment|work history)\b/i },
    { key: "projects", regex: /\b(projects|portfolio|key work)\b/i },
    {
      key: "education",
      regex: /\b(education|university|degree|b\.?sc|bachelor|master)\b/i,
    },
    { key: "skills", regex: /\b(skills|technologies|tech stack|tools)\b/i },
  ];
  const presentSections = sections.filter((s) => s.regex.test(text));
  const sectionDepth = Math.min(20, presentSections.length * 4);

  let readability = 4;
  if (wordCount >= 180 && wordCount <= 1200) readability = 10;
  else if (wordCount >= 90 && wordCount < 180) readability = 7;
  else if (wordCount > 1200) readability = 8;

  const score = Math.min(
    100,
    contactStructure + skillsAlignment + impactMetrics + sectionDepth + readability
  );

  let grade = "Early Draft";
  if (score >= 85) grade = "Excellent";
  else if (score >= 70) grade = "Strong";
  else if (score >= 50) grade = "Needs Polish";

  const suggestions = [];
  if (!hasEmail || !hasLink) {
    suggestions.push(
      "Include an email address and clickable GitHub, LinkedIn, or portfolio links."
    );
  }
  if (missingKeywords.length > 0) {
    suggestions.push(
      `Add missing ${targetRole} keywords where applicable: ${missingKeywords
        .slice(0, 4)
        .join(", ")}.`
    );
  }
  if (metricMatches.length < 2) {
    suggestions.push(
      "Quantify achievements with numbers (e.g., 'Reduced latency by 35%' or 'Served 15k+ users')."
    );
  }
  if (!sections[2].regex.test(text)) {
    suggestions.push(
      "Add a Projects section highlighting system architecture, stack, and outcomes."
    );
  }
  if (!sections[4].regex.test(text)) {
    suggestions.push("Include a clear Technical Skills section.");
  }
  if (verbHits.length < 3) {
    suggestions.push(
      "Start bullet points with strong action verbs such as Built, Architected, Optimized, or Led."
    );
  }
  if (suggestions.length === 0) {
    suggestions.push(
      "Your CV is strongly optimized for ATS parsing! Customize your top summary for each target role."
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

export function calculateCandidateMatch(candidate, job) {
  const candSkills = normalizeSkillList(candidate.skills || []);
  const candLower = new Set(candSkills.map((s) => s.toLowerCase()));

  const reqSkills = normalizeSkillList(job.requiredSkills || []);
  const prefSkills = normalizeSkillList(job.preferredSkills || []);

  const matchedSkills = reqSkills.filter((s) => candLower.has(s.toLowerCase()));
  const missingSkills = reqSkills.filter((s) => !candLower.has(s.toLowerCase()));
  const preferredMatched = prefSkills.filter((s) =>
    candLower.has(s.toLowerCase())
  );

  const reqRatio =
    reqSkills.length > 0 ? matchedSkills.length / reqSkills.length : 1;
  const prefBonus =
    prefSkills.length > 0
      ? (preferredMatched.length / prefSkills.length) * 15
      : 0;
  const skillsScore = Math.min(100, Math.round(reqRatio * 88 + prefBonus));

  let experienceScore = 100;
  if (job.minExperienceYears > 0) {
    if ((candidate.experienceYears || 0) >= job.minExperienceYears) {
      experienceScore = 100;
    } else {
      experienceScore = Math.max(
        25,
        Math.round(
          ((candidate.experienceYears || 0) / job.minExperienceYears) * 85
        )
      );
    }
  }

  const candEduRank = EDUCATION_RANKS[candidate.educationLevel] || 3;
  const reqEduRank = EDUCATION_RANKS[job.educationRequired] || 3;
  let educationScore = 100;
  if (candEduRank < reqEduRank) {
    educationScore = Math.max(50, 100 - (reqEduRank - candEduRank) * 20);
  }

  const certs = (candidate.certifications || []).filter(Boolean);
  let certificationScore = 45;
  if (certs.length === 1) certificationScore = 78;
  else if (certs.length >= 2) certificationScore = 95;

  const jobKeywordsLower = [...reqSkills, ...prefSkills].map((s) =>
    s.toLowerCase()
  );
  if (
    certs.some((c) =>
      jobKeywordsLower.some((kw) => c.toLowerCase().includes(kw))
    )
  ) {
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

export function generateCareerRoadmap(
  currentLevel,
  targetLevel,
  userSkills = []
) {
  const normalizedUser = new Set(
    normalizeSkillList(userSkills).map((s) => s.toLowerCase())
  );
  const benchmark =
    ROLE_BENCHMARKS[targetLevel] || ROLE_BENCHMARKS["Full Stack Developer"];

  const steps = benchmark.map((skill, index) => {
    const completed = normalizedUser.has(skill.toLowerCase());
    const hub = LEARNING_HUB[skill] || {
      course: `${skill} Practical Bootcamp`,
      provider: "TalentBridge Academy",
      duration: "8 hrs",
      level: "Intermediate",
    };

    return {
      step: index + 1,
      skill,
      completed,
      course: hub.course,
      provider: hub.provider,
      duration: hub.duration,
      level: hub.level,
      milestone: completed
        ? `Verified in your profile — keep sharp via real projects.`
        : `Complete ${hub.course} (${hub.duration}) and build 1 portfolio project using ${skill}.`,
    };
  });

  const completedCount = steps.filter((s) => s.completed).length;
  const readiness = Math.round((completedCount / Math.max(1, steps.length)) * 100);

  return {
    currentLevel,
    targetLevel,
    readiness,
    completedCount,
    totalSteps: steps.length,
    missingSkills: steps.filter((s) => !s.completed).map((s) => s.skill),
    steps,
  };
}

const INTERVIEW_QUESTION_BANK = {
  "Frontend Developer": [
    {
      id: "fe-1",
      question:
        "Explain React Hooks (useState, useEffect, useMemo) and common pitfalls like stale closures or infinite dependency loops.",
      expectedConcepts: [
        "useState",
        "useEffect",
        "dependency array",
        "re-render",
        "cleanup",
        "memoization",
        "closure",
      ],
      sampleTip:
        "Mention dependency arrays, returning cleanup functions in useEffect, and avoiding unnecessary re-renders.",
    },
    {
      id: "fe-2",
      question:
        "What is event bubbling and event delegation in the DOM, and when would you use stopPropagation?",
      expectedConcepts: [
        "bubbling",
        "parent",
        "target",
        "delegation",
        "stopPropagation",
        "capture",
        "listener",
      ],
      sampleTip:
        "Contrast target vs currentTarget, explain how events travel up the DOM tree, and show how one parent listener handles dynamic child elements.",
    },
    {
      id: "fe-3",
      question:
        "How do you optimize frontend web performance (Core Web Vitals like LCP and CLS) in a production React app?",
      expectedConcepts: [
        "code splitting",
        "lazy",
        "caching",
        "image",
        "bundle",
        "memo",
        "lcp",
        "cls",
      ],
      sampleTip:
        "Discuss lazy loading, image sizing/compression, caching API responses, and reducing JavaScript bundle size.",
    },
  ],
  "Full Stack Developer": [
    {
      id: "fs-1",
      question:
        "How do you design secure authentication between a React frontend and a Node.js/Express backend?",
      expectedConcepts: [
        "jwt",
        "token",
        "bcrypt",
        "hash",
        "middleware",
        "cors",
        "cookie",
        "authorization",
      ],
      sampleTip:
        "Cover password hashing with bcrypt, JWT signing/verification middleware, token expiration, and role-based access control.",
    },
    {
      id: "fs-2",
      question:
        "How do you structure database relationships and prevent N+1 query problems in SQL or ORM queries?",
      expectedConcepts: [
        "join",
        "index",
        "foreign key",
        "n+1",
        "eager",
        "include",
        "pagination",
        "normalization",
      ],
      sampleTip:
        "Mention foreign keys, indexes on filtered columns, eager loading/joins, and cursor/offset pagination.",
    },
    {
      id: "fs-3",
      question:
        "Walk through how you containerize and deploy a full-stack app with Docker and CI/CD.",
      expectedConcepts: [
        "docker",
        "dockerfile",
        "env",
        "pipeline",
        "build",
        "test",
        "container",
        "port",
      ],
      sampleTip:
        "Explain multi-stage Docker builds, environment variable separation, automated tests in CI, and health checks.",
    },
  ],
  "Backend Engineer": [
    {
      id: "be-1",
      question:
        "What makes a REST API idempotent, and how should HTTP status codes and rate limiting be handled?",
      expectedConcepts: [
        "idempotent",
        "put",
        "get",
        "post",
        "status",
        "429",
        "rate limit",
        "redis",
      ],
      sampleTip:
        "Explain GET/PUT/DELETE idempotency, proper 2xx/4xx/5xx semantics, and Redis-backed rate limiting.",
    },
    {
      id: "be-2",
      question:
        "When would you choose PostgreSQL over MongoDB, or add Redis as a caching layer?",
      expectedConcepts: [
        "acid",
        "schema",
        "relational",
        "transaction",
        "nosql",
        "cache",
        "ttl",
        "redis",
      ],
      sampleTip:
        "Compare ACID relational integrity vs flexible document schemas, and explain cache invalidation/TTL strategies.",
    },
  ],
};

export function getInterviewQuestions(role = "Full Stack Developer") {
  return (
    INTERVIEW_QUESTION_BANK[role] ||
    INTERVIEW_QUESTION_BANK["Full Stack Developer"]
  );
}

export function evaluateInterviewAnswer(role, questionId, answerText) {
  const questions = getInterviewQuestions(role);
  const q = questions.find((item) => item.id === questionId) || questions[0];
  const answer = String(answerText || "").trim();
  const lower = answer.toLowerCase();
  const wordCount = answer.split(/\s+/).filter(Boolean).length;

  const covered = q.expectedConcepts.filter((c) => lower.includes(c));
  const missed = q.expectedConcepts.filter((c) => !lower.includes(c));

  const conceptScore = Math.round(
    (covered.length / Math.max(1, q.expectedConcepts.length)) * 65
  );
  const depthScore =
    wordCount >= 45 ? 25 : wordCount >= 20 ? 18 : wordCount >= 8 ? 10 : 4;
  const exampleBonus =
    /\b(for example|e\.g\.|such as|in my project|when i|specifically)\b/i.test(
      lower
    )
      ? 10
      : 0;

  const score = Math.min(100, conceptScore + depthScore + exampleBonus);

  let verdict = "Needs More Detail";
  if (score >= 80) verdict = "Interview-Ready";
  else if (score >= 60) verdict = "Solid Answer";

  const strengths = [];
  if (covered.length > 0) {
    strengths.push(`Covered key concepts: ${covered.join(", ")}.`);
  }
  if (wordCount >= 35) {
    strengths.push("Clear, well-structured explanation with sufficient depth.");
  }
  if (exampleBonus > 0) {
    strengths.push("Included concrete practical context or examples.");
  }
  if (strengths.length === 0) {
    strengths.push("Good attempt—expanding with technical specifics will elevate your score.");
  }

  const improvements = [];
  if (missed.length > 0) {
    improvements.push(
      `Try incorporating: ${missed.slice(0, 4).join(", ")}.`
    );
  }
  if (exampleBonus === 0) {
    improvements.push(
      "Add a real-world example ('For example, in my project I used...') to stand out."
    );
  }
  improvements.push(q.sampleTip);

  return {
    score,
    verdict,
    coveredConcepts: covered,
    missedConcepts: missed.slice(0, 4),
    strengths,
    improvements,
  };
}
