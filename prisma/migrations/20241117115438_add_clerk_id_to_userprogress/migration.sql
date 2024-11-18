-- DropForeignKey
ALTER TABLE "UserProgress" DROP CONSTRAINT "UserProgress_userId_fkey";

-- DropIndex
DROP INDEX "UserProgress_userId_chapterId_key";

-- Ajouter la colonne clerkId avec une valeur par défaut
ALTER TABLE "UserProgress" ADD COLUMN "clerkId" TEXT NOT NULL DEFAULT 'valeur_par_defaut';

-- Appliquer la migration après cette modification
CREATE UNIQUE INDEX "UserProgress_clerkId_chapterId_key" ON "UserProgress"("clerkId", "chapterId");


-- Ajout de la contrainte de clé étrangère sur clerkId
ALTER TABLE "UserProgress" ADD CONSTRAINT "UserProgress_clerkId_fkey" FOREIGN KEY ("clerkId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
