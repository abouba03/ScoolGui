"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import RankingInfoModal from "./_components/RankingInfoModal";
import { useRouter } from "next/navigation";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface UserRanking {
  id: string;
  rank: number;
  name: string;
  class: string;
  avatar: string;
  averageScore: string;
  bestScore: string;
  examsCompleted: number;
  quizzesCompleted?: number;
  totalCompleted: number;
}

const RankingPage = () => {
  const [ranking, setRanking] = useState<UserRanking[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<UserRanking | null>(null);
  const [selectedClass, setSelectedClass] = useState<string>("Général");
  const [classes, setClasses] = useState<string[]>([]);
  const [typeFilter, setTypeFilter] = useState<"all" | "exam" | "quiz">("all");

  const router = useRouter();

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/ranking?type=${typeFilter}`);
        const data: UserRanking[] = await res.json();
        setRanking(data);

        const uniqueClasses = Array.from(new Set(data.map((u) => u.class))).filter((cls) => cls !== "inconnu");
        setClasses(["Général", ...uniqueClasses]);

        const me = data.find((u) => u.name === "Mon Nom"); // 🔁 à adapter
        if (me) setCurrentUser(me);
      } catch (error) {
        console.error("Erreur lors du chargement du classement :", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [typeFilter]);

  const filteredRanking =
    selectedClass === "Général"
      ? ranking
      : ranking.filter((user) => user.class === selectedClass);

  if (loading) {
    return (
      <div className="p-6 space-y-4">
        <Skeleton className="h-10 w-1/2" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-[400px] w-full" />
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="container mx-auto p-6 space-y-6"
    >
      <div className="text-center space-y-2">
        <h1 className="text-4xl font-bold tracking-tight text-foreground">🏆 Classement des élèves</h1>
        <div className="flex justify-center">
            <RankingInfoModal />
        </div>
        <p className="text-muted-foreground text-sm">
          Total en {selectedClass} : {filteredRanking.length}
        </p>
      </div>

      {/* Filtres */}
      <div className="flex flex-wrap justify-center gap-4 mt-4">
        <Select value={typeFilter} onValueChange={(val) => setTypeFilter(val as "all" | "exam" | "quiz")}>
          <SelectTrigger className="w-64 bg-card border-border shadow-sm">
            <SelectValue placeholder="Type de classement" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">🎯 Tous (Examens + Quiz)</SelectItem>
            <SelectItem value="exam">🧪 Examens uniquement</SelectItem>
            <SelectItem value="quiz">📝 Quiz uniquement</SelectItem>
          </SelectContent>
        </Select>

        <Select value={selectedClass} onValueChange={setSelectedClass}>
          <SelectTrigger className="w-64 bg-card border-border shadow-sm">
            <SelectValue placeholder="Choisir une classe" />
          </SelectTrigger>
          <SelectContent>
            {classes.map((cls) => (
              <SelectItem key={cls} value={cls}>
                {cls}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Position de l'utilisateur */}
      {currentUser && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          className="bg-muted p-4 rounded-md text-center border shadow-md"
        >
          <h2 className="text-lg font-semibold text-foreground">📌 Votre position</h2>
          <p className="text-muted-foreground">
            Classé <span className="text-primary font-medium">#{currentUser.rank}</span> en{" "}
            <span className="font-medium">{currentUser.class}</span>
          </p>
        </motion.div>
      )}

      {/* Tableau */}
      <div className="overflow-x-auto">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>🏅</TableHead>
                <TableHead>Élève</TableHead>
                <TableHead>Classe</TableHead>
                <TableHead>Moyenne</TableHead>
                <TableHead>Score max</TableHead>
                <TableHead>Épreuves</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredRanking.slice(0, 10).map((student) => (
                <motion.tr
                  key={student.id}
                  className="transition hover:bg-muted/40"
                  whileHover={{ scale: 1.01 }}
                >
                  <TableCell>
                    {student.rank === 1 ? "🥇" : student.rank === 2 ? "🥈" : student.rank === 3 ? "🥉" : `#${student.rank}`}
                  </TableCell>
                  <TableCell>
                    <Link
                      href={`/scoolgui/profile/${student.id}`}
                      className="text-blue-600 dark:text-blue-400 hover:underline"
                    >
                      {student.name}
                    </Link>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{student.class}</Badge>
                  </TableCell>
                  <TableCell className="text-blue-600 font-medium">{student.averageScore}</TableCell>
                  <TableCell className="text-green-600 font-medium">{student.bestScore}</TableCell>
                  <TableCell>{student.totalCompleted}</TableCell>
                </motion.tr>
              ))}

              {currentUser && !filteredRanking.slice(0, 10).some((u) => u.id === currentUser.id) && (
                <>
                  <TableRow>
                    <TableCell colSpan={6} className="text-center text-muted-foreground">
                      ...
                    </TableCell>
                  </TableRow>
                  <TableRow className="bg-yellow-50 dark:bg-yellow-900/20">
                    <TableCell>#{currentUser.rank}</TableCell>
                    <TableCell>
                      <Button
                        variant="link"
                        className="p-0 font-medium text-primary hover:underline"
                        onClick={() => router.push(`/scoolgui/profile/${currentUser.id}`)}
                      >
                        {currentUser.name}
                      </Button>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{currentUser.class}</Badge>
                    </TableCell>
                    <TableCell className="text-blue-600 font-medium">{currentUser.averageScore}</TableCell>
                    <TableCell className="text-green-600 font-medium">{currentUser.bestScore}</TableCell>
                    <TableCell>{currentUser.totalCompleted}</TableCell>
                  </TableRow>
                </>
              )}
            </TableBody>
          </Table>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default RankingPage;
