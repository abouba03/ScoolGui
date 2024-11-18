import { prisma } from "@/lib/db";

export const getProgress = async (
    userId: string,
    courseId: string
): Promise<number> => {
    try {
        // Étape 1 : Récupérer l'utilisateur à partir de son ID
        const user = await prisma.user.findUnique({
            where: { clerkId: userId },
        });

        if (user){
            console.log(`l'user a l'id ${user.id}`);
        }

        if (!user) {
            console.error(`User with id ${userId} not found.`);
            return 0; // L'utilisateur n'existe pas
        }

        if (!user.clerkId) {
            console.error(`User with id ${userId} is missing a clerkId.`);
            return 0; // Le champ clerkId est manquant
        }

        // Étape 2 : Récupérer tous les chapitres publiés du cours
        const publishedChapters = await prisma.chapter.findMany({
            where: {
                courseId: courseId,
                isPublished: true,
            },
            select: { id: true },
        });

        if (publishedChapters.length === 0) {
            return 0; // Aucun chapitre publié
        }

        // Étape 3 : Récupérer les IDs des chapitres publiés
        const publishedChapterIds = publishedChapters.map((chapter) => chapter.id);

        // Étape 4 : Compter les chapitres complétés par l'utilisateur
        const validCompletedChapters = await prisma.userProgress.count({
            where: {
                clerkId: user.id, // Utiliser le clerkId récupéré
                chapterId: { in: publishedChapterIds },
                isCompleted: true,
            },
        });

        // Étape 5 : Calculer le pourcentage de progression
        const progressPercentage =
            (validCompletedChapters / publishedChapterIds.length) * 100;

        return progressPercentage;
    } catch (error) {
        console.error("[GET_PROGRESS_ERROR]", error); // Log des erreurs pour le débogage
        return 0; // En cas d'erreur, retourne 0
    }
};
