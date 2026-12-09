import { ensureDatabaseSeeded } from "../src/services/seedService.js";
import { prisma } from "../src/config/prisma.js";

ensureDatabaseSeeded()
  .then(() => {
    console.log("TalentBridge database seeded successfully.");
  })
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
