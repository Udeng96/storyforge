import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }

  const userId = (session.user as { id: string }).id;
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, name: true, nickname: true, email: true, bio: true },
  });

  return NextResponse.json(user);
}

export async function PUT(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }

  try {
    const userId = (session.user as { id: string }).id;
    const data = await req.json();

    const updateData: Record<string, string | null> = {};
    if (data.nickname !== undefined) updateData.nickname = data.nickname || null;
    if (data.bio !== undefined) updateData.bio = data.bio || null;

    const updated = await prisma.user.update({
      where: { id: userId },
      data: updateData,
      select: { id: true, name: true, nickname: true, email: true, bio: true },
    });

    return NextResponse.json(updated);
  } catch (err) {
    console.error("Profile update error:", err);
    return NextResponse.json({ error: "프로필 업데이트 실패" }, { status: 500 });
  }
}
