import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { searchParams } = new URL(req.url);
  const includeAll = searchParams.get("all") === "true";

  const chapterFilter = includeAll ? {} : { isDraft: false };

  const book = await prisma.book.findUnique({
    where: { id },
    include: {
      author: true,
      chapters: { where: chapterFilter, orderBy: { orderIndex: "asc" } },
    },
  });

  if (!book) {
    return NextResponse.json({ error: "eBook을 찾을 수 없습니다." }, { status: 404 });
  }

  return NextResponse.json(book);
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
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

  const data = await req.json();
  const updateData: Record<string, unknown> = {};
  if (data.title !== undefined) updateData.title = data.title;
  if (data.description !== undefined) updateData.description = data.description;
  if (data.coverImage !== undefined) updateData.coverImage = data.coverImage;
  if (data.genre !== undefined) updateData.genre = data.genre;

  const updated = await prisma.book.update({
    where: { id },
    data: updateData,
  });

  return NextResponse.json(updated);
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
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

  await prisma.book.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
