import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  try {
    const count = await prisma.announcementBot.count();
    console.log("announcement_bot count:", count);

    const one = await prisma.announcementBot.findFirst();
    console.log("sample row:", one ?? null);
  } catch (err) {
    console.error("Query failed:", err);
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
}

main();
