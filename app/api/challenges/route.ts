import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getChallengesForClass } from "@/lib/actions/challenge";
import { createClassroomNotification } from "@/lib/actions/notifications";

export async function POST(req: Request) {
  const { title, description, reward, classroomId, expiresAt, questions } = await req.json();

  const challenge = await prisma.challenge.create({
    data: {
      title,
      description,
      reward,
      classroomId,
      createdBy: "admin", // adapte selon ton auth
      expiresAt: expiresAt ? new Date(expiresAt) : null,
      questions: {
        create: questions.map((q: any) => ({
          type: q.type,
          text: q.text,
          options: q.options ? JSON.stringify(q.options) : null,
          answer: q.answer,
        })),
      },
    },
  });

  await createClassroomNotification({
    classroomId,
    type: "challenge",
    title: "Nouveau défi disponible",
    description: `Le défi « ${title} » est maintenant actif dans votre classe.`,
    link: `/classes-virtuelles/${classroomId}/challenges/${challenge.id}`,
    entityId: challenge.id,
  });

  return NextResponse.json(challenge);
}

export async function GET(req: Request, { params }: { params: { classroomId: string } }) {
  const challenges = await getChallengesForClass(params.classroomId);
  return NextResponse.json(challenges);
}