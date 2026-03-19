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
  const book = await prisma.book.findUnique({
    where: { id },
    include: { chapters: true },
  });

  if (!book || book.authorId !== userId) {
    return NextResponse.json({ error: "권한이 없습니다." }, { status: 403 });
  }

  if (book.chapters.length === 0) {
    return NextResponse.json({ error: "최소 1개의 챕터가 필요합니다." }, { status: 400 });
  }

  const updated = await prisma.book.update({
    where: { id },
    data: { status: book.status === "published" ? "draft" : "published" },
  });

  return NextResponse.json(updated);
}
