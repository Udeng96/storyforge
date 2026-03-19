import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

type Params = { params: Promise<{ id: string; chapterId: string }> };

export async function GET(req: Request, { params }: Params) {
  const { searchParams } = new URL(req.url);
  const mode = searchParams.get("mode"); // "edit" = 작가용(초안), 기본 = 독자용(발행본)
  const { chapterId } = await params;
  const chapter = await prisma.chapter.findUnique({ where: { id: chapterId } });

  if (!chapter) {
    return NextResponse.json({ error: "챕터를 찾을 수 없습니다." }, { status: 404 });
  }

  if (mode === "edit") {
    // 작가용: 초안이 있으면 초안을, 없으면 발행본을 반환
    return NextResponse.json({
      ...chapter,
      editTitle: chapter.draftTitle ?? chapter.title,
      editContent: chapter.draftContent ?? chapter.content,
      editAuthorNote: chapter.draftAuthorNote ?? chapter.authorNote,
    });
  }

  // 독자용: 발행된 메인 필드만
  return NextResponse.json(chapter);
}

export async function PUT(req: Request, { params }: Params) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }

  const { id, chapterId } = await params;
  const userId = (session.user as { id: string }).id;
  const book = await prisma.book.findUnique({ where: { id } });

  if (!book || book.authorId !== userId) {
    return NextResponse.json({ error: "권한이 없습니다." }, { status: 403 });
  }

  const data = await req.json();
  const action = data.action; // "draft" | "publish" | undefined(자동저장)

  if (action === "publish") {
    // 발행: 초안(또는 전달된 값)을 메인 필드로 복사
    const chapter = await prisma.chapter.findUnique({ where: { id: chapterId } });
    if (!chapter) {
      return NextResponse.json({ error: "챕터를 찾을 수 없습니다." }, { status: 404 });
    }

    const publishTitle = data.title ?? chapter.draftTitle ?? chapter.title;
    const publishContent = data.content ?? chapter.draftContent ?? chapter.content;
    const publishNote = data.authorNote ?? chapter.draftAuthorNote ?? chapter.authorNote;

    const updated = await prisma.chapter.update({
      where: { id: chapterId },
      data: {
        title: publishTitle,
        content: publishContent,
        authorNote: publishNote,
        draftTitle: null,
        draftContent: null,
        draftAuthorNote: null,
        isDraft: false,
        hasDraftChanges: false,
      },
    });
    return NextResponse.json(updated);
  }

  // 임시저장 또는 자동저장: draft 필드에 저장
  const updateData: Record<string, unknown> = {};
  if (data.title !== undefined) updateData.draftTitle = data.title;
  if (data.content !== undefined) updateData.draftContent = data.content;
  if (data.authorNote !== undefined) updateData.draftAuthorNote = data.authorNote;
  if (data.orderIndex !== undefined) updateData.orderIndex = data.orderIndex;
  updateData.hasDraftChanges = true;

  const updated = await prisma.chapter.update({
    where: { id: chapterId },
    data: updateData,
  });

  return NextResponse.json(updated);
}

export async function DELETE(req: Request, { params }: Params) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }

  const { id, chapterId } = await params;
  const userId = (session.user as { id: string }).id;
  const book = await prisma.book.findUnique({ where: { id } });

  if (!book || book.authorId !== userId) {
    return NextResponse.json({ error: "권한이 없습니다." }, { status: 403 });
  }

  await prisma.chapter.delete({ where: { id: chapterId } });
  return NextResponse.json({ success: true });
}
