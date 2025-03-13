"use client";

import Link from "next/link";
import { useState, useEffect } from "react";

interface Evaluation {
  id: string;
  status: string;
  user: { firstName: string; lastName: string };
  evaluation: {
    id: string;
    nom: string;
    matiere: { nom: string };
  };
}

const AdminCorrectionsPage = () => {
  const [evaluations, setEvaluations] = useState<Evaluation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedStatuses, setSelectedStatuses] = useState<string[]>(["EN_ATTENTE", "EN_COURS", "VALIDE"]);

  useEffect(() => {
    const fetchEvaluations = async () => {
      try {
        const queryParams = selectedStatuses.map(status => `status=${status}`).join('&');
        const response = await fetch(`/api/admin/corrections?${queryParams}`);
        if (!response.ok) throw new Error("Erreur lors de la récupération.");
        const data = await response.json();
        setEvaluations(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error(error);
        alert("Erreur lors du chargement.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchEvaluations();
  }, [selectedStatuses]);

  const handleStatusChange = (status: string) => {
    setSelectedStatuses(prev =>
      prev.includes(status)
        ? prev.filter(s => s !== status)
        : [...prev, status]
    );
  };

  if (isLoading) {
    return <p className="text-center">Chargement...</p>;
  }

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-2xl font-bold">📌 Correction des Évaluations</h1>

      <div className="my-4">
        <label className="block text-sm font-medium text-gray-700">Filtrer par statut :</label>
        <div className="mt-2 flex space-x-4">
          {["EN_ATTENTE", "EN_COURS", "VALIDE"].map(status => (
            <button
              key={status}
              onClick={() => handleStatusChange(status)}
              className={`px-4 py-2 rounded-full transition duration-300 text-sm font-medium ${
                selectedStatuses.includes(status)
                  ? "bg-blue-500 text-white"
                  : "bg-gray-200 text-gray-800 hover:bg-blue-100"
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {evaluations.length === 0 ? (
        <p className="text-center text-gray-500">Aucune évaluation correspondante.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {evaluations.map((evaluation) => (
            <Link key={evaluation.id} href={`/scoolgui/admin/corrections/${evaluation.id}`}>
              <div className="border p-4 rounded-lg shadow hover:bg-gray-100 cursor-pointer">
                <h2 className="text-lg font-semibold">{evaluation.evaluation.nom}</h2>
                <p className="text-gray-500">
                  👤 {evaluation.user.firstName} {evaluation.user.lastName}
                </p>
                <p className="text-gray-500">📚 {evaluation.evaluation.matiere.nom}</p>
                <p className="text-gray-500">📌 Statut : {evaluation.status}</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminCorrectionsPage;
