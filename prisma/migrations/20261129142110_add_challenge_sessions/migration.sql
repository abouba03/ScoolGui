CREATE TABLE "ChallengeSession" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "challengeId" TEXT NOT NULL,
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ChallengeSession_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "ChallengeSession_userId_challengeId_key"
ON "ChallengeSession"("userId", "challengeId");

CREATE INDEX "ChallengeSession_challengeId_idx"
ON "ChallengeSession"("challengeId");

ALTER TABLE "ChallengeSession"
ADD CONSTRAINT "ChallengeSession_userId_fkey"
FOREIGN KEY ("userId") REFERENCES "User"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "ChallengeSession"
ADD CONSTRAINT "ChallengeSession_challengeId_fkey"
FOREIGN KEY ("challengeId") REFERENCES "Challenge"("id")
ON DELETE CASCADE ON UPDATE CASCADE;
