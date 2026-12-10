import "server-only";

import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { prisma } from "@paidpedia/database";
import { authOptions } from "@/lib/auth";

function normalizeRole(value: unknown): string {
  return String(value ?? "")
    .trim()
    .toUpperCase()
    .replace(/[\s_-]/g, "");
}

/**
 * Re-check authorization inside each exported Server Action.
 * Dashboard route protection alone is not sufficient for mutations.
 */
export async function requireAdminAction(): Promise<void> {
  const session = await getServerSession(authOptions);
  const sessionUser = session?.user as
    | { id?: unknown; role?: unknown; isActive?: unknown }
    | undefined;

  if (typeof sessionUser?.id !== "string" || sessionUser.id.length === 0) {
    redirect("/login");
  }

  const currentUser = await prisma.user.findUnique({
    where: { id: sessionUser.id },
    select: {
      isActive: true,
      role: { select: { name: true } },
    },
  });

  if (
    !currentUser ||
    !currentUser.isActive ||
    normalizeRole(currentUser.role.name) !== "ADMIN" ||
    normalizeRole(sessionUser.role) !== "ADMIN" ||
    sessionUser.isActive !== true
  ) {
    throw new Error("Akses ditolak. Hanya akun ADMIN aktif yang dapat melakukan tindakan ini.");
  }
}
