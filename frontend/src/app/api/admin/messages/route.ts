import { NextResponse } from "next/server";
import { withRole } from "@/lib/api-guard";
import { prisma } from "@/lib/prisma";

export const GET = withRole("EDITOR", async () => {
  const messages = await prisma.contactMessage.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
    select: {
      id: true,
      name: true,
      email: true,
      subject: true,
      message: true,
      status: true,
      createdAt: true,
    },
  });
  return NextResponse.json({ messages });
});
