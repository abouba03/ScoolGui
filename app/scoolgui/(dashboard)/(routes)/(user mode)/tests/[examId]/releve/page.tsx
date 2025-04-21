"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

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
  commentaireGlobal?: string;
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

  if (isLoading)
    return <p className="pt-3 text-center text-muted-foreground">⏳ Chargement des notes...</p>;
  if (!data)
    return <p className="text-center text-destructive">❌ Aucune note trouvée.</p>;

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-2">
      <h1 className="text-3xl font-bold text-center text-primary">
        Ton relevé de notes
      </h1>

      {/* Résumé de l'examen */}
      <div className="bg-card p-6 rounded-lg shadow flex flex-col items-center gap-2 text-center">
        <h2 className="text-xl font-semibold text-foreground">
          Résumé de l&apos;examen
        </h2>
        <p className="text-lg">
          Moyenne : <span className="font-bold text-blue-600">{data.moyenne}/20</span>
        </p>
        <p className="text-lg">
          Tu as completé {" "} <span className="font-bold text-green-600">{data.tauxReussite}%</span> de cet examen
        </p>
        <div className="flex items-center gap-2 mt-2">
          <span className="font-medium">Mention :</span>
          <Badge
            variant="secondary"
            className={`rounded-full px-3 py-1 text-sm ${
              data.tauxReussite >= 50
                ? "bg-green-600 text-white"
                : "bg-red-600 text-white"
            }`}
          >
            {data.mention}
          </Badge>
        </div>
      </div>

      {/* Commentaire global */}
      <div className="bg-muted p-6 rounded-lg shadow">
        <h3 className="text-lg font-semibold text-foreground mb-2">
          💬 Commentaire du professeur
        </h3>
        <p className="text-muted-foreground italic">
          &quot;{data.commentaireGlobal || "Aucun commentaire"}&quot;
        </p>
      </div>

      {/* Tableau des notes */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm border border-border rounded-md overflow-hidden">
          <thead className="bg-secondary text-muted-foreground">
            <tr>
              <th className="px-4 py-2 text-left">📄 Évaluation</th>
              <th className="px-4 py-2 text-center">📝 Note</th>
              <th className="px-4 py-2 text-center">📌 Statut</th>
            </tr>
          </thead>
          <tbody>
            {data.evaluations.map((note, index) => (
              <tr key={index} className="border-t border-border hover:bg-accent/40 transition">
                <td className="px-4 py-3">{note.evaluation.nom}</td>
                <td className="px-4 py-3 text-center">
                  {note.score !== undefined ? note.score : "—"}
                </td>
                <td className="px-4 py-3 text-center">
                  <Badge
                    variant="secondary"
                    className={
                      note.status === "VALIDE"
                        ? "bg-green-600 text-white"
                        : note.status === "EN_COURS"
                        ? "bg-yellow-500 text-white"
                        : "bg-gray-400 text-white"
                    }
                  >
                    {note.status === "VALIDE"
                      ? "Validé"
                      : note.status === "EN_COURS"
                      ? "En cours"
                      : "En attente"}
                  </Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Bouton retour */}
      <div className="text-center mt-6">
        <Link href={`/scoolgui/tests/${examId}`}>
          <Button className="rounded-full px-6 text-sm">
            Retour à la page d&apos;examen
          </Button>
        </Link>
      </div>
    </div>
  );
};

export default ReleveNotesPage;
