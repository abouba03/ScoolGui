//C:\Users\aboub\OneDrive\Desktop\ScoolGui\app\scoolgui\(dashboard)\(routes)\(admin mode)\admin\exams\page.tsx
"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { PlusCircle } from "lucide-react";
import { DataTable } from "./_components/data-table";
import { columns } from "./_components/columns";

interface Exam {
  id: string;
  nom: string;
  type: string;
  classe: string;
  prix: number | null;
  isFree: boolean;
}

export default function ExamenPage() {
  const [exams, setExams] = useState<Exam[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchExams = async () => {
      try {
        const response = await fetch("/api/examens");
        const data = await response.json();
        setExams(data);
      } catch (error) {
        console.error("Erreur lors du chargement des examens :", error);
      } finally {
        setLoading(false);
      }
    };

    fetchExams();
  }, []);

  if (loading) return <p className="pt-3 text-center text-primary">⏳ Chargement des examens...</p>;

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold text-gray/10">📚 Gestion des Examens</h1>
        <Link href="/scoolgui/admin/exams/create">
          <Button className="flex items-center gap-2 bg-blue-600 text-white">
            <PlusCircle className="w-5 h-5" />
            Ajouter un examen
          </Button>
        </Link>
      </div>

      <DataTable columns={columns} data={exams} />
    </div>
  );
}
