import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }

  const { id } = await params;
  const userId = (session.user as { id: string }).id;
  const book = await prisma.book.findUnique({ where: { id } });

  if (!book || book.authorId !== userId) {
    return NextResponse.json({ error: "권한이 없습니다." }, { status: 403 });
  }

  const { title } = await req.json();
  const lastChapter = await prisma.chapter.findFirst({
    where: { bookId: id },
    orderBy: { orderIndex: "desc" },
  });

  const chapter = await prisma.chapter.create({
    data: {
      title: title || "새 챕터",
      bookId: id,
      orderIndex: (lastChapter?.orderIndex ?? -1) + 1,
    },
  });

  return NextResponse.json(chapter);
}
