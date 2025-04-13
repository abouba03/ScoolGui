// C:\Users\aboub\OneDrive\Desktop\ScoolGui\app\api\ranking\route.ts
import { prisma } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
    try {
        const leaderboard = await prisma.userEvaluation.findMany({
            where: { score: { not: null } },
            include: {
                user: {
                    select: {
                        id: true, // ✅ Ajout de l'id
                        firstName: true,
                        lastName: true,
                        academicLevel: true,
                        image: true,
                    },
                },
            },
        });

        type UserScoreData = {
            id: string;
            name: string;
            class: string;
            avatar: string;
            scores: number[];
        };

        const userScores: Record<string, UserScoreData> = {};

        leaderboard.forEach((entry) => {
            const user = entry.user;
            if (!userScores[user.id]) {
                userScores[user.id] = {
                    id: user.id,
                    name: `${user.firstName ?? "Inconnu"} ${user.lastName ?? ""}`,
                    class: user.academicLevel || "Inconnu",
                    avatar: user.image || "/default-avatar.png",
                    scores: [],
                };
            }
            if (entry.score !== null) {
                userScores[user.id].scores.push(entry.score);
            }
        });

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
            .sort((a, b) => parseFloat(b.averageScore) - parseFloat(a.averageScore))
            .map((user, index) => ({ rank: index + 1, ...user }));

        return NextResponse.json(ranking);
    } catch (error) {
        console.error("❌ Erreur API Classement :", error);
        return NextResponse.json({ error: "Erreur interne" }, { status: 500 });
    }
}
