// One-off maintenance script: remove challenge attempts that were created
// before all questions were answered (caused by a previous submit-flow bug).
const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function main() {
  const challengeId = process.argv[2];
  if (!challengeId) {
    console.error("Usage: node scripts/fix-incomplete-challenge-attempts.js <challengeId>");
    process.exit(1);
  }

  const challenge = await prisma.challenge.findUnique({
    where: { id: challengeId },
    include: { questions: true },
  });

  if (!challenge) {
    console.error("Challenge introuvable:", challengeId);
    process.exit(1);
  }

  const totalQuestions = challenge.questions.length;

  const attempts = await prisma.challengeAttempt.findMany({
    where: { challengeId },
    include: { answers: true },
  });

  const incomplete = attempts.filter((a) => a.answers.length < totalQuestions || a.answers.some((ans) => !ans.answer?.trim()));

  console.log(`Total attempts: ${attempts.length}, incomplete: ${incomplete.length}`);

  for (const attempt of incomplete) {
    await prisma.challengeAnswer.deleteMany({ where: { attemptId: attempt.id } });
    await prisma.challengeAttempt.delete({ where: { id: attempt.id } });
    console.log(`Deleted incomplete attempt ${attempt.id} for user ${attempt.userId}`);
  }

  console.log("Done.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
