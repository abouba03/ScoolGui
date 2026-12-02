import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getExerciseCommentAccess } from "@/lib/exercise-comment-access";

type RouteParams = { id: string; exerciseId: string };

function accessError(user: unknown, exercise: unknown) {
  if (!user) {
    return NextResponse.json({ error: "Connectez-vous pour accéder aux commentaires." }, { status: 401 });
  }
  if (!exercise) {
    return NextResponse.json({ error: "Exercice introuvable." }, { status: 404 });
  }
  return NextResponse.json({ error: "Vous n’avez pas accès à cette discussion." }, { status: 403 });
}

export async function GET(
  _request: Request,
  { params }: { params: RouteParams }
) {
  const access = await getExerciseCommentAccess(params.id, params.exerciseId);
  if (!access.authorized) return accessError(access.user, access.exercise);

  const comments = await prisma.exerciseComment.findMany({
    where: { exerciseId: params.exerciseId },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      content: true,
      parentId: true,
      createdAt: true,
      userId: true,
      user: { select: { firstName: true, lastName: true, image: true } },
      _count: { select: { likes: true, replies: true } },
      likes: {
        where: { userId: access.user!.id },
        select: { id: true },
      },
    },
  });

  return NextResponse.json({
    comments: comments.map(({ likes, _count, ...comment }) => ({
      ...comment,
      likeCount: _count.likes,
      replyCount: _count.replies,
      likedByMe: likes.length > 0,
    })),
  });
}

export async function POST(
  request: Request,
  { params }: { params: RouteParams }
) {
  const access = await getExerciseCommentAccess(params.id, params.exerciseId);
  if (!access.authorized) return accessError(access.user, access.exercise);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Contenu de la requête invalide." }, { status: 400 });
  }

  if (typeof body !== "object" || body === null) {
    return NextResponse.json({ error: "Contenu de la requête invalide." }, { status: 400 });
  }

  const { content, parentId } = body as { content?: unknown; parentId?: unknown };
  if (typeof content !== "string" || !content.trim()) {
    return NextResponse.json({ error: "Le commentaire ne peut pas être vide." }, { status: 400 });
  }
  if (content.trim().length > 2000) {
    return NextResponse.json({ error: "Le commentaire est limité à 2 000 caractères." }, { status: 400 });
  }
  if (parentId !== undefined && typeof parentId !== "string") {
    return NextResponse.json({ error: "Commentaire parent invalide." }, { status: 400 });
  }

  if (typeof parentId === "string") {
    const parent = await prisma.exerciseComment.findFirst({
      where: {
        id: parentId,
        exerciseId: params.exerciseId,
        parentId: null,
      },
      select: { id: true },
    });
    if (!parent) {
      return NextResponse.json({ error: "Le commentaire auquel répondre est introuvable." }, { status: 404 });
    }
  }

  const comment = await prisma.exerciseComment.create({
    data: {
      content: content.trim(),
      userId: access.user!.id,
      exerciseId: params.exerciseId,
      parentId: typeof parentId === "string" ? parentId : null,
    },
    select: {
      id: true,
      content: true,
      parentId: true,
      createdAt: true,
      userId: true,
      user: { select: { firstName: true, lastName: true, image: true } },
    },
  });

  return NextResponse.json(
    { comment: { ...comment, likeCount: 0, replyCount: 0, likedByMe: false } },
    { status: 201 }
  );
}
