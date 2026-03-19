import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

type Params = { params: Promise<{ chapterId: string }> };

// 댓글 목록 조회 (좋아요 수 + 내가 좋아요 했는지 포함)
export async function GET(req: Request, { params }: Params) {
  const { chapterId } = await params;
  const session = await getServerSession(authOptions);
  const userId = (session?.user as { id?: string })?.id;

  const comments = await prisma.comment.findMany({
    where: { chapterId },
    include: {
      user: { select: { id: true, name: true, nickname: true } },
      _count: { select: { commentLikes: true } },
      ...(userId ? { commentLikes: { where: { userId }, select: { id: true } } } : {}),
    },
    orderBy: { createdAt: "desc" },
  });

  const result = comments.map((c) => ({
    id: c.id,
    content: c.content,
    createdAt: c.createdAt,
    user: c.user,
    likeCount: c._count.commentLikes,
    liked: userId ? (c as unknown as { commentLikes: { id: string }[] }).commentLikes?.length > 0 : false,
  }));

  return NextResponse.json(result);
}

// 댓글 작성
export async function POST(req: Request, { params }: Params) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }

  const { chapterId } = await params;
  const userId = (session.user as { id: string }).id;
  const { content } = await req.json();

  if (!content || typeof content !== "string" || !content.trim()) {
    return NextResponse.json({ error: "댓글 내용을 입력해주세요." }, { status: 400 });
  }

  const comment = await prisma.comment.create({
    data: {
      content: content.trim(),
      userId,
      chapterId,
    },
    include: {
      user: { select: { id: true, name: true, nickname: true } },
    },
  });

  return NextResponse.json({ ...comment, likeCount: 0, liked: false });
}
