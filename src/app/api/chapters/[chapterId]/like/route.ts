import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

type Params = { params: Promise<{ chapterId: string }> };

// 좋아요 상태 + 개수 조회
export async function GET(req: Request, { params }: Params) {
  const { chapterId } = await params;
  const session = await getServerSession(authOptions);
  const userId = (session?.user as { id?: string })?.id;

  const [count, liked] = await Promise.all([
    prisma.chapterLike.count({ where: { chapterId } }),
    userId
      ? prisma.chapterLike.findUnique({ where: { userId_chapterId: { userId, chapterId } } })
      : null,
  ]);

  return NextResponse.json({ count, liked: !!liked });
}

// 좋아요 토글
export async function POST(req: Request, { params }: Params) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }

  const { chapterId } = await params;
  const userId = (session.user as { id: string }).id;

  const existing = await prisma.chapterLike.findUnique({
    where: { userId_chapterId: { userId, chapterId } },
  });

  if (existing) {
    await prisma.chapterLike.delete({ where: { id: existing.id } });
  } else {
    await prisma.chapterLike.create({ data: { userId, chapterId } });
  }

  const count = await prisma.chapterLike.count({ where: { chapterId } });
  return NextResponse.json({ count, liked: !existing });
}
