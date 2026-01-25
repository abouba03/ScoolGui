import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const query = searchParams.get("q") || "";

    console.log("[USERS_SEARCH] Query:", query);

    if (query.length < 2) {
      return NextResponse.json({ users: [] });
    }

    // Recherche avec ILIKE pour PostgreSQL (insensible à la casse)
    const users = await prisma.$queryRaw<Array<{
      id: string;
      firstName: string | null;
      lastName: string | null;
      email: string | null;
      phone: string | null;
    }>>`
      SELECT id, "firstName", "lastName", email, phone
      FROM "User"
      WHERE phone IS NOT NULL
      AND (
        "firstName" ILIKE ${`%${query}%`}
        OR "lastName" ILIKE ${`%${query}%`}
        OR email ILIKE ${`%${query}%`}
        OR phone LIKE ${`%${query}%`}
      )
      LIMIT 20
    `;

    console.log("[USERS_SEARCH] Found:", users.length, "users");

    return NextResponse.json({ users });
  } catch (error: any) {
    console.error("[USERS_SEARCH]", error);
    return NextResponse.json(
      { error: error.message || "Internal error" },
      { status: 500 }
    );
  }
}
