import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateCoverUrl } from "@/lib/cover";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q") || "";
  const mine = searchParams.get("mine") === "true";
  const statusFilter = searchParams.get("status"); // "published" | "draft"

  const session = await getServerSession(authOptions);

  const where: Record<string, unknown> = {};

  if (mine && session?.user) {
    where.authorId = (session.user as { id: string }).id;
  } else {
    // 독자용: 발행된 챕터가 1개 이상인 eBook만
    where.chapters = { some: { isDraft: false } };
  }

  if (statusFilter === "published" || statusFilter === "draft") {
    where.status = statusFilter;
  }

  if (q) {
    where.OR = [
      { title: { contains: q } },
      { description: { contains: q } },
      { author: { name: { contains: q } } },
    ];
  }

  const chapterFilter = mine ? { select: { id: true } } : { where: { isDraft: false }, select: { id: true } };

  const books = await prisma.book.findMany({
    where,
    include: { author: true, chapters: chapterFilter },
    orderBy: { updatedAt: "desc" },
  });

  return NextResponse.json(books);
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }

  const { title, description, genre } = await req.json();
  if (!title) {
    return NextResponse.json({ error: "제목을 입력해주세요." }, { status: 400 });
  }

  const userId = (session.user as { id: string }).id;
  const book = await prisma.book.create({
    data: { title, description, genre: genre || "etc", authorId: userId },
  });

  return NextResponse.json(book);
}
