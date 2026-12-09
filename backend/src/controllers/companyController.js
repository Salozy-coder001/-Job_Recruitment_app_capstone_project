import { prisma } from "../config/prisma.js";
import { ensureDatabaseSeeded } from "../services/seedService.js";

export async function listCompanies(req, res) {
  await ensureDatabaseSeeded();
  const { status } = req.query;
  const companies = await prisma.companyProfile.findMany({
    where: status ? { verificationStatus: String(status) } : {},
    include: {
      user: { select: { name: true } },
      _count: { select: { jobs: true, reviews: true } },
      reviews: { select: { rating: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  const formatted = companies.map((c) => {
    const avgRating =
      c.reviews.length > 0
        ? Number(
            (
              c.reviews.reduce((s, r) => s + r.rating, 0) / c.reviews.length
            ).toFixed(1)
          )
        : null;
    return {
      ...c,
      jobCount: c._count.jobs,
      reviewCount: c._count.reviews,
      avgRating,
    };
  });

  return res.json({ companies: formatted });
}

export async function getCompany(req, res) {
  const company = await prisma.companyProfile.findUnique({
    where: { id: req.params.id },
    include: {
      jobs: { where: { status: "OPEN", moderationStatus: "APPROVED" } },
      reviews: {
        include: { user: { select: { name: true } } },
        orderBy: { createdAt: "desc" },
      },
    },
  });
  if (!company) {
    return res.status(404).json({ error: "Company not found." });
  }
  const avgRating =
    company.reviews.length > 0
      ? Number(
          (
            company.reviews.reduce((s, r) => s + r.rating, 0) /
            company.reviews.length
          ).toFixed(1)
        )
      : null;

  return res.json({ company: { ...company, avgRating } });
}

export async function createCompany(req, res) {
  const { name, industry, location, website, description } = req.body;
  if (!name) {
    return res.status(400).json({ error: "Company name is required." });
  }
  const company = await prisma.companyProfile.upsert({
    where: { userId: req.user.id },
    create: {
      userId: req.user.id,
      name: String(name).trim(),
      industry: String(industry || "Technology").trim(),
      location: String(location || "Remote").trim(),
      website: website ? String(website).trim() : null,
      description: description ? String(description).trim() : null,
      ...(req.file && { logoUrl: `/uploads/logos/${req.file.filename}` }),
    },
    update: {
      name: String(name).trim(),
      ...(industry && { industry: String(industry).trim() }),
      ...(location && { location: String(location).trim() }),
      ...(website !== undefined && { website: String(website).trim() }),
      ...(description !== undefined && {
        description: String(description).trim(),
      }),
      ...(req.file && { logoUrl: `/uploads/logos/${req.file.filename}` }),
    },
  });
  await prisma.user.update({
    where: { id: req.user.id },
    data: { isVendor: true },
  });
  return res.status(201).json({ company });
}

export async function updateCompany(req, res) {
  const { id } = req.params;
  const existing = await prisma.companyProfile.findUnique({ where: { id } });
  if (
    !existing ||
    (existing.userId !== req.user.id && req.user.role !== "ADMIN")
  ) {
    return res.status(404).json({ error: "Company not found." });
  }

  const body = req.body;
  const company = await prisma.companyProfile.update({
    where: { id },
    data: {
      ...(body.name && { name: String(body.name).trim() }),
      ...(body.industry && { industry: String(body.industry).trim() }),
      ...(body.location && { location: String(body.location).trim() }),
      ...(body.website !== undefined && {
        website: String(body.website).trim(),
      }),
      ...(body.description !== undefined && {
        description: String(body.description).trim(),
      }),
      ...(req.file && { logoUrl: `/uploads/logos/${req.file.filename}` }),
    },
  });

  return res.json({ company });
}

export async function verifyCompany(req, res) {
  const { id } = req.params;
  const status = ["VERIFIED", "REJECTED", "PENDING"].includes(
    req.body.verificationStatus
  )
    ? req.body.verificationStatus
    : "VERIFIED";

  const company = await prisma.companyProfile.update({
    where: { id },
    data: { verificationStatus: status },
  });

  await prisma.notification.create({
    data: {
      userId: company.userId,
      title: `Company Verification: ${status}`,
      message:
        status === "VERIFIED"
          ? `${company.name} is now a Verified Employer on TalentBridge!`
          : `${company.name} verification status updated to ${status}.`,
      type: "SYSTEM",
      link: "/employer/company",
    },
  });

  return res.json({ company });
}

export async function addCompanyReview(req, res) {
  const { id } = req.params;
  const { rating, pros, cons } = req.body;
  const numRating = Math.min(5, Math.max(1, Number(rating || 5)));

  const company = await prisma.companyProfile.findUnique({ where: { id } });
  if (!company) {
    return res.status(404).json({ error: "Company not found." });
  }
  if (company.userId === req.user.id) {
    return res.status(403).json({
      error: "Vendors cannot review their own company. You can review other vendors.",
    });
  }

  if (!pros || !cons) {
    return res
      .status(400)
      .json({ error: "Please provide both pros and cons." });
  }

  const review = await prisma.companyReview.create({
    data: {
      companyId: id,
      userId: req.user.id,
      rating: numRating,
      pros: String(pros).trim(),
      cons: String(cons).trim(),
    },
    include: { user: { select: { name: true } } },
  });

  return res.status(201).json({ review });
}
