import { NextResponse } from "next/server";
import { withRole } from "@/lib/api-guard";
import { prisma } from "@/lib/prisma";

export const GET = withRole("EDITOR", async () => {
  const subscribers = await prisma.newsletterSubscriber.findMany({
    orderBy: { createdAt: "desc" },
    take: 200,
    select: {
      id: true,
      email: true,
      confirmed: true,
      createdAt: true,
    },
  });
  return NextResponse.json({ subscribers });
});
