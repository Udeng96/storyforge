import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

type Params = { params: Promise<{ chapterId: string }> };

export async function POST(req: Request, { params }: Params) {
  const { chapterId } = await params;

  const chapter = await prisma.chapter.update({
    where: { id: chapterId },
    data: { viewCount: { increment: 1 } },
    select: { viewCount: true },
  });

  return NextResponse.json({ viewCount: chapter.viewCount });
}
