import { ensureDatabaseSeeded } from "../src/lib/seed-data";
import { prisma } from "../src/lib/prisma";

async function main() {
  await ensureDatabaseSeeded();
  console.log("TalentBridge database seeded successfully.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
