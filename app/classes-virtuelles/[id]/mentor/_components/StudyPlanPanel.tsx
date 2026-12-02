"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Bell, BellRing, CalendarDays, Check, Circle, Clock3, Loader2, RefreshCw, Sparkles, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

interface StudyTask {
  id: string;
  dayOffset: number;
  position: number;
  type: string;
  title: string;
  instructions: string;
  minutes: number;
  resourceTitle: string | null;
  resourceHref: string | null;
  completedAt: string | null;
}

interface StudyPlan {
  id: string;
  title: string;
  summary: string;
  weeklyReport: string | null;
  startDate: string;
  createdAt: string;
  tasks: StudyTask[];
}

interface StudySubject {
  id: string;
  title: string;
}

interface MentorReminder {
  id: string;
  title: string;
  description: string | null;
  remindAt: string;
  link: string;
  seenAt: string | null;
  deliveredAt: string | null;
  studyPlanTaskId: string | null;
}

const taskTypeLabels: Record<string, string> = {
  cours: "Cours",
  exercice: "Exercice",
  devoir: "Devoir",
  challenge: "Challenge",
  revision: "Révision",
};

function formatPlanDay(startDate: string, offset: number) {
  const date = new Date(startDate);
  date.setUTCDate(date.getUTCDate() + offset);
  return new Intl.DateTimeFormat("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  }).format(date);
}

function getWeekStart(date: Date) {
  const start = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  start.setUTCDate(start.getUTCDate() - ((start.getUTCDay() + 6) % 7));
  return start;
}

function formatPlanWeek(startDate: string) {
  const start = new Date(startDate);
  const end = new Date(start);
  end.setUTCDate(end.getUTCDate() + 6);
  const dateFormat = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", timeZone: "UTC" });
  return `Semaine du ${dateFormat.format(start)} au ${dateFormat.format(end)}`;
}

export default function StudyPlanPanel({ classroomId }: { classroomId: string }) {
  const [plans, setPlans] = useState<StudyPlan[]>([]);
  const [subjects, setSubjects] = useState<StudySubject[]>([]);
  const [selectedSubjectId, setSelectedSubjectId] = useState("");
  const [activePlanId, setActivePlanId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [updatingTaskId, setUpdatingTaskId] = useState<string | null>(null);
  const [reminders, setReminders] = useState<MentorReminder[]>([]);
  const [reminderTitle, setReminderTitle] = useState("");
  const [reminderDescription, setReminderDescription] = useState("");
  const [remindAt, setRemindAt] = useState("");
  const [reminderTaskId, setReminderTaskId] = useState<string | null>(null);
  const [creatingReminder, setCreatingReminder] = useState(false);
  const [reminderActionId, setReminderActionId] = useState<string | null>(null);
  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission | "unsupported">("default");
  const [error, setError] = useState<string | null>(null);
  const endpoint = `/api/virtual-classrooms/${classroomId}/mentor/plans`;
  const remindersEndpoint = `/api/virtual-classrooms/${classroomId}/mentor/reminders`;
  const activePlan = plans.find((plan) => plan.id === activePlanId) ?? null;
  const currentWeekStart = getWeekStart(new Date()).getTime();
  const currentWeekPlanExists = plans.some(
    (plan) => getWeekStart(new Date(plan.startDate)).getTime() === currentWeekStart
  );

  const loadPlans = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [plansResponse, remindersResponse] = await Promise.all([
        fetch(endpoint),
        fetch(remindersEndpoint),
      ]);
      const [plansData, remindersData] = await Promise.all([
        plansResponse.json(),
        remindersResponse.json(),
      ]);
      if (!plansResponse.ok) throw new Error(plansData.error || "Impossible de charger vos plans.");
      if (!remindersResponse.ok) throw new Error(remindersData.error || "Impossible de charger vos rappels.");
      const loadedPlans: StudyPlan[] = plansData.plans;
      setSubjects(plansData.subjects ?? []);
      setReminders(remindersData.reminders);
      setPlans(loadedPlans);
      setActivePlanId((current) =>
        current && loadedPlans.some((plan) => plan.id === current)
          ? current
          : loadedPlans[0]?.id ?? null
      );
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Impossible de charger vos plans.");
    } finally {
      setLoading(false);
    }
  }, [endpoint, remindersEndpoint]);

  useEffect(() => {
    void loadPlans();
  }, [loadPlans]);

  useEffect(() => {
    if (!remindAt) {
      const date = new Date(Date.now() + 60 * 60 * 1000);
      date.setSeconds(0, 0);
      setRemindAt(
        new Date(date.getTime() - date.getTimezoneOffset() * 60_000)
          .toISOString()
          .slice(0, 16)
      );
    }
    setNotificationPermission(
      "Notification" in window ? Notification.permission : "unsupported"
    );
  }, [remindAt]);

  const tasksByDay = useMemo(() => {
    if (!activePlan) return [];
    return Array.from({ length: 7 }, (_, dayOffset) => ({
      dayOffset,
      tasks: activePlan.tasks.filter((task) => task.dayOffset === dayOffset),
    }));
  }, [activePlan]);

  async function generatePlan() {
    setGenerating(true);
    setError(null);
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseId: selectedSubjectId || null }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Impossible de créer le plan.");
      const newPlan: StudyPlan = data.plan;
      setPlans((current) => [newPlan, ...current]);
      setActivePlanId(newPlan.id);
    } catch (generationError) {
      setError(generationError instanceof Error ? generationError.message : "Impossible de créer le plan.");
    } finally {
      setGenerating(false);
    }
  }

  async function toggleTask(task: StudyTask) {
    if (!activePlan || updatingTaskId) return;
    const completed = !task.completedAt;
    setUpdatingTaskId(task.id);
    setError(null);
    try {
      const response = await fetch(`${endpoint}/${activePlan.id}/tasks/${task.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Impossible de mettre à jour la tâche.");
      setPlans((current) =>
        current.map((plan) =>
          plan.id === activePlan.id
            ? {
                ...plan,
                tasks: plan.tasks.map((item) =>
                  item.id === task.id ? { ...item, completedAt: data.task.completedAt } : item
                ),
              }
            : plan
        )
      );
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : "Impossible de mettre à jour la tâche.");
    } finally {
      setUpdatingTaskId(null);
    }
  }

  async function createReminder(event: FormEvent) {
    event.preventDefault();
    setCreatingReminder(true);
    setError(null);
    try {
      const response = await fetch(remindersEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: reminderTitle,
          description: reminderDescription,
          remindAt: new Date(remindAt).toISOString(),
          ...(reminderTaskId ? { taskId: reminderTaskId } : {}),
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Impossible de programmer le rappel.");
      setReminders((current) =>
        [...current, data.reminder].sort(
          (a, b) => new Date(a.remindAt).getTime() - new Date(b.remindAt).getTime()
        )
      );
      setReminderTitle("");
      setReminderDescription("");
      setReminderTaskId(null);
    } catch (createError) {
      setError(createError instanceof Error ? createError.message : "Impossible de programmer le rappel.");
    } finally {
      setCreatingReminder(false);
    }
  }

  async function updateReminder(reminder: MentorReminder, action: "completed" | "dismissed") {
    setReminderActionId(reminder.id);
    setError(null);
    try {
      const response = await fetch(`${remindersEndpoint}/${reminder.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Impossible de mettre à jour le rappel.");
      setReminders((current) => current.filter((item) => item.id !== reminder.id));
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : "Impossible de mettre à jour le rappel.");
    } finally {
      setReminderActionId(null);
    }
  }

  async function requestNotificationPermission() {
    if (!("Notification" in window)) {
      setNotificationPermission("unsupported");
      return;
    }
    try {
      setNotificationPermission(await Notification.requestPermission());
    } catch (permissionError) {
      console.error("Could not request notification permission:", permissionError);
      setError("Impossible d’activer les notifications de cet appareil.");
    }
  }

  const completedTasks = activePlan?.tasks.filter((task) => task.completedAt).length ?? 0;
  const totalTasks = activePlan?.tasks.length ?? 0;
  const progressPercent = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
  const selectedSubject = subjects.find((subject) => subject.id === selectedSubjectId);
  const planEnd = activePlan ? new Date(activePlan.startDate) : null;
  planEnd?.setDate(planEnd.getDate() + 7);
  const activePlanWeekIsPast = activePlan
    ? getWeekStart(new Date(activePlan.startDate)).getTime() < currentWeekStart
    : false;
  const reportText = activePlan?.weeklyReport ?? (
    planEnd && planEnd < new Date()
      ? `Bilan : ${completedTasks} tâche(s) terminée(s) sur ${totalTasks}. ${totalTasks - completedTasks} tâche(s) restent à reprendre.`
      : "Le bilan de cette semaine sera disponible à la fin de la semaine."
  );

  return (
    <section className="mx-auto w-full max-w-none px-0 py-3 sm:py-4">
      <header className="min-w-0 overflow-hidden rounded-xl border border-slate-200/80 bg-white/80 p-3 text-slate-900 shadow-sm backdrop-blur-sm dark:border-zinc-800 dark:bg-zinc-950/70 sm:p-5">
        <div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-center sm:justify-between sm:gap-5">
          <div className="min-w-0 max-w-2xl">
            <div className="flex items-center gap-2 text-sm font-semibold text-primary">
              <CalendarDays className="h-4 w-4" />
              Plan hebdomadaire du Mentor
            </div>
            <h1 className="mt-2 text-2xl font-black sm:text-3xl">Votre semaine d’apprentissage</h1>
            <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
              {selectedSubject
                ? `Un programme concentré sur ${selectedSubject.title}, ses leçons et les ressources adaptées.`
                : "Un programme équilibré entre les matières, avec des étapes concrètes pour apprendre, pratiquer et réviser."}
            </p>
            <label className="mt-3 block max-w-md text-xs font-semibold text-slate-600 dark:text-slate-300">
              Matières du prochain plan
              <select
                value={selectedSubjectId}
                onChange={(event) => setSelectedSubjectId(event.target.value)}
                className="mt-1.5 block w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-primary/20 dark:border-zinc-700 dark:bg-zinc-900 dark:text-white"
              >
                <option value="" className="text-slate-900">Toutes les matières de la classe</option>
                {subjects.map((subject) => (
                  <option key={subject.id} value={subject.id} className="text-slate-900">{subject.title}</option>
                ))}
              </select>
            </label>
          </div>
          <Button
            type="button"
            onClick={() => void generatePlan()}
            disabled={loading || generating || currentWeekPlanExists}
            className="w-full whitespace-normal rounded-lg sm:w-auto sm:shrink-0"
          >
            {generating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : currentWeekPlanExists ? <Check className="mr-2 h-4 w-4" /> : <Sparkles className="mr-2 h-4 w-4" />}
            {currentWeekPlanExists ? "Plan de la semaine déjà créé" : selectedSubject ? `Plan : ${selectedSubject.title}` : "Plan toutes matières"}
          </Button>
        </div>
      </header>

      {error && (
        <p role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">
          {error}
        </p>
      )}

      {plans.length > 0 && (
        <div className="mt-4 grid min-w-0 gap-2 sm:flex sm:flex-wrap sm:items-center sm:gap-3" aria-label="Archives des plans hebdomadaires">
          <label htmlFor="mentor-plan-archive" className="text-sm font-semibold text-slate-700 dark:text-slate-200">
            Historique des semaines
          </label>
          <select
            id="mentor-plan-archive"
            value={activePlanId ?? ""}
            onChange={(event) => setActivePlanId(event.target.value)}
            className="w-full min-w-0 max-w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none focus:ring-2 focus:ring-primary/20 dark:border-zinc-700 dark:bg-zinc-900 dark:text-slate-100 sm:w-auto sm:min-w-[16rem]"
          >
            {plans.map((plan) => (
              <option key={plan.id} value={plan.id}>
                {formatPlanWeek(plan.startDate)} · {plan.title}
              </option>
            ))}
          </select>
        </div>
      )}

      {loading ? (
        <div className="flex min-h-64 items-center justify-center gap-2 text-sm text-slate-500">
          <Loader2 className="h-5 w-5 animate-spin" />
          Chargement de vos plans…
        </div>
      ) : !activePlan ? (
        <div className="mt-6 rounded-3xl border border-dashed border-slate-300 bg-white/70 px-5 py-14 text-center dark:border-zinc-700 dark:bg-zinc-950/50">
          <CalendarDays className="mx-auto h-10 w-10 text-primary" />
          <h2 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">Votre premier plan vous attend</h2>
          <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-slate-500">
            Le Mentor consultera les cours publiés, votre progression et les devoirs de cette classe pour proposer une semaine équilibrée.
          </p>
          <Button
            type="button"
            onClick={() => void generatePlan()}
            disabled={generating || currentWeekPlanExists}
            className="mt-5 rounded-xl"
          >
            {generating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
            Créer mon plan
          </Button>
        </div>
      ) : (
        <div className="mt-5 grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_280px] lg:gap-5">
          <div className="min-w-0 space-y-3">
            {activePlanWeekIsPast && (
              <p className="rounded-lg border border-slate-200 bg-slate-100/80 px-4 py-3 text-sm text-slate-600 dark:border-zinc-800 dark:bg-zinc-900/80 dark:text-slate-300">
                Cette semaine est terminée. Le plan est consultable en lecture seule.
              </p>
            )}
            {tasksByDay.map(({ dayOffset, tasks }) => (
              <section key={dayOffset} className="min-w-0 overflow-hidden rounded-xl border border-slate-200/80 bg-white/85 shadow-sm dark:border-zinc-800 dark:bg-zinc-950/70">
                <header className="flex min-w-0 flex-col gap-1 border-b border-slate-100 px-3 py-3 dark:border-zinc-800 sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:px-4">
                  <h2 className="min-w-0 break-words font-bold capitalize text-slate-900 dark:text-white">
                    Jour {dayOffset + 1} <span className="block text-sm font-medium text-slate-500 sm:ml-1 sm:inline">{formatPlanDay(activePlan.startDate, dayOffset)}</span>
                  </h2>
                  <span className="self-end whitespace-nowrap text-xs text-slate-500 sm:self-auto">
                    {tasks.reduce((minutes, task) => minutes + task.minutes, 0)} min
                  </span>
                </header>
                <div className="divide-y divide-slate-100 dark:divide-zinc-800">
                  {tasks.map((task) => (
                    <article key={task.id} className="grid min-w-0 grid-cols-[1.5rem_minmax(0,1fr)] items-start gap-x-3 px-3 py-3 sm:flex sm:gap-3 sm:p-4">
                      <button
                        type="button"
                        onClick={() => void toggleTask(task)}
                        disabled={updatingTaskId === task.id || activePlanWeekIsPast}
                        aria-label={activePlanWeekIsPast ? `${task.title}, semaine terminée` : task.completedAt ? `Marquer « ${task.title} » comme à faire` : `Marquer « ${task.title} » comme terminée`}
                        aria-pressed={Boolean(task.completedAt)}
                        className="mt-0.5 h-6 w-6 shrink-0 rounded-full text-primary transition hover:scale-105 disabled:opacity-50"
                      >
                        {updatingTaskId === task.id ? (
                          <Loader2 className="h-5 w-5 animate-spin" />
                        ) : task.completedAt ? (
                          <Check className="h-5 w-5 rounded-full bg-emerald-100 p-0.5 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300" />
                        ) : (
                          <Circle className="h-5 w-5" />
                        )}
                      </button>
                      <div className="min-w-0">
                        <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1.5">
                          <h3 className={`min-w-0 max-w-full break-words text-sm font-bold ${task.completedAt ? "text-slate-400 line-through" : "text-slate-900 dark:text-white"}`}>
                            {task.title}
                          </h3>
                          <span className="rounded-full bg-primary/5 px-2 py-0.5 text-[10px] font-semibold text-primary">
                            {taskTypeLabels[task.type] ?? "Étude"}
                          </span>
                          <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
                            <Clock3 className="h-3 w-3" />
                            {task.minutes} min
                          </span>
                        </div>
                        <p className="mt-1 text-sm leading-5 text-slate-600 dark:text-slate-300">{task.instructions}</p>
                        <div className="mt-2 flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2">
                          {task.resourceHref && (
                            <Link
                              href={task.resourceHref}
                              className="inline-flex min-w-0 max-w-full items-start gap-1.5 break-words text-xs font-semibold text-primary hover:underline"
                            >
                              <span className="min-w-0 break-words">{task.resourceTitle ?? `Ouvrir les ${task.type === "exercice" ? "exercices" : task.type === "devoir" ? "devoirs" : task.type === "challenge" ? "challenges" : "ressources"}`}</span>
                              <span aria-hidden className="shrink-0">→</span>
                            </Link>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              setReminderTaskId(task.id);
                              setReminderTitle(`Rappel : ${task.title}`.slice(0, 120));
                              document.getElementById("mentor-reminder-form")?.scrollIntoView({
                                behavior: "smooth",
                                block: "center",
                              });
                            }}
                            className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-slate-500 hover:text-primary"
                          >
                            <Bell className="h-3.5 w-3.5" />
                            Me rappeler
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            ))}
          </div>

          <aside className="min-w-0 space-y-3">
            <section className="rounded-xl border border-slate-200/80 bg-white/85 p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950/70">
              <div className="flex items-center gap-2 text-primary">
                <CalendarDays className="h-4 w-4" />
                <h2 className="text-sm font-bold">Bilan hebdomadaire</h2>
              </div>
              <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{reportText}</p>
              <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                <span>{completedTasks} terminée(s)</span>
                <span>{totalTasks - completedTasks} à reprendre</span>
              </div>
            </section>

            <section className="rounded-xl border border-slate-200/80 bg-white/85 p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950/70">
              <p className="text-xs font-semibold text-primary">{formatPlanWeek(activePlan.startDate)}</p>
              <h2 className="mt-1 text-base font-black text-slate-900 dark:text-white">{activePlan.title}</h2>
              <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{activePlan.summary}</p>
              <div className="mt-5 flex items-center justify-between text-xs font-semibold">
                <span>Progression du plan</span>
                <span>{completedTasks}/{totalTasks} tâches</span>
              </div>
              <Progress value={progressPercent} className="mt-2 h-2" />
              <p className="mt-2 text-right text-xs text-slate-500">{progressPercent}% terminé</p>
            </section>

            <section className="rounded-2xl border border-amber-200 bg-amber-50/80 p-4 text-xs leading-5 text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/20 dark:text-amber-200">
              <p className="font-bold">Un plan flexible, pas une obligation</p>
              <p className="mt-1">Cochez chaque tâche terminée. Les liens proposés pointent vers des ressources réellement présentes dans cette classe.</p>
            </section>

            <Button type="button" variant="outline" onClick={() => void generatePlan()} disabled={generating || currentWeekPlanExists} className="w-full rounded-xl">
              <RefreshCw className="mr-2 h-4 w-4" />
              {currentWeekPlanExists ? "Plan hebdomadaire déjà créé" : "Adapter le prochain plan"}
            </Button>

            <section id="mentor-reminder-form" className="rounded-2xl border border-slate-200/80 bg-white/85 p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950/70">
              <div className="flex items-center gap-2">
                <BellRing className="h-4 w-4 text-primary" />
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">Programmer un rappel</h2>
              </div>
              <form onSubmit={(event) => void createReminder(event)} className="mt-3 space-y-3">
                <Input
                  value={reminderTitle}
                  onChange={(event) => setReminderTitle(event.target.value)}
                  placeholder="Ex. Reprendre les exercices"
                  maxLength={120}
                  required
                  className="rounded-xl"
                />
                <Textarea
                  value={reminderDescription}
                  onChange={(event) => setReminderDescription(event.target.value)}
                  placeholder="Note facultative"
                  maxLength={500}
                  rows={2}
                  className="resize-y rounded-xl"
                />
                <Input
                  type="datetime-local"
                  value={remindAt}
                  min={new Date(Date.now() - new Date().getTimezoneOffset() * 60_000).toISOString().slice(0, 16)}
                  onChange={(event) => setRemindAt(event.target.value)}
                  required
                  className="rounded-xl"
                />
                <Button type="submit" disabled={creatingReminder || !reminderTitle.trim() || !remindAt} className="w-full rounded-xl">
                  {creatingReminder ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Bell className="mr-2 h-4 w-4" />}
                  Enregistrer le rappel
                </Button>
              </form>

              {notificationPermission === "default" && (
                <Button type="button" variant="ghost" size="sm" onClick={() => void requestNotificationPermission()} className="mt-2 w-full text-xs">
                  Autoriser les notifications de cet appareil
                </Button>
              )}
              {notificationPermission === "granted" && (
                <p className="mt-2 text-center text-[11px] text-emerald-700 dark:text-emerald-300">
                  Notifications de l’appareil activées
                </p>
              )}
              {notificationPermission === "denied" && (
                <p className="mt-2 text-center text-[11px] text-slate-500">
                  Les rappels resteront visibles dans la cloche de la classe.
                </p>
              )}

              <div className="mt-4 border-t border-slate-100 pt-3 dark:border-zinc-800">
                <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500">À venir</h3>
                {reminders.length === 0 ? (
                  <p className="mt-2 text-xs text-slate-500">Aucun rappel programmé.</p>
                ) : (
                  <ul className="mt-2 space-y-2">
                    {reminders.map((reminder) => (
                      <li key={reminder.id} className="flex items-start gap-2 rounded-xl bg-slate-50 p-2.5 dark:bg-zinc-900">
                        <Bell className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-semibold text-slate-800 dark:text-slate-100">{reminder.title}</p>
                          <p className="mt-0.5 text-[10px] text-slate-500">
                            {new Date(reminder.remindAt).toLocaleString("fr-FR", {
                              weekday: "short",
                              day: "numeric",
                              month: "short",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => void updateReminder(reminder, "completed")}
                          disabled={reminderActionId === reminder.id}
                          aria-label={`Terminer le rappel ${reminder.title}`}
                          className="rounded-md p-1 text-emerald-600 hover:bg-emerald-100 disabled:opacity-50 dark:hover:bg-emerald-950"
                        >
                          {reminderActionId === reminder.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => void updateReminder(reminder, "dismissed")}
                          disabled={reminderActionId === reminder.id}
                          aria-label={`Supprimer le rappel ${reminder.title}`}
                          className="rounded-md p-1 text-slate-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-50 dark:hover:bg-red-950"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </section>
          </aside>
        </div>
      )}
    </section>
  );
}
