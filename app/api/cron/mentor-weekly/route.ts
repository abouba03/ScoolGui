import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import callDeepSeek from "@/lib/deepseek-api";

export const maxDuration = 300;

function getWeekStart(date: Date) {
  const start = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  start.setUTCDate(start.getUTCDate() - ((start.getUTCDay() + 6) % 7));
  return start;
}

function extractModelText(result: Awaited<ReturnType<typeof callDeepSeek>>) {
  const parsed = result.parsed as {
    choices?: Array<{ message?: { content?: string }; text?: string }>;
    reply?: string;
  } | null;
  return parsed?.choices?.[0]?.message?.content ??
    parsed?.choices?.[0]?.text ??
    parsed?.reply ??
    result.raw ??
    "";
}

function fallbackReport(plan: { title: string; tasks: Array<{ title: string; completedAt: Date | null }> }) {
  const completed = plan.tasks.filter((task) => task.completedAt);
  const remaining = plan.tasks.filter((task) => !task.completedAt);
  const completedList = completed.length
    ? `Tâches terminées : ${completed.map((task) => task.title).join(", ")}.`
    : "Aucune tâche n’a été cochée comme terminée.";
  const remainingList = remaining.length
    ? `À reprendre : ${remaining.map((task) => task.title).join(", ")}.`
    : "Toutes les tâches du plan ont été réalisées.";
  return `Bilan de la semaine « ${plan.title} » : ${completed.length} tâche(s) terminée(s) sur ${plan.tasks.length}. ${completedList} ${remainingList} Pour la suite, reprends les notions non terminées et conserve un rythme régulier.`;
}

async function buildWeeklyReport(plan: {
  title: string;
  summary: string;
  tasks: Array<{ title: string; instructions: string; completedAt: Date | null }>;
}) {
  const fallback = fallbackReport(plan);
  try {
    const prompt = `Tu es le Mentor IA de ScoolGui. Rédige en français un bilan hebdomadaire encourageant, honnête et concis (100 à 180 mots) pour l’élève.

Plan : ${plan.title}
Objectif : ${plan.summary}
Tâches et état réel : ${JSON.stringify(plan.tasks.map((task) => ({
      title: task.title,
      instructions: task.instructions,
      status: task.completedAt ? "terminée" : "non cochée comme terminée",
    })))}

Indique le nombre de tâches terminées, reconnais les efforts sans inventer de résultats, cite les tâches non terminées comme pistes de reprise, puis donne une recommandation concrète pour la semaine suivante. Une tâche non cochée n’est pas nécessairement échouée : formule-le avec tact. Retourne uniquement le bilan, sans JSON ni titre technique.`;
    const result = await callDeepSeek(prompt, { timeoutMs: 20000 });
    const report = extractModelText(result).trim();
    return report.slice(0, 5000) || fallback;
  } catch (error) {
    console.error("Weekly study report generation failed:", error);
    return fallback;
  }
}

export async function GET(request: Request) {
  const cronSecret = process.env.CRON_SECRET;
  if (!cronSecret || request.headers.get("authorization") !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Accès cron non autorisé." }, { status: 401 });
  }

  const now = new Date();
  const weekStart = getWeekStart(now);
  const nextWeekStart = new Date(weekStart);
  nextWeekStart.setUTCDate(nextWeekStart.getUTCDate() + 7);
  const enrollments = await prisma.virtualClassroomEnrollment.findMany({
    where: {
      status: "ACTIVE",
      isActive: true,
      OR: [{ endDate: null }, { endDate: { gt: now } }],
    },
    select: { studentId: true, classroomId: true },
  });

  const results: Array<{ studentId: string; classroomId: string; action: string }> = [];
  for (const enrollment of enrollments) {
    try {
      const previousPlan = await prisma.studyPlan.findFirst({
        where: {
          userId: enrollment.studentId,
          classroomId: enrollment.classroomId,
          startDate: { lt: weekStart },
          weeklyReport: null,
        },
        orderBy: { startDate: "desc" },
        include: { tasks: { orderBy: [{ dayOffset: "asc" }, { position: "asc" }] } },
      });
      if (previousPlan) {
        const weeklyReport = await buildWeeklyReport(previousPlan);
        await prisma.studyPlan.update({
          where: { id: previousPlan.id },
          data: { weeklyReport },
        });
      }

      const currentPlan = await prisma.studyPlan.findFirst({
        where: {
          userId: enrollment.studentId,
          classroomId: enrollment.classroomId,
          startDate: { gte: weekStart, lt: nextWeekStart },
        },
        select: { id: true },
      });
      if (currentPlan) {
        results.push({ ...enrollment, action: previousPlan ? "report-updated" : "already-planned" });
        continue;
      }

      const planUrl = new URL(
        `/api/virtual-classrooms/${encodeURIComponent(enrollment.classroomId)}/mentor/plans`,
        request.url
      );
      const response = await fetch(planUrl, {
        method: "POST",
        headers: {
          authorization: `Bearer ${cronSecret}`,
          "content-type": "application/json",
        },
        body: JSON.stringify({ userId: enrollment.studentId }),
      });
      if (!response.ok) {
        const details = await response.text();
        throw new Error(`Plan API returned ${response.status}: ${details.slice(0, 300)}`);
      }
      results.push({ ...enrollment, action: previousPlan ? "report-and-plan-created" : "plan-created" });
    } catch (error) {
      console.error("Weekly mentor plan failed for enrollment:", enrollment, error);
      results.push({ ...enrollment, action: "failed" });
    }
  }

  return NextResponse.json({ weekStart: weekStart.toISOString(), processed: results.length, results });
}
