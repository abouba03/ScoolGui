import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { getMentorAccess, mentorAccessError } from "@/lib/mentor-access";
import { getMentorSources } from "@/lib/mentor-sources";
import callDeepSeek from "@/lib/deepseek-api";

type RouteParams = { id: string; conversationId: string };
type MentorReply = {
  answer: string;
  sourceIds: string[];
  suggestedReplies: string[];
};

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

function parseMentorReply(text: string): MentorReply | null {
  const normalized = text.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  const start = normalized.indexOf("{");
  const end = normalized.lastIndexOf("}");
  if (start < 0 || end <= start) return null;

  try {
    const parsed: unknown = JSON.parse(normalized.slice(start, end + 1));
    if (typeof parsed !== "object" || parsed === null) return null;
    const value = parsed as Record<string, unknown>;
    if (
      typeof value.answer !== "string" ||
      !Array.isArray(value.sourceIds) ||
      !Array.isArray(value.suggestedReplies)
    ) {
      return null;
    }

    return {
      answer: value.answer.trim(),
      sourceIds: value.sourceIds
        .filter((id): id is string => typeof id === "string")
        .slice(0, 3),
      suggestedReplies: value.suggestedReplies
        .filter((reply): reply is string => typeof reply === "string")
        .map((reply) => reply.trim())
        .filter(Boolean)
        .slice(0, 4),
    };
  } catch {
    return null;
  }
}

function rankSources(
  sources: Awaited<ReturnType<typeof getMentorSources>>,
  question: string
) {
  const normalize = (value: string) => value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("fr");
  const terms = normalize(question).match(/[\p{L}\p{N}]{3,}/gu) ?? [];
  const scored = sources.map((source) => {
    const searchable = normalize(`${source.title} ${source.excerpt}`);
    const score = terms.reduce(
      (total, term) => total + (normalize(source.title).includes(term) ? 3 : searchable.includes(term) ? 1 : 0),
      0
    );
    return { source, score };
  });
  scored.sort((a, b) => b.score - a.score || a.source.title.localeCompare(b.source.title));
  return scored.slice(0, 30).map(({ source }) => source);
}

