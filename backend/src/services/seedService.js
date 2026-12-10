import bcrypt from "bcryptjs";
import { prisma } from "../config/prisma.js";
import { analyzeResume, calculateCandidateMatch } from "./aiService.js";

async function upsertSkill(name) {
  return prisma.skill.upsert({
    where: { name },
    update: {},
    create: { name },
  });
}

async function ensureOwnerAccount() {
  const ownerEmail = String(process.env.OWNER_ADMIN_EMAIL || "")
    .trim()
    .toLowerCase();
  const ownerPassword = String(process.env.OWNER_ADMIN_PASSWORD || "").trim();

  if (!ownerEmail || !ownerPassword) {
    return;
  }

  const ownerHash = await bcrypt.hash(ownerPassword, 10);

  const existing = await prisma.user.findUnique({
    where: { email: ownerEmail },
    include: { companyProfile: true },
  });

  let owner;
  if (!existing) {
    owner = await prisma.user.create({
      data: {
        name: "Ozioma Salome Onyia",
        email: ownerEmail,
        passwordHash: ownerHash,
        role: "ADMIN",
        isCustomer: false,
        isVendor: true,
        activeSegment: "ADMIN",
        status: "ACTIVE",
        emailVerified: true,
      },
    });
  } else {
    owner = await prisma.user.update({
      where: { id: existing.id },
      data: {
        passwordHash: ownerHash,
        role: "ADMIN",
        isVendor: true,
        status: "ACTIVE",
        emailVerified: true,
      },
    });
  }

  let company = existing?.companyProfile;
  if (!company) {
    company = await prisma.companyProfile.create({
      data: {
        userId: owner.id,
        name: "Salome Executive Partners",
        industry: "Software & Cloud AI",
        location: "Lagos / Remote",
        website: "https://talentbridge-job-recruitment.vercel.app",
        description:
          "Executive Employer workspace powering leadership and full-stack hiring on TalentBridge.",
        verificationStatus: "VERIFIED",
      },
    });
  }

  const companyJobs = await prisma.job.count({
    where: { companyId: company.id },
  });
  if (companyJobs === 0) {
    const reactSkill = await upsertSkill("React");
    const nodeSkill = await upsertSkill("Node.js");
    const tsSkill = await upsertSkill("TypeScript");

    await prisma.job.create({
      data: {
        companyId: company.id,
        title: "Senior Full Stack Product Engineer",
        industry: "Software & Cloud AI",
        location: "Lagos / Remote",
        workMode: "REMOTE",
        jobType: "FULL_TIME",
        experienceLevel: "SENIOR",
        minExperienceYears: 3,
        educationRequired: "BACHELORS",
        salaryMin: 115000,
        salaryMax: 155000,
        currency: "USD",
        description:
          "Lead end-to-end delivery of enterprise SaaS workflows across React, Node.js, and cloud infrastructure.",
        requirements: JSON.stringify([
          "3+ years building React and Node.js applications",
          "Strong REST API design and relational database experience",
          "Comfort owning architecture, CI/CD, and code quality",
        ]),
        benefits: JSON.stringify([
          "Remote-first flexibility",
          "Comprehensive health coverage",
          "Annual learning & hardware stipend",
        ]),
        status: "OPEN",
        moderationStatus: "APPROVED",
        jobSkills: {
          create: [
            { skillId: reactSkill.id, required: true },
            { skillId: nodeSkill.id, required: true },
            { skillId: tsSkill.id, required: false },
          ],
        },
      },
    });
  }
}

