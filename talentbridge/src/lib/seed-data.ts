import bcrypt from "bcryptjs";
import { prisma } from "./prisma";
import { analyzeResume, calculateCandidateMatch } from "./ai-engine";

export async function ensureDatabaseSeeded() {
  const userCount = await prisma.user.count();
  if (userCount > 0) return;

  const passwordHash = await bcrypt.hash("Demo1234!", 10);

  // Employers
  const sarah = await prisma.user.create({
    data: {
      name: "Sarah Chen",
      email: "employer@technova.io",
      passwordHash,
      role: "EMPLOYER",
      title: "Head of Talent Acquisition",
      location: "San Francisco, CA",
      bio: "Building high-trust engineering teams at TechNova Labs.",
      companyName: "TechNova Labs",
      companyWebsite: "https://technova.io",
      companyVerified: true,
    },
  });

  const david = await prisma.user.create({
    data: {
      name: "David Okafor",
      email: "hiring@nexapay.com",
      passwordHash,
      role: "EMPLOYER",
      title: "VP of Engineering",
      location: "Lagos / Remote",
      bio: "Scaling next-generation fintech infrastructure across Africa.",
      companyName: "NexaPay",
      companyWebsite: "https://nexapay.com",
      companyVerified: true,
    },
  });

  // Candidates
  const salomeResume = `Salome Adeyemi
salome@talentbridge.dev | +234 801 555 0194 | github.com/salome-dev | linkedin.com/in/salome-adeyemi

SUMMARY
Product-focused Full Stack Developer with 3+ years of experience building responsive React, Next.js, and Node.js applications.

EXPERIENCE
Frontend & Full Stack Developer — CloudPulse Studio (2024 – Present)
- Architected a multi-tenant analytics dashboard in Next.js and TypeScript serving 18,000+ monthly users.
- Reduced Largest Contentful Paint by 42% through code-splitting and API caching.
- Built REST API endpoints with Node.js and PostgreSQL handling 120k+ daily requests.

Junior Web Developer — BrightWave Digital (2022 – 2024)
- Implemented reusable Tailwind CSS design systems across 6 client web apps.
- Improved checkout conversion by 19% by streamlining form validation and accessibility.

PROJECTS
TalentSync Career Portal — Built full-stack ATS & job matching prototype using React, TypeScript, Node.js, PostgreSQL, and REST APIs.

EDUCATION
B.Sc. Computer Science — University of Lagos (2022)

TECHNICAL SKILLS
JavaScript, TypeScript, React, Next.js, Node.js, HTML, CSS, Tailwind CSS, PostgreSQL, REST API, Git`;

  const salomeSkills = [
    "HTML",
    "CSS",
    "JavaScript",
    "TypeScript",
    "React",
    "Next.js",
    "Node.js",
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
      role: "CANDIDATE",
      title: "Full Stack Developer",
      location: "Lagos, Nigeria (Open to Remote)",
      bio: "Full stack engineer passionate about clean UI architecture, accessible design systems, and scalable TypeScript APIs.",
      candidateProfile: {
        create: {
          headline: "Full Stack Developer | React, Next.js, Node.js & TypeScript",
          targetRole: "Full Stack Developer",
          skills: JSON.stringify(salomeSkills),
          experienceYears: 3,
          educationLevel: "BACHELORS",
          certifications: JSON.stringify([
            "Meta Front-End Developer Professional Certificate",
            "AWS Certified Cloud Practitioner",
          ]),
          resumeText: salomeResume,
          resumeFileName: "Salome_Adeyemi_CV.txt",
          atsScore: salomeAts.score,
          atsAnalysis: JSON.stringify(salomeAts),
          portfolioSlug: "salome-adeyemi",
        },
      },
    },
    include: { candidateProfile: true },
  });

  const johnResume = `John Doe
john.doe@talentbridge.dev | +1 415 555 0133 | github.com/johndoe

SUMMARY
Senior Frontend Engineer with 5 years delivering high-throughput web apps in React, Next.js, TypeScript, and Dockerized CI/CD pipelines.

EXPERIENCE
Senior Frontend Engineer — ScaleGrid (2022 – Present)
- Led migration of 40+ views to Next.js App Router and TypeScript, cutting bundle size by 35%.
- Increased unit & integration test coverage to 92% using Jest and Playwright.

PROJECTS
MicroFrontends Kit — Deployed containerized React design system with Docker and GitHub Actions.

EDUCATION
M.Sc. Software Engineering — Georgia Tech

TECHNICAL SKILLS
React, TypeScript, Next.js, JavaScript, Tailwind CSS, Node.js, Docker, Jest, CI/CD, REST API, Git`;

  const johnSkills = [
    "React",
    "TypeScript",
    "Next.js",
    "JavaScript",
    "Tailwind CSS",
    "Node.js",
    "Docker",
    "Jest",
    "CI/CD",
    "REST API",
    "Git",
  ];
  const johnAts = analyzeResume(johnResume, "Frontend Developer", johnSkills);

  const john = await prisma.user.create({
    data: {
      name: "John Doe",
      email: "john.doe@talentbridge.dev",
      passwordHash,
      role: "CANDIDATE",
      title: "Senior Frontend Engineer",
      location: "Austin, TX (Remote)",
      bio: "5 years crafting fast, resilient React & Next.js products with strong testing discipline.",
      candidateProfile: {
        create: {
          headline: "Senior Frontend Engineer | React, TypeScript & Next.js",
          targetRole: "Frontend Developer",
          skills: JSON.stringify(johnSkills),
          experienceYears: 5,
          educationLevel: "MASTERS",
          certifications: JSON.stringify([
            "AWS Certified Developer - Associate",
            "Meta React Advanced Specialization",
          ]),
          resumeText: johnResume,
          resumeFileName: "John_Doe_Resume.txt",
          atsScore: johnAts.score,
          atsAnalysis: JSON.stringify(johnAts),
          portfolioSlug: "john-doe",
        },
      },
    },
    include: { candidateProfile: true },
  });

  const janeSkills = ["HTML", "CSS", "JavaScript", "React", "Figma", "Tailwind CSS", "Git"];
  const janeResume = `Jane Smith
jane.smith@talentbridge.dev | +44 20 7946 0921 | linkedin.com/in/janesmith

SUMMARY
Frontend Developer & UI Engineer with 2 years of experience translating Figma systems into pixel-accurate React components.

EXPERIENCE
Frontend Developer — PixelCraft Agency (2024 – Present)
- Built 15+ accessible marketing and SaaS portals in React and Tailwind CSS.
- Reduced design-to-engineering handoff cycle by 25%.

EDUCATION
B.Sc. Digital Media — University of Manchester

SKILLS
HTML, CSS, JavaScript, React, Figma, Tailwind CSS, Git`;
  const janeAts = analyzeResume(janeResume, "Frontend Developer", janeSkills);

  const jane = await prisma.user.create({
    data: {
      name: "Jane Smith",
      email: "jane.smith@talentbridge.dev",
      passwordHash,
      role: "CANDIDATE",
      title: "Frontend & UI Engineer",
      location: "London, UK",
      bio: "Design-minded frontend developer bridging Figma systems and React codebases.",
      candidateProfile: {
        create: {
          headline: "Frontend & UI Engineer | React, Tailwind CSS & Figma",
          targetRole: "Frontend Developer",
          skills: JSON.stringify(janeSkills),
          experienceYears: 2,
          educationLevel: "BACHELORS",
          certifications: JSON.stringify(["Google UX Design Certificate"]),
          resumeText: janeResume,
          resumeFileName: "Jane_Smith_CV.txt",
          atsScore: janeAts.score,
          atsAnalysis: JSON.stringify(janeAts),
          portfolioSlug: "jane-smith",
        },
      },
    },
    include: { candidateProfile: true },
  });

  const mikeSkills = ["HTML", "CSS", "JavaScript", "SQL", "Git"];
  const mikeResume = `Mike Jones
mike.jones@talentbridge.dev

SUMMARY
Junior web developer eager to grow in frontend engineering.

EXPERIENCE
Web Intern — LocalBiz Solutions (2025)
- Built static landing pages using HTML, CSS, and vanilla JavaScript.

EDUCATION
Associate Degree in Web Technologies

SKILLS
HTML, CSS, JavaScript, SQL, Git`;
  const mikeAts = analyzeResume(mikeResume, "Frontend Developer", mikeSkills);

  const mike = await prisma.user.create({
    data: {
      name: "Mike Jones",
      email: "mike.jones@talentbridge.dev",
      passwordHash,
      role: "CANDIDATE",
      title: "Junior Web Developer",
      location: "Toronto, Canada",
      bio: "Early-career web developer focused on core web fundamentals and SQL.",
      candidateProfile: {
        create: {
          headline: "Junior Web Developer | HTML, CSS, JavaScript",
          targetRole: "Frontend Developer",
          skills: JSON.stringify(mikeSkills),
          experienceYears: 1,
          educationLevel: "ASSOCIATE",
          certifications: JSON.stringify([]),
          resumeText: mikeResume,
          resumeFileName: "Mike_Jones_CV.txt",
          atsScore: mikeAts.score,
          atsAnalysis: JSON.stringify(mikeAts),
          portfolioSlug: "mike-jones",
        },
      },
    },
    include: { candidateProfile: true },
  });

  // Jobs
  const job1 = await prisma.job.create({
    data: {
      employerId: sarah.id,
      title: "Senior Frontend Engineer",
      companyName: "TechNova Labs",
      location: "Remote (Global)",
      workMode: "REMOTE",
      employmentType: "FULL_TIME",
      salaryMin: 110000,
      salaryMax: 145000,
      currency: "USD",
      description:
        "Join TechNova's core product team to architect high-velocity React & Next.js interfaces, own our design system in Tailwind CSS, and collaborate closely with backend teams on RESTful APIs and automated Jest test suites.",
      requiredSkills: JSON.stringify([
        "React",
        "TypeScript",
        "Next.js",
        "Tailwind CSS",
        "REST API",
        "Jest",
      ]),
      preferredSkills: JSON.stringify(["Docker", "CI/CD", "Git"]),
      minExperienceYears: 3,
      educationRequired: "BACHELORS",
      status: "OPEN",
    },
  });

  const job2 = await prisma.job.create({
    data: {
      employerId: sarah.id,
      title: "Full Stack Software Engineer",
      companyName: "TechNova Labs",
      location: "San Francisco, CA / Hybrid",
      workMode: "HYBRID",
      employmentType: "FULL_TIME",
      salaryMin: 105000,
      salaryMax: 138000,
      currency: "USD",
      description:
        "Build end-to-end customer workflows from interactive React components to scalable Node.js & PostgreSQL microservices deployed via Docker.",
      requiredSkills: JSON.stringify([
        "JavaScript",
        "TypeScript",
        "React",
        "Node.js",
        "PostgreSQL",
        "REST API",
      ]),
      preferredSkills: JSON.stringify(["Next.js", "Docker", "Tailwind CSS"]),
      minExperienceYears: 2,
      educationRequired: "BACHELORS",
      status: "OPEN",
    },
  });

  const job3 = await prisma.job.create({
    data: {
      employerId: david.id,
      title: "Backend Platform Engineer",
      companyName: "NexaPay",
      location: "Lagos / Hybrid",
      workMode: "HYBRID",
      employmentType: "FULL_TIME",
      salaryMin: 90000,
      salaryMax: 125000,
      currency: "USD",
      description:
        "Design resilient payment settlement services in Node.js and TypeScript backed by PostgreSQL, Redis, and AWS container infrastructure.",
      requiredSkills: JSON.stringify([
        "Node.js",
        "TypeScript",
        "PostgreSQL",
        "Docker",
        "REST API",
      ]),
      preferredSkills: JSON.stringify(["Redis", "AWS", "CI/CD"]),
      minExperienceYears: 3,
      educationRequired: "BACHELORS",
      status: "OPEN",
    },
  });

  const job4 = await prisma.job.create({
    data: {
      employerId: david.id,
      title: "Product UI/UX Engineer",
      companyName: "NexaPay",
      location: "Remote",
      workMode: "REMOTE",
      employmentType: "FULL_TIME",
      salaryMin: 82000,
      salaryMax: 112000,
      currency: "USD",
      description:
        "Bridge Figma prototypes and production React components to craft intuitive merchant onboarding and checkout flows.",
      requiredSkills: JSON.stringify(["HTML", "CSS", "React", "Tailwind CSS", "Figma"]),
      preferredSkills: JSON.stringify(["TypeScript", "Next.js"]),
      minExperienceYears: 2,
      educationRequired: "BACHELORS",
      status: "OPEN",
    },
  });

  const job5 = await prisma.job.create({
    data: {
      employerId: sarah.id,
      title: "Junior Frontend Developer",
      companyName: "TechNova Labs",
      location: "Austin, TX",
      workMode: "ONSITE",
      employmentType: "FULL_TIME",
      salaryMin: 68000,
      salaryMax: 85000,
      currency: "USD",
      description:
        "Great opportunity for an ambitious early-career developer to ship production React features alongside senior mentors.",
      requiredSkills: JSON.stringify(["HTML", "CSS", "JavaScript", "React", "Git"]),
      preferredSkills: JSON.stringify(["Tailwind CSS", "TypeScript"]),
      minExperienceYears: 1,
      educationRequired: "ASSOCIATE",
      status: "OPEN",
    },
  });

  const job6 = await prisma.job.create({
    data: {
      employerId: david.id,
      title: "Data & Analytics Engineer",
      companyName: "NexaPay",
      location: "Lagos / Hybrid",
      workMode: "HYBRID",
      employmentType: "FULL_TIME",
      salaryMin: 88000,
      salaryMax: 118000,
      currency: "USD",
      description:
        "Turn transaction telemetry into executive dashboards and fraud detection insights using SQL, Python, PostgreSQL, and Power BI.",
      requiredSkills: JSON.stringify(["SQL", "Python", "PostgreSQL", "Power BI"]),
      preferredSkills: JSON.stringify(["Pandas", "Excel"]),
      minExperienceYears: 2,
      educationRequired: "BACHELORS",
      status: "OPEN",
    },
  });

  // Helper to create application with real match score + timeline
  async function seedApplication(params: {
    job: typeof job1;
    candidate: typeof salome;
    skills: string[];
    exp: number;
    edu: string;
    certs: string[];
    status: string;
    coverNote: string;
    anonymousMode?: boolean;
    events: { stage: string; note: string; actorName: string; hoursAgo: number }[];
  }) {
    const { matchScore, breakdown } = calculateCandidateMatch(
      {
        skills: params.skills,
        experienceYears: params.exp,
        educationLevel: params.edu,
        certifications: params.certs,
      },
      {
        requiredSkills: JSON.parse(params.job.requiredSkills),
        preferredSkills: JSON.parse(params.job.preferredSkills),
        minExperienceYears: params.job.minExperienceYears,
        educationRequired: params.job.educationRequired,
      }
    );

    const app = await prisma.application.create({
      data: {
        jobId: params.job.id,
        candidateId: params.candidate.id,
        status: params.status,
        matchScore,
        matchBreakdown: JSON.stringify(breakdown),
        coverNote: params.coverNote,
        anonymousMode: params.anonymousMode ?? false,
        events: {
          create: params.events.map((ev) => ({
            stage: ev.stage,
            note: ev.note,
            actorName: ev.actorName,
            createdAt: new Date(Date.now() - ev.hoursAgo * 3600 * 1000),
          })),
        },
      },
    });
    return app;
  }

  // Salome applications
  const salomeFullStackApp = await seedApplication({
    job: job2,
    candidate: salome,
    skills: salomeSkills,
    exp: 3,
    edu: "BACHELORS",
    certs: [
      "Meta Front-End Developer Professional Certificate",
      "AWS Certified Cloud Practitioner",
    ],
    status: "INTERVIEW_SCHEDULED",
    coverNote:
      "Excited to bring my Next.js performance optimization and Node.js + PostgreSQL API experience to TechNova Labs.",
    events: [
      {
        stage: "SUBMITTED",
        note: "Application & CV submitted via TalentBridge.",
        actorName: "Salome Adeyemi",
        hoursAgo: 72,
      },
      {
        stage: "VIEWED",
        note: "Hiring team opened your profile and ATS summary.",
        actorName: "Sarah Chen",
        hoursAgo: 54,
      },
      {
        stage: "UNDER_REVIEW",
        note: "Match score verified at top tier for Full Stack Engineer.",
        actorName: "Sarah Chen",
        hoursAgo: 36,
      },
      {
        stage: "SHORTLISTED",
        note: "Shortlisted for technical architecture discussion.",
        actorName: "Sarah Chen",
        hoursAgo: 20,
      },
      {
        stage: "INTERVIEW_SCHEDULED",
        note: "Google Meet technical interview scheduled with Sarah Chen.",
        actorName: "Sarah Chen",
        hoursAgo: 6,
      },
    ],
  });

  await seedApplication({
    job: job1,
    candidate: salome,
    skills: salomeSkills,
    exp: 3,
    edu: "BACHELORS",
    certs: [
      "Meta Front-End Developer Professional Certificate",
      "AWS Certified Cloud Practitioner",
    ],
    status: "SHORTLISTED",
    coverNote:
      "I have led React and Next.js dashboard architecture serving 18k+ monthly active users.",
    events: [
      {
        stage: "SUBMITTED",
        note: "Application submitted.",
        actorName: "Salome Adeyemi",
        hoursAgo: 48,
      },
      {
        stage: "VIEWED",
        note: "Profile viewed by TechNova recruiting.",
        actorName: "Sarah Chen",
        hoursAgo: 30,
      },
      {
        stage: "SHORTLISTED",
        note: "Added to Senior Frontend shortlist.",
        actorName: "Sarah Chen",
        hoursAgo: 12,
      },
    ],
  });

  await seedApplication({
    job: job4,
    candidate: salome,
    skills: salomeSkills,
    exp: 3,
    edu: "BACHELORS",
    certs: [
      "Meta Front-End Developer Professional Certificate",
      "AWS Certified Cloud Practitioner",
    ],
    status: "VIEWED",
    coverNote: "Passionate about fintech merchant onboarding and design systems.",
    events: [
      {
        stage: "SUBMITTED",
        note: "Application submitted.",
        actorName: "Salome Adeyemi",
        hoursAgo: 24,
      },
      {
        stage: "VIEWED",
        note: "Viewed by David Okafor.",
        actorName: "David Okafor",
        hoursAgo: 8,
      },
    ],
  });

  // Other candidates applying to TechNova Senior Frontend (job1) and Full Stack (job2) for rich ranking!
  const johnApp = await seedApplication({
    job: job1,
    candidate: john,
    skills: johnSkills,
    exp: 5,
    edu: "MASTERS",
    certs: [
      "AWS Certified Developer - Associate",
      "Meta React Advanced Specialization",
    ],
    status: "SHORTLISTED",
    coverNote: "5 years building scalable Next.js & TypeScript applications.",
    events: [
      {
        stage: "SUBMITTED",
        note: "Application submitted.",
        actorName: "John Doe",
        hoursAgo: 60,
      },
      {
        stage: "VIEWED",
        note: "Profile reviewed by hiring lead.",
        actorName: "Sarah Chen",
        hoursAgo: 40,
      },
      {
        stage: "SHORTLISTED",
        note: "Top-ranked candidate (96% match).",
        actorName: "Sarah Chen",
        hoursAgo: 18,
      },
    ],
  });

  await seedApplication({
    job: job1,
    candidate: jane,
    skills: janeSkills,
    exp: 2,
    edu: "BACHELORS",
    certs: ["Google UX Design Certificate"],
    status: "UNDER_REVIEW",
    coverNote: "Strong React + Tailwind + Figma collaboration background.",
    events: [
      {
        stage: "SUBMITTED",
        note: "Application submitted.",
        actorName: "Jane Smith",
        hoursAgo: 42,
      },
      {
        stage: "VIEWED",
        note: "Profile viewed.",
        actorName: "Sarah Chen",
        hoursAgo: 28,
      },
      {
        stage: "UNDER_REVIEW",
        note: "Reviewing portfolio samples.",
        actorName: "Sarah Chen",
        hoursAgo: 16,
      },
    ],
  });

  await seedApplication({
    job: job1,
    candidate: mike,
    skills: mikeSkills,
    exp: 1,
    edu: "ASSOCIATE",
    certs: [],
    status: "SUBMITTED",
    anonymousMode: true,
    coverNote: "Eager to contribute to frontend interfaces and grow quickly.",
    events: [
      {
        stage: "SUBMITTED",
        note: "Application submitted in Anonymous Fair-Hiring Mode.",
        actorName: "Candidate",
        hoursAgo: 10,
      },
    ],
  });

  await seedApplication({
    job: job2,
    candidate: john,
    skills: johnSkills,
    exp: 5,
    edu: "MASTERS",
    certs: ["AWS Certified Developer - Associate"],
    status: "VIEWED",
    coverNote: "Experienced in TypeScript full-stack workflows and Docker.",
    events: [
      {
        stage: "SUBMITTED",
        note: "Application submitted.",
        actorName: "John Doe",
        hoursAgo: 38,
      },
      {
        stage: "VIEWED",
        note: "Profile viewed.",
        actorName: "Sarah Chen",
        hoursAgo: 20,
      },
    ],
  });

  // Scheduled Interviews
  const tomorrow = new Date(Date.now() + 26 * 3600 * 1000);
  tomorrow.setMinutes(0, 0, 0);

  await prisma.interview.create({
    data: {
      applicationId: salomeFullStackApp.id,
      jobId: job2.id,
      employerId: sarah.id,
      candidateId: salome.id,
      scheduledAt: tomorrow,
      durationMinutes: 45,
      platform: "GOOGLE_MEET",
      meetingLink: "https://meet.google.com/tbx-nova-482",
      notes:
        "45-min Technical & System Design chat covering React state patterns and Node.js REST API scaling.",
      emailPreview: `To: salome@talentbridge.dev\nSubject: Interview Scheduled: Full Stack Software Engineer at TechNova Labs\n\nHi Salome,\n\nYour interview with Sarah Chen is confirmed for ${tomorrow.toUTCString()} via Google Meet.\nJoin Link: https://meet.google.com/tbx-nova-482`,
      status: "SCHEDULED",
    },
  });

  const dayAfter = new Date(Date.now() + 50 * 3600 * 1000);
  dayAfter.setMinutes(30, 0, 0);

  await prisma.interview.create({
    data: {
      applicationId: johnApp.id,
      jobId: job1.id,
      employerId: sarah.id,
      candidateId: john.id,
      scheduledAt: dayAfter,
      durationMinutes: 45,
      platform: "ZOOM",
      meetingLink: "https://zoom.us/j/94820194821",
      notes: "Frontend architecture deep-dive & Next.js App Router discussion.",
      emailPreview: `To: john.doe@talentbridge.dev\nSubject: Interview Scheduled: Senior Frontend Engineer at TechNova Labs`,
      status: "SCHEDULED",
    },
  });

  // Notifications
  await prisma.notification.createMany({
    data: [
      {
        userId: salome.id,
        title: "Interview Scheduled — TechNova Labs",
        message:
          "Sarah Chen scheduled a 45-min Google Meet interview for Full Stack Software Engineer.",
        type: "INTERVIEW",
        link: "/candidate/applications",
      },
      {
        userId: salome.id,
        title: "You were Shortlisted!",
        message:
          "TechNova Labs shortlisted your application for Senior Frontend Engineer.",
        type: "STATUS_UPDATE",
        link: "/candidate/applications",
      },
      {
        userId: sarah.id,
        title: "Top Candidate Match (96%)",
        message:
          "John Doe applied to Senior Frontend Engineer with a 96% match score.",
        type: "APPLICATION",
        link: "/employer/dashboard",
      },
      {
        userId: sarah.id,
        title: "New Application Received",
        message:
          "An anonymous candidate applied to Senior Frontend Engineer.",
        type: "APPLICATION",
        link: "/employer/dashboard",
      },
    ],
  });
}
