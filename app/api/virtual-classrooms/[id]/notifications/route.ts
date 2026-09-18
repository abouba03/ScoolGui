import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/utils/auth";
import { markAllNotificationsAsRead, markNotificationAsRead } from "@/lib/actions/notifications";

export async function PATCH(
  req: Request,
  { params }: { params: { id: string } }
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();

  if (body.all) {
    await markAllNotificationsAsRead(params.id, user.id);
    return NextResponse.json({ success: true });
  }

  if (body.notificationId) {
    await markNotificationAsRead(body.notificationId, user.id);
    return NextResponse.json({ success: true });
  }

  return NextResponse.json({ error: "Missing notificationId or all" }, { status: 400 });
}
