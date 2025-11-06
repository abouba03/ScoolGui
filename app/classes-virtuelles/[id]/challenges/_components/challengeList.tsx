"use client";

import { useState } from "react";
import Link from "next/link";
import { Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
// Note: removed inline ChallengeModal usage to restore default navigation behavior
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogClose } from "@/components/ui/dialog";

interface Challenge {
    id: string;
    title: string;
    description: string;
    icon?: React.ReactNode;
    reward?: string;
}

interface Attempt {
    challengeId: string;
}

interface ChallengeListProps {
    challenges: Challenge[];
    attempts: Attempt[];
    classroomId: string;
}

export default function ChallengeList({
    challenges,
    attempts,
    classroomId,
}: ChallengeListProps) {
    const [open, setOpen] = useState(false);

    // Filtrer les challenges à faire
    const challengesToDo = challenges
        .filter((challenge: Challenge) => !attempts?.some((a: Attempt) => a.challengeId === challenge.id))
        .slice(0, 3);

    return (
        <div>
            {challengesToDo.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 bg-muted/30 rounded-xl border border-dashed shadow-sm">
                    <Trophy className="h-12 w-12 text-muted-foreground mb-4" />
                    <div className="text-lg font-semibold mb-2">Aucun challenge à faire</div>
                    <p className="text-sm text-muted-foreground mb-4">
                        Vous avez terminé tous les challenges de cette classe !
                    </p>
                </div>
            ) : (
                <div className="space-y-4">
                    {challengesToDo.map((challenge: Challenge) => (
                        <Link
                            key={challenge.id}
                            href={`/classes-virtuelles/${classroomId}/challenges/${challenge.id}`}
                            className="block group transition hover:shadow-xl hover:-translate-y-1 duration-200"
                        >
                            <div className="p-5 bg-gradient-to-br from-muted/40 to-background rounded-2xl border border-border cursor-pointer flex flex-col gap-2 shadow-sm group-hover:border-primary/40">
                                <div className="flex items-start gap-4">
                                    <Trophy className="h-14 w-14 " />
                                    <div className="flex-grow">
                                        <div className="flex items-center justify-between gap-2 mb-1">
                                            <h3 className="font-semibold text-lg group-hover:text-primary transition">{challenge.title}</h3>
                                                                                        <div>
                                                                                            <Button
                                                                                                size="sm"
                                                                                                variant="outline"
                                                                                                aria-label={`Commencer le challenge ${challenge.title}`}
                                                                                            >
                                                                                                Commencer
                                                                                            </Button>
                                                                                        </div>
                                        </div>
                                        <p className="text-sm text-muted-foreground mb-2 line-clamp-2">{challenge.description}</p>
                                        <div className="flex items-center gap-2 mt-2">
                                            <span className="inline-block h-5 w-5 text-primary text-lg">🏅</span>
                                            <span className="text-sm font-medium">{challenge.reward}</span>
                                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-gray-200 text-gray-700 text-xs font-semibold shadow">
                                                ⏳ À faire
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </Link>
                    ))}
                    {/* Bouton en bas à droite */}
                    <div className="flex justify-end mb-4">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setOpen(true)}
                        >
                            Voir tous les challenges
                        </Button>
                    </div>
                </div>
            )}

            {/* Modal avec tous les challenges */}
            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent className="max-w-2xl w-full p-0 overflow-hidden shadow-2xl border-0">
                    <DialogHeader className=" bg-muted/40 px-8 py-6">
                        <DialogTitle className="  text-2xl flex items-center justify-center gap-3">
                            <Trophy className="h-8 w-8 text-green-600 drop-shadow" />
                            Tous les challenges de la classe
                        </DialogTitle>
                    </DialogHeader>
                    <div className="bg-background px-6 py-2 max-h-[70vh] overflow-y-auto" aria-label="Liste des challenges">
                        {challenges.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-12">
                                <Trophy className="h-12 w-12 text-muted-foreground mb-4" />
                                <div className="text-lg font-semibold mb-2">Aucun challenge disponible</div>
                                <p className="text-sm text-muted-foreground mb-4">
                                    Il n'y a pas encore de challenge pour cette classe.
                                </p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                {challenges.map((challenge: Challenge) => {
                                    const isDone = attempts?.some((a: Attempt) => a.challengeId === challenge.id);
                                    return (
                                        <Link
                                            key={challenge.id}
                                            href={`/classes-virtuelles/${classroomId}/challenges/${challenge.id}`}
                                            className="block group"
                                            onClick={() => setOpen(false)}
                                            aria-label={`Ouvrir le challenge ${challenge.title}`}
                                        >
                                                                                        <div
                                                                                                className={`rounded-xl border shadow-md p-5 h-full flex flex-col justify-between transition group-hover:scale-[1.03] group-hover:border-primary/60 bg-gradient-to-br from-muted/40 to-background
                                                ${isDone ? "opacity-80" : "opacity-100"}
                                            `}
                                                                                                role="article"
                                                                                                aria-current={isDone ? "true" : "false"}
                                                                                        >
                                                <div className="flex items-center gap-3 mb-2">
                                                    <Trophy className="text-primary" />
                                                    <div className="font-semibold text-base truncate">{challenge.title}</div>
                                                </div>
                                                <div className="text-xs text-muted-foreground mb-3 line-clamp-2">{challenge.description}</div>
                                                <div className="flex items-center gap-2 mt-auto">
                                                    <span className="inline-block h-5 w-5 text-primary text-lg">🏅</span>
                                                    <span className="text-xs font-medium">{challenge.reward}</span>
                                                    {isDone ? (
                                                        <span className="ml-auto inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-green-100 text-green-700 text-xs font-semibold shadow animate-pulse">
                                                            ✅ Terminé
                                                        </span>
                                                    ) : (
                                                        <span className="ml-auto inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-gray-200 text-gray-700 text-xs font-semibold shadow">
                                                            ⏳ À faire
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </Link>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                    <div className="bg-muted/40 px-8 py-4 flex justify-end">
                        <DialogClose asChild>
                            <Button variant="ghost" className="text-primary font-semibold text-base">
                                Fermer
                            </Button>
                        </DialogClose>
                    </div>
                </DialogContent>
            </Dialog>
                        {/* Modal pour résoudre un challenge inline */}
                        {/* Inline challenge modal removed: clicking a card now navigates to the challenge page. */}
        </div>
    );
}