export async function ensureDatabaseSeeded() {
  await ensureOwnerAccount();
  const count = await prisma.user.count();
  if (count > 1) return;

  const passwordHash = await bcrypt.hash("Demo1234!", 10);

  const skillNames = [
    "HTML",
    "CSS",
    "JavaScript",
    "TypeScript",
    "React",
    "Next.js",
    "Node.js",
    "Express",
    "Tailwind CSS",
    "PostgreSQL",
    "MongoDB",
    "REST API",
    "Docker",
    "Git",
    "Jest",
    "CI/CD",
    "Figma",
    "SQL",
    "Python",
    "Power BI",
    "Pandas",
    "Redis",
    "AWS",
  ];

  const skillMap = {};
  for (const name of skillNames) {
    skillMap[name] = await upsertSkill(name);
  }

  // 1. Admin Account
  await prisma.user.create({
    data: {
      name: "Alex Morgan (Platform Admin)",
      email: "admin@talentbridge.io",
      passwordHash,
      role: "ADMIN",
      status: "ACTIVE",
      emailVerified: true,
    },
  });

  // 2. Employers + Companies
  const sarah = await prisma.user.create({
    data: {
      name: "Sarah Chen",
      email: "employer@technova.io",
      passwordHash,
      role: "EMPLOYER",
      status: "ACTIVE",
      emailVerified: true,
      companyProfile: {
        create: {
          name: "TechNova Labs",
          industry: "Software & Cloud AI",
          location: "San Francisco, CA / Remote",
          website: "https://technova.io",
          description:
            "TechNova Labs builds high-velocity cloud analytics and developer workflow platforms.",
          verificationStatus: "VERIFIED",
        },
      },
    },
    include: { companyProfile: true },
  });

  const david = await prisma.user.create({
    data: {
      name: "David Okafor",
      email: "hiring@nexapay.com",
      passwordHash,
      role: "EMPLOYER",
      status: "ACTIVE",
      emailVerified: true,
      companyProfile: {
        create: {
          name: "NexaPay",
          industry: "Fintech & Payments",
          location: "Lagos / Remote",
          website: "https://nexapay.com",
          description:
            "Next-generation merchant payment infrastructure and cross-border APIs.",
          verificationStatus: "VERIFIED",
        },
      },
    },
    include: { companyProfile: true },
  });

  // Pending verification company for Admin Moderation demo!
  const kofi = await prisma.user.create({
    data: {
      name: "Kofi Mensah",
      email: "talent@veloxcloud.io",
      passwordHash,
      role: "EMPLOYER",
      status: "ACTIVE",
      emailVerified: true,
      companyProfile: {
        create: {
          name: "Velox Cloud Systems",
          industry: "DevOps & Infrastructure",
          location: "Accra / Hybrid",
          website: "https://veloxcloud.io",
          description:
            "Automated Kubernetes deployment tooling for growing engineering teams.",
          verificationStatus: "PENDING",
        },
      },
    },
    include: { companyProfile: true },
  });

  // 3. Job Seekers
  const salomeResume = `Salome Adeyemi
salome@talentbridge.dev | +234 801 555 0194 | github.com/salome-dev | linkedin.com/in/salome-adeyemi

SUMMARY
Frontend & Full Stack Developer with 3 years of experience shipping React, Next.js, Node.js, and PostgreSQL web applications.

EXPERIENCE
Software Developer — CloudPulse Studio (2024 – Present)
- Architected a multi-tenant React & TypeScript dashboard serving 18,000+ monthly active users.
- Reduced page load time by 42% using route-level code splitting and API caching.
- Built REST API endpoints in Node.js and Express backed by PostgreSQL.

Junior Web Developer — BrightWave Digital (2022 – 2024)
- Implemented accessible Tailwind CSS component libraries across 6 web applications.
- Increased checkout conversion by 19% through UX optimization.

PROJECTS
TalentBridge Prototype — Built full-stack ATS scoring and job matching engine using React, Node.js, Express, and SQL.

EDUCATION
B.Sc. Computer Science — University of Lagos (2022)

TECHNICAL SKILLS
HTML, CSS, JavaScript, TypeScript, React, Next.js, Node.js, Express, Tailwind CSS, PostgreSQL, REST API, Git`;

  const salomeSkills = [
    "HTML",
    "CSS",
    "JavaScript",
    "TypeScript",
    "React",
    "Next.js",
    "Node.js",
    "Express",
    "Tailwind CSS",
    "PostgreSQL",
    "REST API",
    "Git",
  ];
  const salomeAts = analyzeResume(salomeResume, "Full Stack Developer", salomeSkills);

  const salome = await prisma.user.create({
    data: {
      name: "Salome Adeyemi",
      email: "salome@talentbridge.dev",
      passwordHash,
      role: "JOB_SEEKER",
      status: "ACTIVE",
      emailVerified: true,
      jobSeekerProfile: {
        create: {
          headline: "Full Stack Developer | React, TypeScript & Node.js",
          currentLevel: "Junior Developer",
          targetLevel: "Full Stack Developer",
          location: "Lagos, Nigeria (Open to Remote)",
          bio: "Product-minded developer building accessible interfaces and scalable Express + SQL APIs.",
          experienceYears: 3,
          educationLevel: "BACHELORS",
          educationDetails: "B.Sc. Computer Science — University of Lagos (2022)",
          experienceDetails: JSON.stringify([
            {
              title: "Software Developer",
              company: "CloudPulse Studio",
              period: "2024 – Present",
              summary:
                "Architected React & TypeScript analytics dashboard serving 18k+ monthly users; built Node.js REST APIs.",
            },
            {
              title: "Junior Web Developer",
              company: "BrightWave Digital",
              period: "2022 – 2024",
              summary:
                "Built reusable Tailwind CSS design systems and boosted checkout conversion by 19%.",
            },
          ]),
          projectsDetails: JSON.stringify([
            {
              name: "CloudPulse Analytics",
              stack: "React, TypeScript, Node.js, PostgreSQL",
              description:
                "Real-time SaaS telemetry dashboard with role-based access and CSV exports.",
            },
            {
              name: "DevPortfolio Engine",
              stack: "React, Tailwind CSS, Express",
              description:
                "Dynamic developer portfolio generator with ATS keyword scoring.",
            },
          ]),
          certifications: JSON.stringify([
            "Meta Front-End Developer Certificate",
            "AWS Certified Cloud Practitioner",
          ]),
          portfolioSlug: "salome",
          atsScore: salomeAts.score,
          atsAnalysis: JSON.stringify(salomeAts),
          userSkills: {
            create: salomeSkills.map((s) => ({
              skillId: skillMap[s].id,
              proficiency: "ADVANCED",
            })),
          },
        },
      },
      resumes: {
        create: {
          fileName: "Salome_Adeyemi_CV.txt",
          extractedText: salomeResume,
          atsScore: salomeAts.score,
          atsAnalysis: JSON.stringify(salomeAts),
          isPrimary: true,
        },
      },
    },
  });

  const johnSkills = [
    "React",
    "TypeScript",
    "Next.js",
    "JavaScript",
    "Tailwind CSS",
    "Node.js",
    "Express",
    "PostgreSQL",
    "Docker",
    "Jest",
    "CI/CD",
    "REST API",
    "Git",
  ];
  const johnResume = `John Doe
john.doe@talentbridge.dev | +1 415 555 0133 | github.com/johndoe
SUMMARY: Senior Frontend & Full Stack Engineer with 5 years shipping React, TypeScript, Node.js, Docker, and CI/CD systems.
EXPERIENCE: Senior Frontend Engineer at ScaleGrid (2022-Present). Led Next.js migration reducing bundle size by 35% and increasing Jest coverage to 92%.
EDUCATION: M.Sc. Software Engineering — Georgia Tech
SKILLS: React, TypeScript, Next.js, JavaScript, Tailwind CSS, Node.js, Express, PostgreSQL, Docker, Jest, CI/CD, REST API, Git`;
  const johnAts = analyzeResume(johnResume, "Frontend Developer", johnSkills);

  const john = await prisma.user.create({
    data: {
      name: "John Doe",
      email: "john.doe@talentbridge.dev",
      passwordHash,
      role: "JOB_SEEKER",
      status: "ACTIVE",
      jobSeekerProfile: {
        create: {
          headline: "Senior Frontend Engineer | React, TypeScript & Docker",
          currentLevel: "Mid-Level Engineer",
          targetLevel: "Frontend Developer",
          location: "Austin, TX (Remote)",
          bio: "5 years building resilient React & Node.js applications with strong automated testing.",
          experienceYears: 5,
          educationLevel: "MASTERS",
          educationDetails: "M.Sc. Software Engineering — Georgia Tech",
          certifications: JSON.stringify([
            "AWS Certified Developer - Associate",
            "Meta React Advanced Specialization",
          ]),
          portfolioSlug: "john-doe",
          atsScore: johnAts.score,
          atsAnalysis: JSON.stringify(johnAts),
          userSkills: {
            create: johnSkills.map((s) => ({
              skillId: skillMap[s].id,
              proficiency: "EXPERT",
            })),
          },
        },
      },
      resumes: {
        create: {
          fileName: "John_Doe_Resume.txt",
          extractedText: johnResume,
          atsScore: johnAts.score,
          atsAnalysis: JSON.stringify(johnAts),
          isPrimary: true,
        },
      },
    },
  });

  const janeSkills = ["HTML", "CSS", "JavaScript", "React", "Figma", "Tailwind CSS", "Git"];
  const janeResume = `Jane Smith
jane.smith@talentbridge.dev | linkedin.com/in/janesmith
SUMMARY: Frontend & UI Engineer with 2 years experience turning Figma systems into React & Tailwind CSS apps.
EXPERIENCE: Frontend Developer at PixelCraft Agency (2024-Present). Built 15+ accessible SaaS portals and reduced handoff time by 25%.
EDUCATION: B.Sc. Digital Media
SKILLS: HTML, CSS, JavaScript, React, Figma, Tailwind CSS, Git`;
  const janeAts = analyzeResume(janeResume, "Frontend Developer", janeSkills);

  const jane = await prisma.user.create({
    data: {
      name: "Jane Smith",
      email: "jane.smith@talentbridge.dev",
      passwordHash,
      role: "JOB_SEEKER",
      status: "ACTIVE",
      jobSeekerProfile: {
        create: {
          headline: "Frontend & UI Engineer | React, Tailwind & Figma",
          currentLevel: "Junior Developer",
          targetLevel: "Frontend Developer",
          location: "London, UK",
          experienceYears: 2,
          educationLevel: "BACHELORS",
          certifications: JSON.stringify(["Google UX Design Certificate"]),
          portfolioSlug: "jane-smith",
          atsScore: janeAts.score,
          atsAnalysis: JSON.stringify(janeAts),
          userSkills: {
            create: janeSkills.map((s) => ({
              skillId: skillMap[s].id,
              proficiency: "INTERMEDIATE",
            })),
          },
        },
      },
      resumes: {
        create: {
          fileName: "Jane_Smith_CV.txt",
          extractedText: janeResume,
          atsScore: janeAts.score,
          atsAnalysis: JSON.stringify(janeAts),
          isPrimary: true,
        },
      },
    },
  });

  const mikeSkills = ["HTML", "CSS", "JavaScript", "SQL", "Git"];
  const mikeResume = `Mike Johnson
mike@talentbridge.dev
SUMMARY: Junior Web Developer with 1 year experience in HTML, CSS, JavaScript, and SQL.
EDUCATION: Associate Degree in Web Technologies`;
  const mikeAts = analyzeResume(mikeResume, "Frontend Developer", mikeSkills);

  const mike = await prisma.user.create({
    data: {
      name: "Mike Johnson",
      email: "mike@talentbridge.dev",
      passwordHash,
      role: "JOB_SEEKER",
      status: "ACTIVE",
      jobSeekerProfile: {
        create: {
          headline: "Junior Web Developer | HTML, CSS & JavaScript",
          currentLevel: "Entry Level",
          targetLevel: "Frontend Developer",
          location: "Toronto, Canada",
          experienceYears: 1,
          educationLevel: "ASSOCIATE",
          certifications: JSON.stringify([]),
          portfolioSlug: "mike-johnson",
          atsScore: mikeAts.score,
          atsAnalysis: JSON.stringify(mikeAts),
          userSkills: {
            create: mikeSkills.map((s) => ({
              skillId: skillMap[s].id,
              proficiency: "BEGINNER",
            })),
          },
        },
      },
      resumes: {
        create: {
          fileName: "Mike_Johnson_CV.txt",
          extractedText: mikeResume,
          atsScore: mikeAts.score,
          atsAnalysis: JSON.stringify(mikeAts),
          isPrimary: true,
        },
      },
    },
  });

  // 4. Jobs
  async function makeJob(data) {
    return prisma.job.create({
      data: {
        companyId: data.companyId,
        title: data.title,
        industry: data.industry,
        location: data.location,
        workMode: data.workMode,
        jobType: data.jobType || "FULL_TIME",
        experienceLevel: data.experienceLevel,
        minExperienceYears: data.minExp,
        educationRequired: data.edu || "BACHELORS",
        salaryMin: data.salaryMin,
        salaryMax: data.salaryMax,
        description: data.description,
        requirements: JSON.stringify(data.requirements),
        benefits: JSON.stringify(data.benefits),
        status: "OPEN",
        moderationStatus: "APPROVED",
        jobSkills: {
          create: [
            ...data.reqSkills.map((s) => ({
              skillId: skillMap[s].id,
              required: true,
            })),
            ...(data.prefSkills || []).map((s) => ({
              skillId: skillMap[s].id,
              required: false,
            })),
          ],
        },
      },
    });
  }

  const job1 = await makeJob({
    companyId: sarah.companyProfile.id,
    title: "Senior Frontend Engineer",
    industry: "Software & Cloud AI",
    location: "Remote (Global)",
    workMode: "REMOTE",
    experienceLevel: "SENIOR",
    minExp: 3,
    salaryMin: 115000,
    salaryMax: 148000,
    description:
      "Lead frontend architecture for TechNova's cloud analytics platform using React, TypeScript, Tailwind CSS, and modern testing pipelines.",
    requirements: [
      "3+ years building production React & TypeScript applications",
      "Strong command of Tailwind CSS and accessible UI patterns",
      "Experience integrating REST APIs and automated Jest tests",
    ],
    benefits: [
      "100% Remote flexibility + Home Office stipend",
      "Comprehensive health insurance & equity options",
      "$2,000 annual learning & certification budget",
    ],
    reqSkills: ["React", "TypeScript", "Next.js", "Tailwind CSS", "REST API", "Jest"],
    prefSkills: ["Docker", "CI/CD"],
  });

  const job2 = await makeJob({
    companyId: sarah.companyProfile.id,
    title: "Full Stack Software Engineer",
    industry: "Software & Cloud AI",
    location: "San Francisco, CA / Hybrid",
    workMode: "HYBRID",
    experienceLevel: "MID",
    minExp: 2,
    salaryMin: 105000,
    salaryMax: 138000,
    description:
      "Own end-to-end features across React interfaces, Express/Node.js REST APIs, and PostgreSQL data pipelines.",
    requirements: [
      "2+ years with React, Node.js, and Express",
      "Hands-on SQL/PostgreSQL schema and query design",
      "Familiarity with Docker containers and Git workflows",
    ],
    benefits: [
      "Hybrid 3-days schedule & commuter perks",
      "Annual performance bonus & 401k match",
    ],
    reqSkills: ["JavaScript", "TypeScript", "React", "Node.js", "Express", "PostgreSQL", "REST API"],
    prefSkills: ["Docker", "Next.js"],
  });

  const job3 = await makeJob({
    companyId: david.companyProfile.id,
    title: "Backend Platform Engineer",
    industry: "Fintech & Payments",
    location: "Lagos / Hybrid",
    workMode: "HYBRID",
    experienceLevel: "MID",
    minExp: 3,
    salaryMin: 92000,
    salaryMax: 125000,
    description:
      "Build high-throughput settlement APIs in Node.js, Express, and TypeScript backed by PostgreSQL, Redis, and AWS.",
    requirements: [
      "Strong Node.js + Express backend fundamentals",
      "Production PostgreSQL & Redis caching experience",
      "Docker & AWS cloud deployment skills",
    ],
    benefits: ["Fintech equity package", "Health coverage & learning allowance"],
    reqSkills: ["Node.js", "Express", "TypeScript", "PostgreSQL", "Docker", "REST API"],
    prefSkills: ["Redis", "AWS"],
  });

  const job4 = await makeJob({
    companyId: david.companyProfile.id,
    title: "Product UI/UX Engineer",
    industry: "Fintech & Payments",
    location: "Remote",
    workMode: "REMOTE",
    experienceLevel: "MID",
    minExp: 2,
    salaryMin: 84000,
    salaryMax: 112000,
    description:
      "Bridge Figma design systems and React/Tailwind components for merchant checkout experiences.",
    requirements: [
      "Fluency in Figma, HTML, CSS, React, and Tailwind CSS",
      "Eye for responsive accessibility and micro-interactions",
    ],
    benefits: ["Remote-first culture", "Quarterly wellness stipend"],
    reqSkills: ["HTML", "CSS", "React", "Tailwind CSS", "Figma"],
    prefSkills: ["TypeScript", "Next.js"],
  });

  const job5 = await makeJob({
    companyId: sarah.companyProfile.id,
    title: "Junior Frontend Developer",
    industry: "Software & Cloud AI",
    location: "Austin, TX",
    workMode: "ONSITE",
    experienceLevel: "ENTRY",
    minExp: 1,
    edu: "ASSOCIATE",
    salaryMin: 68000,
    salaryMax: 86000,
    description:
      "Kickstart your engineering career shipping React features alongside senior mentors.",
    requirements: [
      "Solid foundation in HTML, CSS, JavaScript, and React",
      "Collaborative Git workflow habits",
    ],
    benefits: ["1-on-1 mentorship program", "Relocation assistance"],
    reqSkills: ["HTML", "CSS", "JavaScript", "React", "Git"],
    prefSkills: ["Tailwind CSS", "TypeScript"],
  });

  const job6 = await makeJob({
    companyId: david.companyProfile.id,
    title: "Data & Analytics Engineer",
    industry: "Fintech & Payments",
    location: "Lagos / Hybrid",
    workMode: "HYBRID",
    experienceLevel: "MID",
    minExp: 2,
    salaryMin: 88000,
    salaryMax: 118000,
    description:
      "Transform payment telemetry into automated fraud & executive BI dashboards using SQL, Python, and Power BI.",
    requirements: [
      "Strong SQL and Python data transformation skills",
      "Experience building Power BI dashboards",
    ],
    benefits: ["Hybrid work model", "Training & conference sponsorship"],
    reqSkills: ["SQL", "Python", "PostgreSQL", "Power BI"],
    prefSkills: ["Pandas"],
  });

  // 5. Applications with match scores & timeline
  async function createApp({ user, skills, exp, edu, certs, job, reqSkills, prefSkills, status, coverLetter, anon = false, timeline }) {
    const { matchScore, breakdown } = calculateCandidateMatch(
      { skills, experienceYears: exp, educationLevel: edu, certifications: certs },
      { requiredSkills: reqSkills, preferredSkills: prefSkills, minExperienceYears: job.minExperienceYears, educationRequired: job.educationRequired }
    );
    return prisma.application.create({
      data: {
        jobId: job.id,
        userId: user.id,
        status,
        matchScore,
        matchBreakdown: JSON.stringify(breakdown),
        coverLetter,
        anonymousMode: anon,
        timeline: JSON.stringify(timeline),
      },
    });
  }

  const salomeApp2 = await createApp({
    user: salome,
    skills: salomeSkills,
    exp: 3,
    edu: "BACHELORS",
    certs: ["Meta Front-End Developer Certificate", "AWS Certified Cloud Practitioner"],
    job: job2,
    reqSkills: ["JavaScript", "TypeScript", "React", "Node.js", "Express", "PostgreSQL", "REST API"],
    prefSkills: ["Docker", "Next.js"],
    status: "INTERVIEW",
    coverLetter: "Excited to bring my React, Node.js, and PostgreSQL experience to TechNova Labs.",
    timeline: [
      { status: "APPLIED", note: "Application & CV submitted.", actor: "Salome Adeyemi", timestamp: new Date(Date.now() - 72 * 3600 * 1000).toISOString() },
      { status: "UNDER_REVIEW", note: "Recruiter opened profile and verified match score.", actor: "Sarah Chen", timestamp: new Date(Date.now() - 48 * 3600 * 1000).toISOString() },
      { status: "SHORTLISTED", note: "Shortlisted for technical interview.", actor: "Sarah Chen", timestamp: new Date(Date.now() - 24 * 3600 * 1000).toISOString() },
      { status: "INTERVIEW", note: "Google Meet technical interview scheduled.", actor: "Sarah Chen", timestamp: new Date(Date.now() - 6 * 3600 * 1000).toISOString() },
    ],
  });

  await createApp({
    user: salome,
    skills: salomeSkills,
    exp: 3,
    edu: "BACHELORS",
    certs: ["Meta Front-End Developer Certificate", "AWS Certified Cloud Practitioner"],
    job: job1,
    reqSkills: ["React", "TypeScript", "Next.js", "Tailwind CSS", "REST API", "Jest"],
    prefSkills: ["Docker", "CI/CD"],
    status: "SHORTLISTED",
    coverLetter: "Led React & TypeScript dashboard architecture serving 18k+ monthly users.",
    timeline: [
      { status: "APPLIED", note: "Application submitted.", actor: "Salome Adeyemi", timestamp: new Date(Date.now() - 40 * 3600 * 1000).toISOString() },
      { status: "UNDER_REVIEW", note: "Under technical review.", actor: "Sarah Chen", timestamp: new Date(Date.now() - 22 * 3600 * 1000).toISOString() },
      { status: "SHORTLISTED", note: "Shortlisted for Senior Frontend team.", actor: "Sarah Chen", timestamp: new Date(Date.now() - 10 * 3600 * 1000).toISOString() },
    ],
  });

  const johnApp1 = await createApp({
    user: john,
    skills: johnSkills,
    exp: 5,
    edu: "MASTERS",
    certs: ["AWS Certified Developer - Associate", "Meta React Advanced Specialization"],
    job: job1,
    reqSkills: ["React", "TypeScript", "Next.js", "Tailwind CSS", "REST API", "Jest"],
    prefSkills: ["Docker", "CI/CD"],
    status: "SHORTLISTED",
    coverLetter: "5 years building TypeScript & React enterprise systems with Jest & Docker.",
    timeline: [
      { status: "APPLIED", note: "Application submitted.", actor: "John Doe", timestamp: new Date(Date.now() - 50 * 3600 * 1000).toISOString() },
      { status: "SHORTLISTED", note: "Ranked #1 candidate for Senior Frontend Engineer.", actor: "Sarah Chen", timestamp: new Date(Date.now() - 14 * 3600 * 1000).toISOString() },
    ],
  });

  await createApp({
    user: jane,
    skills: janeSkills,
    exp: 2,
    edu: "BACHELORS",
    certs: ["Google UX Design Certificate"],
    job: job1,
    reqSkills: ["React", "TypeScript", "Next.js", "Tailwind CSS", "REST API", "Jest"],
    prefSkills: ["Docker", "CI/CD"],
    status: "UNDER_REVIEW",
    coverLetter: "Strong React + Tailwind + Figma background.",
    timeline: [
      { status: "APPLIED", note: "Application submitted.", actor: "Jane Smith", timestamp: new Date(Date.now() - 32 * 3600 * 1000).toISOString() },
      { status: "UNDER_REVIEW", note: "Portfolio currently under review.", actor: "Sarah Chen", timestamp: new Date(Date.now() - 16 * 3600 * 1000).toISOString() },
    ],
  });

  await createApp({
    user: mike,
    skills: mikeSkills,
    exp: 1,
    edu: "ASSOCIATE",
    certs: [],
    job: job1,
    reqSkills: ["React", "TypeScript", "Next.js", "Tailwind CSS", "REST API", "Jest"],
    prefSkills: ["Docker", "CI/CD"],
    status: "APPLIED",
    anon: true,
    coverLetter: "Motivated junior web developer eager to contribute.",
    timeline: [
      { status: "APPLIED", note: "Applied in Anonymous Fair-Hiring Mode.", actor: "Anonymous Candidate", timestamp: new Date(Date.now() - 8 * 3600 * 1000).toISOString() },
    ],
  });

  await createApp({
    user: john,
    skills: johnSkills,
    exp: 5,
    edu: "MASTERS",
    certs: ["AWS Certified Developer - Associate"],
    job: job2,
    reqSkills: ["JavaScript", "TypeScript", "React", "Node.js", "Express", "PostgreSQL", "REST API"],
    prefSkills: ["Docker", "Next.js"],
    status: "UNDER_REVIEW",
    coverLetter: "Full stack TypeScript and PostgreSQL experience.",
    timeline: [
      { status: "APPLIED", note: "Application submitted.", actor: "John Doe", timestamp: new Date(Date.now() - 28 * 3600 * 1000).toISOString() },
      { status: "UNDER_REVIEW", note: "Reviewed by hiring manager.", actor: "Sarah Chen", timestamp: new Date(Date.now() - 12 * 3600 * 1000).toISOString() },
    ],
  });

  // 6. Interviews
  const tomorrow = new Date(Date.now() + 25 * 3600 * 1000);
  tomorrow.setMinutes(0, 0, 0);

  await prisma.interview.create({
    data: {
      applicationId: salomeApp2.id,
      jobId: job2.id,
      employerId: sarah.id,
      seekerId: salome.id,
      scheduledAt: tomorrow,
      durationMinutes: 45,
      platform: "GOOGLE_MEET",
      meetingLink: "https://meet.google.com/tbx-nova-482",
      notes: "Technical architecture discussion covering React state and Express/SQL API design.",
      emailPreview: `To: salome@talentbridge.dev\nSubject: Interview Scheduled — Full Stack Software Engineer at TechNova Labs\nMeeting Link: https://meet.google.com/tbx-nova-482`,
      status: "SCHEDULED",
    },
  });

  // 7. Saved Jobs
  await prisma.savedJob.create({
    data: { userId: salome.id, jobId: job4.id },
  });

  // 8. Company Reviews (Reputation System)
  await prisma.companyReview.createMany({
    data: [
      {
        companyId: sarah.companyProfile.id,
        userId: john.id,
        rating: 5,
        pros: "Fast feedback loop, transparent match criteria, and friendly technical panel.",
        cons: "Take-home system design prompt took ~3 hours.",
      },
      {
        companyId: david.companyProfile.id,
        userId: jane.id,
        rating: 4,
        pros: "Clear communication from engineering leadership and great compensation clarity.",
        cons: "Two-week gap between screening and final round.",
      },
    ],
  });

  // 9. Notifications
  await prisma.notification.createMany({
    data: [
      {
        userId: salome.id,
        title: "Interview Scheduled — TechNova Labs",
        message: "Sarah Chen scheduled a 45-min Google Meet interview for Full Stack Software Engineer.",
        type: "INTERVIEW",
        link: "/seeker/applications",
      },
      {
        userId: salome.id,
        title: "Shortlisted for Senior Frontend Engineer",
        message: "TechNova Labs moved your application to Shortlisted!",
        type: "STATUS_UPDATE",
        link: "/seeker/applications",
      },
      {
        userId: sarah.id,
        title: "Top Ranked Applicant (98% Match)",
        message: "John Doe applied for Senior Frontend Engineer.",
        type: "APPLICATION",
        link: "/employer/applicants",
      },
      {
        userId: kofi.id,
        title: "Company Verification Pending",
        message: "Velox Cloud Systems is awaiting admin verification review.",
        type: "SYSTEM",
        link: "/employer/company",
      },
    ],
  });
}
