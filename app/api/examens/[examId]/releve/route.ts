import { prisma } from "@/lib/db";
import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";

export async function GET(req: Request, { params }: { params: { examId: string } }) {
    try {
        const { userId: clerkId } = auth();
        if (!clerkId) {
            return NextResponse.json({ error: "Utilisateur non authentifié" }, { status: 401 });
        }

        console.log("📌 Utilisateur connecté (Clerk ID) :", clerkId);

        // 🔍 Trouver l'ID interne de l'utilisateur
        const user = await prisma.user.findUnique({
            where: { clerkId },
            select: { id: true },
        });

        if (!user) {
            return NextResponse.json({ error: "Utilisateur introuvable" }, { status: 404 });
        }

        const userId = user.id;

        // 🔍 Récupérer toutes les évaluations passées par l'utilisateur pour cet examen
        const userEvaluations = await prisma.userEvaluation.findMany({
            where: { userId, examenId: params.examId },
            select: {
                evaluation: { select: { nom: true } },
                score: true,
                status: true,
                commentaire: true, // 🔥 Ajout du commentaire général
            },
        });

        if (userEvaluations.length === 0) {
            return NextResponse.json({ error: "Aucune évaluation trouvée pour cet examen." }, { status: 404 });
        }

        // 🔢 Calcul de la moyenne et du pourcentage de réussite
        const totalEvaluations = userEvaluations.length;
        const totalScore = userEvaluations.reduce((acc, evalData) => acc + (evalData.score || 0), 0);
        const moyenne = totalScore / totalEvaluations;

        // 🎯 Pourcentage de réussite (nombre de validations réussies)
        const evaluationsValidees = userEvaluations.filter(evalData => evalData.status === "VALIDE").length;
        const tauxReussite = Math.round((evaluationsValidees / totalEvaluations) * 100);

        // 🎖️ Déterminer la mention
        let mention = "Non classé";
        if (moyenne >= 16) mention = "🌟 Très bien";
        else if (moyenne >= 14) mention = "✨ Bien";
        else if (moyenne >= 12) mention = "✅ Assez bien";
        else if (moyenne >= 10) mention = "⚠️ Passable";
        else mention = "❌ Insuffisant";

        // 📊 Formatage des données pour le graphique
        const graphData = userEvaluations.map(evalData => ({
            label: evalData.evaluation.nom,
            score: evalData.score || 0,
        }));

        // 🔥 Préparer la réponse
        const result = {
            evaluations: userEvaluations,
            moyenne: moyenne.toFixed(2),
            tauxReussite,
            mention,
            commentaireGlobal: userEvaluations[0]?.commentaire || "Aucun commentaire",
            graphData,
        };

        console.log("✅ Résumé de l'examen :", result);
        return NextResponse.json(result);
    } catch (error) {
        console.error("❌ Erreur lors de la récupération des notes :", error);
        return NextResponse.json({ error: "Erreur interne" }, { status: 500 });
    }
}
