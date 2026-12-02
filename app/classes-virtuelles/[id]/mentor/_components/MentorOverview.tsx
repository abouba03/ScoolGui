"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowUpRight, BookOpen, FileText, GraduationCap, Loader2, MessageCircle, Plus, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { MentorSource } from "@/lib/mentor-sources";

interface Conversation {
  id: string;
  title: string;
  updatedAt: Date;
}

interface MentorOverviewProps {
  classroomId: string;
  classroomName: string;
  resources: MentorSource[];
  conversations: Conversation[];
}

const resourceLabels: Record<MentorSource["type"], string> = {
  cours: "Cours et leçons",
  exercice: "Exercices",
  devoir: "Devoirs",
  challenge: "Challenges",
};

const resourceIcons: Record<MentorSource["type"], typeof BookOpen> = {
  cours: BookOpen,
  exercice: FileText,
  devoir: GraduationCap,
  challenge: Sparkles,
};

function isChapter(resource: MentorSource) {
  return resource.id.startsWith("chapitre:");
}

export default function MentorOverview({
  classroomId,
  classroomName,
  resources,
  conversations,
}: MentorOverviewProps) {
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const baseUrl = `/api/virtual-classrooms/${classroomId}/mentor/conversations`;

  async function createConversation() {
    setCreating(true);
    setError(null);
    try {
      const response = await fetch(baseUrl, { method: "POST" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Impossible de créer une discussion.");
      router.push(`/classes-virtuelles/${classroomId}/mentor/discussions/${data.conversation.id}`);
    } catch (createError) {
      setError(createError instanceof Error ? createError.message : "Impossible de créer une discussion.");
      setCreating(false);
    }
  }

  const resourcesByType = (type: MentorSource["type"]) =>
    resources.filter((resource) => resource.type === type);

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8 px-3 py-5 sm:px-6 sm:py-8">
      <header className="overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600 p-6 text-white shadow-lg sm:p-9">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-3xl">
            <div className="flex items-center gap-2 text-sm font-semibold text-indigo-100">
              <Sparkles className="h-4 w-4" />
              Mentor IA · {classroomName}
            </div>
            <h1 className="mt-3 text-3xl font-black sm:text-4xl">Votre espace d’apprentissage</h1>
            <p className="mt-3 text-sm leading-6 text-indigo-100 sm:text-base">
              Parcourez les ressources de la classe, retrouvez vos discussions et échangez avec le Mentor sur vos cours, exercices et devoirs.
            </p>
          </div>
          <Button
            type="button"
            onClick={() => void createConversation()}
            disabled={creating}
            className="shrink-0 rounded-xl bg-white text-indigo-700 hover:bg-indigo-50"
          >
            {creating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Plus className="mr-2 h-4 w-4" />}
            Nouvelle discussion
          </Button>
        </div>
      </header>

      {error && (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">
          {error}
        </p>
      )}

      <section aria-labelledby="mentor-resources-heading">
        <div className="mb-4 flex items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-300">Contenu de la classe</p>
            <h2 id="mentor-resources-heading" className="mt-1 text-2xl font-black text-slate-900 dark:text-white">Ressources disponibles</h2>
          </div>
          <span className="text-sm text-slate-500">{resources.length} éléments</span>
        </div>
        {resources.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500 dark:border-zinc-700">
            Aucune ressource publiée ou disponible pour le moment.
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {(["cours", "exercice", "devoir", "challenge"] as const).map((type) => {
              const items = resourcesByType(type);
              if (items.length === 0) return null;
              const Icon = resourceIcons[type];
              return (
                <section key={type} className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white/80 shadow-sm dark:border-zinc-800 dark:bg-zinc-950/60">
                  <header className="flex items-center justify-between border-b border-slate-100 px-4 py-3 dark:border-zinc-800">
                    <h3 className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                      <Icon className="h-4 w-4 text-indigo-500" />
                      {resourceLabels[type]}
                    </h3>
                    <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-semibold text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300">{items.length}</span>
                  </header>
                  <div className="divide-y divide-slate-100 dark:divide-zinc-800">
                    {items.map((resource) => (
                      <article key={resource.id} className="p-4">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <h4 className="font-semibold text-slate-900 dark:text-white">{resource.title}</h4>
                            {isChapter(resource) && (
                              <span className="mt-1 inline-block rounded bg-violet-50 px-1.5 py-0.5 text-[10px] font-semibold text-violet-700 dark:bg-violet-950/50 dark:text-violet-300">Leçon</span>
                            )}
                          </div>
                          <Link
                            href={resource.href}
                            aria-label={`Ouvrir ${resource.title}`}
                            className="shrink-0 rounded-lg p-2 text-indigo-600 transition hover:bg-indigo-50 dark:text-indigo-300 dark:hover:bg-indigo-950/50"
                          >
                            <ArrowUpRight className="h-4 w-4" />
                          </Link>
                        </div>
                        {resource.excerpt && (
                          <p className="mt-2 line-clamp-4 whitespace-pre-line text-sm leading-5 text-slate-600 dark:text-slate-300">
                            {resource.excerpt}
                          </p>
                        )}
                        <Link href={resource.href} className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-indigo-700 hover:underline dark:text-indigo-300">
                          Accéder à la ressource <ArrowUpRight className="h-3 w-3" />
                        </Link>
                      </article>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </section>

      <section aria-labelledby="mentor-conversations-heading" className="rounded-2xl border border-slate-200/80 bg-white/80 p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-950/60 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-300">Votre historique</p>
            <h2 id="mentor-conversations-heading" className="mt-1 text-xl font-black text-slate-900 dark:text-white">Discussions avec le Mentor</h2>
          </div>
          <Link href={`/classes-virtuelles/${classroomId}/mentor/plan`} className="text-sm font-semibold text-indigo-700 hover:underline dark:text-indigo-300">
            Voir mon plan d’étude
          </Link>
        </div>
        {conversations.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-slate-300 px-4 py-7 text-center dark:border-zinc-700">
            <MessageCircle className="mx-auto h-6 w-6 text-slate-400" />
            <p className="mt-2 text-sm text-slate-500">Vos discussions enregistrées apparaîtront ici.</p>
          </div>
        ) : (
          <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {conversations.map((conversation) => (
              <Link
                key={conversation.id}
                href={`/classes-virtuelles/${classroomId}/mentor/discussions/${conversation.id}`}
                className="flex items-center gap-3 rounded-xl border border-slate-200 p-3 transition hover:border-indigo-300 hover:bg-indigo-50/60 dark:border-zinc-800 dark:hover:border-indigo-800 dark:hover:bg-indigo-950/20"
              >
                <MessageCircle className="h-4 w-4 shrink-0 text-indigo-500" />
                <span className="min-w-0 flex-1 truncate text-sm font-semibold text-slate-800 dark:text-slate-100">{conversation.title}</span>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-400" />
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
