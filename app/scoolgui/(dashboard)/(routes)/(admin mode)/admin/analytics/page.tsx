"use client";

import { useEffect, useState } from "react";
import { Bar, Pie, Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  LineElement,
  PointElement,
} from "chart.js";

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Title, Tooltip, Legend, LineElement, PointElement);

// ✅ Interface pour les données d'analytics
interface ExamAnalytics {
  totalExams: number;
  totalFreeExams: number;
  totalPaidExams: number;
  totalPurchases: number;
  totalRevenue: number;
  examTypeDistribution: { type: string; count: number }[];
  mostActiveClasses: { classe: string; totalExamsTaken: number }[];
  mostPopularExams: { nom: string; totalPurchases: number }[];
  examRegistrationsByMonth: { month: string; count: number }[];
}

const AdminAnalyticsPage = () => {
  const [analytics, setAnalytics] = useState<ExamAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const res = await fetch("/api/analytics/examens");
        if (!res.ok) throw new Error("Erreur de chargement des données");
        const data: ExamAnalytics = await res.json();
        setAnalytics(data);
      } catch (error) {
        console.error("Erreur lors du chargement des analytics :", error);
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  if (loading) return <p className="pt-3 text-center text-gray/10">Chargement des données...</p>;
  if (!analytics) return <p className="pt-3 text-center text-red-500">Erreur de chargement.</p>;

  // ✅ Utilisation de valeurs par défaut pour éviter les erreurs de `map()`
  const examPricingData = {
    labels: ["Gratuits", "Payants"],
    datasets: [
      {
        data: [analytics?.totalFreeExams ?? 0, analytics?.totalPaidExams ?? 0],
        backgroundColor: ["#d1d5db", "#374151"],
      },
    ],
  };

  const examTypeData = {
    labels: analytics?.examTypeDistribution?.map((type) => type.type) ?? [],
    datasets: [
      {
        data: analytics?.examTypeDistribution?.map((type) => type.count) ?? [],
        backgroundColor: ["#6b7280", "#4b5563", "#9ca3af", "#1f2937"],
      },
    ],
  };

  const activeClassesData = {
    labels: analytics?.mostActiveClasses?.map((classe) => classe.classe) ?? [],
    datasets: [
      {
        label: "Examens passés",
        data: analytics?.mostActiveClasses?.map((classe) => classe.totalExamsTaken) ?? [],
        backgroundColor: "#6b7280",
      },
    ],
  };

  const examPopularityData = {
    labels: analytics?.mostPopularExams?.map((exam) => exam.nom) ?? [],
    datasets: [
      {
        label: "Inscriptions",
        data: analytics?.mostPopularExams?.map((exam) => exam.totalPurchases) ?? [],
        backgroundColor: "#4b5563",
      },
    ],
  };

  const registrationTrendsData = {
    labels: analytics?.examRegistrationsByMonth?.map((data) => data.month) ?? [],
    datasets: [
      {
        label: "Inscriptions mensuelles",
        data: analytics?.examRegistrationsByMonth?.map((data) => data.count) ?? [],
        borderColor: "#1f2937",
        backgroundColor: "rgba(31, 41, 55, 0.2)",
        fill: true,
      },
    ],
  };

  return (
    <div className="container mx-auto p-4 sm:p-6">
      <h1 className="text-xl sm:text-2xl font-bold text-center mb-6 text-gray/10">📊 Statistiques des Examens</h1>

      {/* Cartes d'infos principales */}
      <div className="grid grid-cols-2 gap-4 sm:gap-6 sm:grid-cols-4">
        <div className="bg-primary/10 p-3 sm:p-4 rounded-lg shadow text-center">
          <h2 className="text-sm sm:text-md text-gray/10">Examens</h2>
          <p className="text-lg sm:text-xl font-semibold text-gray/10">{analytics?.totalExams ?? 0}</p>
        </div>

        <div className="bg-primary/10 p-3 sm:p-4 rounded-lg shadow text-center">
          <h2 className="text-sm sm:text-md text-gray/10">Inscriptions</h2>
          <p className="text-lg sm:text-xl font-semibold text-gray/10">{analytics?.totalPurchases ?? 0}</p>
        </div>

        <div className="bg-primary/10 p-3 sm:p-4 rounded-lg shadow text-center">
          <h2 className="text-sm sm:text-md text-gray/10">Revenus 💰</h2>
          <p className="text-lg sm:text-xl font-semibold text-gray/10">{analytics?.totalRevenue ?? 0} GNF</p>
        </div>

        <div className="bg-primary/10 p-3 sm:p-4 rounded-lg shadow text-center">
          <h2 className="text-sm sm:text-md text-gray/10">Taux d&apos;Inscriptions (%)</h2>
          <p className="text-lg sm:text-xl font-semibold text-gray/10">
            {analytics?.totalExams ? ((analytics?.totalPurchases / analytics?.totalExams) * 100).toFixed(2) : 0}%
          </p>
        </div>
      </div>

      {/* Graphiques */}
      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-6 text-gray/10">
        <div className="bg-primary/10 p-4 sm:p-6 rounded-lg shadow">
          <h2 className="text-md sm:text-lg text-center mb-4">Répartition des Examens</h2>
          <div style={{ height: "300px" }}> {/* Ajout d'une hauteur fixe */}
            <Pie data={examPricingData} options={{ responsive: true, maintainAspectRatio: false }} />
          </div>
        </div>

        <div className="bg-primary/10 p-4 sm:p-6 rounded-lg shadow text-gray/10">
          <h2 className="text-md sm:text-lg text-center mb-4">Examens les Plus Populaires</h2>
          <div style={{ height: "300px" }}> {/* Ajout d'une hauteur fixe */}
            <Bar data={examPopularityData} options={{ responsive: true, maintainAspectRatio: false }} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminAnalyticsPage;