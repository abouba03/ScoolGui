import { prisma } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
    try {
        // 🔹 Récupération des utilisateurs avec leurs scores
        const leaderboard = await prisma.userEvaluation.findMany({
            where: { score: { not: null } }, // Ne récupérer que les évaluations notées
            include: {
                user: {
                    select: {
                        firstName: true,
                        lastName: true,
                        academicLevel: true,
                        image: true,
                    },
                },
            },
        });

        // 🔹 Définition du type explicite
        type UserScoreData = {
            name: string;
            class: string;
            avatar: string;
            scores: number[];
        };

        // 🔹 Regrouper les scores par utilisateur
        const userScores: Record<string, UserScoreData> = {}; // ✅ Correction ici

        leaderboard.forEach((entry) => {
            const userId = `${entry.user.firstName} ${entry.user.lastName}`;
            if (!userScores[userId]) {
                userScores[userId] = {
                    name: userId,
                    class: entry.user.academicLevel || "Inconnu",
                    avatar: entry.user.image || "/default-avatar.png",
                    scores: [],
                };
            }
            if (entry.score !== null) {
                userScores[userId].scores.push(entry.score);
            }
        });

        // 🔹 Calcul de la moyenne et tri des résultats
        const ranking = Object.values(userScores)
            .map((user) => ({
                ...user,
                averageScore: user.scores.length > 0 
                    ? (user.scores.reduce((sum, s) => sum + s, 0) / user.scores.length).toFixed(2)
                    : "0.00",
                bestScore: user.scores.length > 0 
                    ? Math.max(...user.scores).toFixed(2)
                    : "0.00",
                examsCompleted: user.scores.length,
            }))
            .sort((a, b) => parseFloat(b.averageScore) - parseFloat(a.averageScore)) // Tri par moyenne décroissante
            .map((user, index) => ({ rank: index + 1, ...user }));

        return NextResponse.json(ranking);
    } catch (error) {
        console.error("❌ Erreur API Classement :", error);
        return NextResponse.json({ error: "Erreur interne" }, { status: 500 });
    }
}
