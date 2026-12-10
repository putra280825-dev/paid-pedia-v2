import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { prisma } from "@paidpedia/database";
import { authOptions } from "@/lib/auth";

export async function requireAdminApi() {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as { id?: string } | undefined)?.id;

  if (!userId) {
    return { authorized: false as const, status: 401 as const };
  }

  const currentUser = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      isActive: true,
      role: { select: { name: true } },
    },
  });

  if (
    !currentUser ||
    !currentUser.isActive ||
    currentUser.role.name.trim().toUpperCase() !== "ADMIN"
  ) {
    return { authorized: false as const, status: 403 as const };
  }

  return { authorized: true as const };
}

export function adminApiDenied(status: 401 | 403) {
  return NextResponse.json(
    {
      error:
        status === 401
          ? "Silakan login sebagai admin."
          : "Akses ditolak.",
    },
    { status },
  );
}