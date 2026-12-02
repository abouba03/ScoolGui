import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getExerciseCommentAccess } from "@/lib/exercise-comment-access";

export async function PATCH(
  _request: Request,
  { params }: { params: { id: string; exerciseId: string; commentId: string } }
) {
  const access = await getExerciseCommentAccess(params.id, params.exerciseId);
  if (!access.authorized) {
    const status = !access.user ? 401 : !access.exercise ? 404 : 403;
    return NextResponse.json({ error: "Vous ne pouvez pas aimer ce commentaire." }, { status });
  }

  const comment = await prisma.exerciseComment.findFirst({
    where: { id: params.commentId, exerciseId: params.exerciseId },
    select: { id: true },
  });
  if (!comment) {
    return NextResponse.json({ error: "Commentaire introuvable." }, { status: 404 });
  }

  const existingLike = await prisma.exerciseCommentLike.findUnique({
    where: {
      userId_commentId: { userId: access.user!.id, commentId: comment.id },
    },
    select: { id: true },
  });

  if (existingLike) {
    await prisma.exerciseCommentLike.delete({ where: { id: existingLike.id } });
  } else {
    await prisma.exerciseCommentLike.create({
      data: { userId: access.user!.id, commentId: comment.id },
    });
  }

  const likeCount = await prisma.exerciseCommentLike.count({
    where: { commentId: comment.id },
  });
  return NextResponse.json({ likedByMe: !existingLike, likeCount });
}
