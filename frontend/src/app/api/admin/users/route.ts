import { NextResponse } from "next/server";
import { withRole } from "@/lib/api-guard";
import { prisma } from "@/lib/prisma";

export const GET = withRole("ADMIN", async () => {
  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
    select: {
      id: true,
      email: true,
      displayName: true,
      role: true,
      banned: true,
      createdAt: true,
    },
  });
  return NextResponse.json({ users });
});
