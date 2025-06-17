import { NextResponse } from 'next/server';
import { getChatMessages, sendChatMessage } from '@/lib/actions/chat';

export async function GET(request: Request, { params }: { params: { classroomId: string } }) {
  const messages = await getChatMessages(params.classroomId, 50);
  return NextResponse.json(messages);
}

export async function POST(request: Request, { params }: { params: { classroomId: string } }) {
  const { content } = await request.json();
  await sendChatMessage(params.classroomId, content);
  return NextResponse.json({ ok: true });
}
