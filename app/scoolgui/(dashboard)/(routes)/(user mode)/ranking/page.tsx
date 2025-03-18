"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface UserRanking {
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

    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await fetch("/api/ranking");
                const data: UserRanking[] = await response.json();
                setRanking(data);
                
                const uniqueClasses = Array.from(new Set(data.map(user => user.class))).filter(cls => cls !== "inconnu");
                setClasses(["Général", ...uniqueClasses]);
                
                const userRank = data.find(user => user.name === "Mon Nom");
                if (userRank) setCurrentUser(userRank);
            } catch (error) {
                console.error("Erreur lors du chargement du classement :", error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    if (loading) return <p className="pt-3 text-center text-primary">⏳ Chargement du classement...</p>;

    const filteredRanking = selectedClass === "Général" ? ranking : ranking.filter(user => user.class === selectedClass);

    return (
        <div className="container mx-auto p-6">
            <div className="bg-primary/10 p-4 rounded-lg shadow-md text-center">
                <h1 className="text-3xl font-bold text-blue/10">🏆 Classement des Élèves</h1>
                {/* <p className="text-lg text-gray-600">Total élèves classés : {ranking.length}</p> */}
                <p className="text-lg text-gray/10">Total élèves en {selectedClass} : {filteredRanking.length}</p>
            </div>

            <div className="mt-4 flex justify-center z-0">
                <Select value={selectedClass} onValueChange={setSelectedClass}>
                    <SelectTrigger className="w-64 z-auto">
                        <SelectValue placeholder="Sélectionner une classe" />
                    </SelectTrigger>
                    <SelectContent>
                        {classes.map((cls, index) => (
                            <SelectItem key={index} value={cls}>{cls}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            {currentUser && (
                <div className="mt-6 bg-blue-100 p-4 rounded-lg shadow-md text-center">
                    <h2 className="text-xl font-semibold text-blue-800">📌 Votre Position</h2>
                    <p className="text-lg font-bold">Vous êtes classé #{currentUser.rank} dans {currentUser.class}</p>
                </div>
            )}

            <div className="mt-6 overflow-x-auto">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>🏅 Rang</TableHead>
                            <TableHead>👤 Élève</TableHead>
                            <TableHead>🎓 Classe</TableHead>
                            <TableHead>📊 Moyenne</TableHead>
                            <TableHead>🎯 Score Max</TableHead>
                            <TableHead>📌 Evaluations Faits</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {filteredRanking.slice(0, 10).map((student, index) => (
                            <TableRow key={index} className="text-center">
                                <TableCell>{index + 1 === 1 ? "🥇" : index + 1 === 2 ? "🥈" : index + 1 === 3 ? "🥉" : `#${student.rank}`}</TableCell>
                                <TableCell>{student.name}</TableCell>
                                <TableCell>{student.class}</TableCell>
                                <TableCell className="text-blue-600">{student.averageScore}</TableCell>
                                <TableCell className="text-green-600">{student.bestScore}</TableCell>
                                <TableCell>{student.examsCompleted}</TableCell>
                            </TableRow>
                        ))}
                        {currentUser && filteredRanking.length > 10 && <TableRow><TableCell colSpan={6} className="text-center">...</TableCell></TableRow>}
                        {currentUser && (
                            <TableRow className="bg-yellow-100">
                                <TableCell>#{currentUser.rank}</TableCell>
                                <TableCell>{currentUser.name}</TableCell>
                                <TableCell>{currentUser.class}</TableCell>
                                <TableCell className="text-blue-600">{currentUser.averageScore}</TableCell>
                                <TableCell className="text-green-600">{currentUser.bestScore}</TableCell>
                                <TableCell>{currentUser.examsCompleted}</TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>

            <div className="text-center mt-6">
                <Link href="/scoolgui">
                    <button className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 shadow-md">
                        🔙 Retour à l&apos;accueil
                    </button>
                </Link>
            </div>
        </div>
    );
};

export default RankingPage;
