ALTER TABLE "ChallengeAttempt"
ADD COLUMN "points" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN "accuracyBonus" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN "timeBonus" INTEGER NOT NULL DEFAULT 0;

UPDATE "ChallengeAttempt"
SET "points" = "score" * 100;