export async function POST(
  request: Request,
  { params }: { params: RouteParams }
) {
  const access = await getMentorAccess(params.id);
  if (!access.authorized) {
    const result = mentorAccessError(access.user, access.classroom);
    return NextResponse.json({ error: result.error }, { status: result.status });
  }
  if (!access.user?.clerkId || !access.classroom) {
    return NextResponse.json({ error: "Profil utilisateur incomplet." }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }
  if (typeof body !== "object" || body === null) {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }

  const message = (body as { message?: unknown }).message;
  if (typeof message !== "string" || !message.trim()) {
    return NextResponse.json({ error: "Écrivez une question avant l’envoi." }, { status: 400 });
  }
  if (message.trim().length > 4000) {
    return NextResponse.json({ error: "Votre message est limité à 4 000 caractères." }, { status: 400 });
  }

  const conversation = await prisma.chatConversation.findFirst({
    where: {
      id: params.conversationId,
      clerkId: access.user.clerkId,
      virtualClassroomId: params.id,
    },
    select: { id: true, title: true },
  });
  if (!conversation) {
    return NextResponse.json({ error: "Discussion introuvable." }, { status: 404 });
  }

  const question = message.trim();
  await prisma.chatMessage.create({
    data: {
      conversationId: conversation.id,
      role: "user",
      content: question,
      virtualClassroomId: params.id,
    },
  });

  const [history, allSources, progress] = await Promise.all([
    prisma.chatMessage.findMany({
      where: { conversationId: conversation.id },
      orderBy: { createdAt: "desc" },
      take: 12,
      select: { role: true, content: true },
    }),
    getMentorSources(params.id),
    prisma.courseProgress.findMany({
      where: { userId: access.user.id },
      select: { courseId: true, progress: true },
    }),
  ]);
  const sources = rankSources(allSources, question);
  const courseInventory = allSources
    .filter((source) => source.id.startsWith("cours:"))
    .map((course) => ({
      id: course.id,
      title: course.title,
      lessons: allSources
        .filter((source) => source.id.startsWith("chapitre:") && source.subjectId === course.subjectId)
        .map((chapter) => ({ id: chapter.id, title: chapter.title })),
    }));
  const rankedSourceIds = new Set(sources.map((source) => source.id));
  const sourceCatalog = [
    ...sources.map(({ id, type, title, excerpt }) => ({
      id,
      type,
      title,
      excerpt: excerpt.slice(0, 1200),
    })),
    ...allSources
      .filter(
        (source) =>
          (source.id.startsWith("cours:") || source.id.startsWith("chapitre:")) &&
          !rankedSourceIds.has(source.id)
      )
      .map(({ id, type, title, excerpt }) => ({
        id,
        type,
        title,
        excerpt: excerpt.slice(0, 250),
      })),
  ];
  const progressByCourse = new Map(
    progress.map((entry) => [entry.courseId, entry.progress])
  );
  const courseProgress = allSources
    .filter((source) => source.id.startsWith("cours:"))
    .map((source) => {
      const courseId = source.id.slice("cours:".length);
      return {
        course: source.title,
        progress: progressByCourse.get(courseId) ?? {},
      };
    });

  const prompt = `Tu es le Mentor IA de ScoolGui. Tu accompagnes l’élève avec pédagogie, précision et honnêteté.

CONTEXTE FIABLE DE LA CLASSE
Nom : ${access.classroom.name}
Niveau : ${access.classroom.level}
Description : ${access.classroom.description}
Progression de l’élève par cours : ${JSON.stringify(courseProgress)}

CATALOGUE DES RESSOURCES RÉELLES (seuls ces IDs peuvent être cités)
${JSON.stringify(sourceCatalog)}

INVENTAIRE COMPLET DES COURS PUBLIÉS ET DE LEURS LEÇONS
${JSON.stringify(courseInventory)}

HISTORIQUE RÉCENT
${history.reverse().map((entry) => `${entry.role === "user" ? "Élève" : "Mentor"}: ${entry.content}`).join("\n")}

QUESTION
${question}

RÈGLES DE RÉPONSE ET DE FIABILITÉ
- N’invente jamais de cours, titre, consigne, échéance, note, lien ou contenu présenté comme venant de la plateforme.
- Ne te limite pas au catalogue pour enseigner : réponds aux questions scolaires avec tes connaissances, même si aucune ressource correspondante n’est fournie. Explique les notions, donne des exemples et propose des exercices adaptés au niveau de l’élève.
- Réserve le catalogue aux faits propres à cette classe (ressources réellement disponibles, contenus, liens, échéances et progression). Pour une question sur les matières, cours ou leçons disponibles, consulte l’inventaire complet. Si l’information n’y figure pas, précise simplement que tu ne la vois pas dans le catalogue, puis aide quand même l’élève sur le sujet avec tes connaissances pédagogiques.
- Tu as accès à la progression par cours fournie dans le contexte. Si une valeur est vide, indique qu’aucune progression n’est enregistrée pour ce cours; ne prétends pas ne pas avoir accès aux données de progression.
- Quand une réponse combine des données de la classe et des connaissances générales, distingue clairement les deux. Signale brièvement une incertitude réelle, mais ne refuse pas une explication pédagogique simplement parce qu’une ressource manque.
- Lorsque c’est utile, cite 1 à 3 ressources de classe pertinentes; une explication fondée sur tes connaissances peut ne citer aucune ressource. Les liens seront ajoutés par l’application à partir des IDs fournis.
- Réponds en français, avec une réponse concise par défaut (environ 80 à 140 mots, sauf demande d’approfondissement). Utilise des titres et listes uniquement s’ils clarifient la réponse. Pose une seule question de clarification si nécessaire et propose 1 à 3 relances concrètes pour garder l’échange interactif.
- Si l’élève demande une fiche, un rapport ou un autre document, rédige un contenu complet et bien structuré en Markdown, adapté à sa demande et à la discussion, même si cela demande une réponse plus longue. Ne prétends pas avoir joint un fichier : l’application permet de télécharger la réponse en PDF ou Word.
- Retourne uniquement un JSON valide avec la forme : {"answer":"réponse Markdown","sourceIds":["ID exact du catalogue"],"suggestedReplies":["question de suivi courte"]}.
- sourceIds doit contenir au maximum 3 IDs présents dans le catalogue. Si aucune ressource ne justifie la réponse, retourne une liste vide.
- suggestedReplies contient au maximum 3 propositions utiles, sans URL.`;

  try {
    const result = await callDeepSeek(prompt, { timeoutMs: 20000 });
    const parsed = parseMentorReply(extractModelText(result));
    if (!parsed?.answer) {
      console.error("Mentor response did not match the required response structure.");
      return NextResponse.json(
        { error: "La réponse du Mentor n’a pas pu être vérifiée. Réessayez avec une question plus précise." },
        { status: 502 }
      );
    }

    const allowedSources = new Map(allSources.map((source) => [source.id, source]));
    const verifiedSources = parsed.sourceIds
      .map((id) => allowedSources.get(id))
      .filter((source): source is NonNullable<typeof source> => Boolean(source));
    const metadata = {
      sources: verifiedSources.map(({ id, type, title, href }) => ({ id, type, title, href })),
      suggestedReplies: parsed.suggestedReplies,
    } satisfies Prisma.InputJsonObject;

    const assistantMessage = await prisma.chatMessage.create({
      data: {
        conversationId: conversation.id,
        role: "assistant",
        content: parsed.answer,
        metadata,
        virtualClassroomId: params.id,
      },
      select: {
        id: true,
        role: true,
        content: true,
        metadata: true,
        createdAt: true,
      },
    });

    await prisma.chatConversation.update({
      where: { id: conversation.id },
      data: {
        updatedAt: new Date(),
        ...(conversation.title === "Nouvelle discussion"
          ? { title: question.slice(0, 72) }
          : {}),
      },
    });

    return NextResponse.json({
      message: {
        ...assistantMessage,
        role: "assistant",
        sources: metadata.sources,
        suggestedReplies: metadata.suggestedReplies,
      },
    });
  } catch (error) {
    console.error("Mentor generation failed:", error);
    return NextResponse.json(
      { error: "Le Mentor est momentanément indisponible. Votre question est conservée dans la discussion." },
      { status: 502 }
    );
  }
}
