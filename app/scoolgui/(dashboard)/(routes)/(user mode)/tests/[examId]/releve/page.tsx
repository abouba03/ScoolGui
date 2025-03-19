"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

interface UserEvaluation {
    evaluation: { nom: string };
    score?: number;
    status: "EN_ATTENTE" | "EN_COURS" | "VALIDE";
}

interface ReleveData {
    evaluations: UserEvaluation[];
    moyenne: string;
    tauxReussite: number;
    mention: string;
}

interface ReleveData {
    evaluations: UserEvaluation[];
    moyenne: string;
    tauxReussite: number;
    mention: string;
    commentaireGlobal?: string; // ✅ Ajout de cette ligne
}

const ReleveNotesPage = () => {
    const { examId } = useParams();
    const router = useRouter();
    const [data, setData] = useState<ReleveData | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (!examId) return;

        const fetchReleve = async () => {
            try {
                const response = await fetch(`/api/examens/${examId}/releve`);
                if (!response.ok) throw new Error("Erreur lors de la récupération des notes.");

                const result = await response.json();
                console.log("📌 Relevé de notes reçu :", result);
                setData(result);
            } catch (error) {
                console.error("❌ Erreur lors du chargement des notes :", error);
                alert("Erreur lors du chargement des notes.");
            } finally {
                setIsLoading(false);
            }
        };

        fetchReleve();
    }, [examId]);

    if (isLoading) return <p className="pt-3 text-center text-gray-500">⏳ Chargement des notes...</p>;
    if (!data) return <p className="text-center text-red-500">❌ Aucune note trouvée.</p>;

    return (
        <div className="container mx-auto p-6">

            <h1 className="text-3xl font-bold text-center text-blue/10">📊 Relevé de notes</h1>

            {/* Résumé de l'examen */}
            <div className="mt-6 p-6 rounded-lg bg-secondary shadow-md text-center">
                <h2 className="text-xl font-semibold text-gray/10">📌 Résumé de l examen</h2>
                <p className="text-lg mt-2">📊 Moyenne : <strong className="text-blue-600">{data.moyenne} / 20</strong></p>
                <p className="text-lg">🎯 Taux de réussite : <strong className="text-green-600">{data.tauxReussite}%</strong></p>
                <p className={`text-lg mt-2 font-semibold ${data.tauxReussite >= 50 ? "text-green-600" : "text-red-600"}`}>
                    🏆 Mention : <strong>{data.mention}</strong>
                </p>
            </div>

            {/* 💬 Commentaire global du professeur */}
            <div className="mt-6 p-6 bg-secondary rounded-lg shadow-md">
                <h2 className="text-xl font-semibold text-gray/10">💬 Commentaire du professeur</h2>
                <p className="mt-2 text-gray-400 italic">&quot;{data.commentaireGlobal}&quot;</p>
            </div>


            {/* Tableau des notes */}
            <table className="mt-6 w-full border-collapse border border-secondary">
                <thead>
                    <tr className="bg-secondary">
                        <th className="border border-gray-300 px-4 py-2">📄 Évaluation</th>
                        <th className="border border-gray-300 px-4 py-2">📝 Note</th>
                        <th className="border border-gray-300 px-4 py-2">📌 Statut</th>
                    </tr>
                </thead>
                <tbody>
                    {data.evaluations.map((note, index) => (
                        <tr key={index} className="border border-gray-300">
                            <td className="border px-4 py-2">{note.evaluation.nom}</td>
                            <td className="border px-4 py-2 text-center">{note.score ?? "Non noté"}</td>
                            <td className={`border px-4 py-2 text-center ${note.status === "VALIDE" ? "text-green-600" : "text-yellow-600"}`}>
                                {note.status === "VALIDE" ? "✅ Validé" : "⏳ En attente"}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>

            <div className="text-center mt-6">
                <Link href={`/scoolgui/tests/${examId}`}>
                    <button className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 shadow-md">
                        🔙 Retour à l examen
                    </button>
                </Link>
            </div>
        </div>
    );
};

export default ReleveNotesPage;
