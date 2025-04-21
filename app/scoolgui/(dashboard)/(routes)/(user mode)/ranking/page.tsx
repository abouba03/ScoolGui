"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface UserRanking {
    id: string; // ✅ Ajout pour permettre la navigation vers le profil
    rank: number;
    name: string;
    class: string;
    avatar: string;
    averageScore: string;
    bestScore: string;
    examsCompleted: number;
}

const RankingPage = () => {
    const [ranking, setRanking] = useState<UserRanking[]>([]);
    const [loading, setLoading] = useState(true);
    const [currentUser, setCurrentUser] = useState<UserRanking | null>(null);
    const [selectedClass, setSelectedClass] = useState<string>("Général");
    const [classes, setClasses] = useState<string[]>([]);

    const router = useRouter();

    useEffect(() => {
        const fetchData = async () => {
            try {
                const res = await fetch("/api/ranking");
                const data: UserRanking[] = await res.json();
                setRanking(data);

                const uniqueClasses = Array.from(new Set(data.map((u) => u.class))).filter((cls) => cls !== "inconnu");
                setClasses(["Général", ...uniqueClasses]);

                const me = data.find((u) => u.name === "Mon Nom"); // À adapter selon l’authentification
                if (me) setCurrentUser(me);
            } catch (error) {
                console.error("Erreur lors du chargement du classement :", error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    const filteredRanking = selectedClass === "Général"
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
        <div className="container mx-auto p-6 space-y-6">
            <div className="text-center space-y-2">
                <h1 className="text-3xl font-semibold tracking-tight">🏆 Classement des élèves</h1>
                <p className="text-muted-foreground">Total élèves en {selectedClass} : {filteredRanking.length}</p>
            </div>

            <div className="flex justify-center">
                <Select value={selectedClass} onValueChange={setSelectedClass}>
                    <SelectTrigger className="w-64">
                        <SelectValue placeholder="Choisir une classe" />
                    </SelectTrigger>
                    <SelectContent>
                        {classes.map((cls) => (
                            <SelectItem key={cls} value={cls}>{cls}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            {currentUser && (
                <div className="bg-muted p-4 rounded-md text-center border">
                    <h2 className="text-lg font-medium">📌 Votre position</h2>
                    <p className="font-semibold">Classé #{currentUser.rank} en {currentUser.class}</p>
                </div>
            )}

            <div className="overflow-x-auto">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>🏅 Rang</TableHead>
                            <TableHead>Élève</TableHead>
                            <TableHead>Classe</TableHead>
                            <TableHead>Moyenne</TableHead>
                            <TableHead>Score max</TableHead>
                            <TableHead>Évaluations</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {filteredRanking.slice(0, 10).map((student) => (
                            <TableRow key={student.id}>
                                <TableCell>{student.rank === 1 ? "🥇" : student.rank === 2 ? "🥈" : student.rank === 3 ? "🥉" : `#${student.rank}`}</TableCell>
                                <TableCell>
                                    <Link href={`/scoolgui/profile/${student.id}`} className="text-blue-600 hover:underline">
                                        {student.name}
                                    </Link>
                                </TableCell>
                                <TableCell><Badge variant="outline">{student.class}</Badge></TableCell>
                                <TableCell className="text-blue-600 font-medium">{student.averageScore}</TableCell>
                                <TableCell className="text-green-600 font-medium">{student.bestScore}</TableCell>
                                <TableCell>{student.examsCompleted}</TableCell>
                            </TableRow>
                        ))}

                        {currentUser && !filteredRanking.slice(0, 10).some(u => u.id === currentUser.id) && (
                            <>
                                <TableRow><TableCell colSpan={6} className="text-center text-muted-foreground">...</TableCell></TableRow>
                                <TableRow className="bg-yellow-50">
                                    <TableCell>#{currentUser.rank}</TableCell>
                                    <TableCell>
                                        <Button
                                            variant="link"
                                            className="p-0 font-medium text-primary hover:underline"
                                            onClick={() => router.push(`/profile/${currentUser.id}`)}
                                        >
                                            {currentUser.name}
                                        </Button>
                                    </TableCell>
                                    <TableCell><Badge variant="outline">{currentUser.class}</Badge></TableCell>
                                    <TableCell className="text-blue-600 font-medium">{currentUser.averageScore}</TableCell>
                                    <TableCell className="text-green-600 font-medium">{currentUser.bestScore}</TableCell>
                                    <TableCell>{currentUser.examsCompleted}</TableCell>
                                </TableRow>
                            </>
                        )}
                    </TableBody>
                </Table>
            </div>

            {/* <div className="text-center">
                <Link href="/scoolgui/accueil">
                    <Button variant="outline">Retour à l’accueil</Button>
                </Link>
            </div> */}
        </div>
    );
};

export default RankingPage;
