import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }

  const { text } = await req.json();
  if (!text || typeof text !== "string") {
    return NextResponse.json({ error: "텍스트가 필요합니다." }, { status: 400 });
  }

  // 요청 시점에 환경변수 읽기
  const apiKey = process.env["ANTHROPIC_API_KEY"];
  if (!apiKey) {
    return NextResponse.json({ error: "ANTHROPIC_API_KEY가 설정되지 않았습니다." }, { status: 500 });
  }

  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-haiku-4-5-20251001",
        max_tokens: 4096,
        messages: [
          {
            role: "user",
            content: `당신은 한국어 맞춤법·문법 교정 전문가입니다.

아래 HTML 형식의 글에서 맞춤법, 띄어쓰기, 문법 오류만 교정해주세요.

규칙:
- HTML 태그 구조는 절대 변경하지 마세요
- 문체나 표현은 바꾸지 마세요
- 오타, 맞춤법, 띄어쓰기, 조사 오류만 수정하세요
- 교정된 전체 HTML을 그대로 반환하세요
- 설명 없이 교정된 HTML만 출력하세요

글:
${text}`,
          },
        ],
      }),
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      console.error("Anthropic API error:", res.status, errData);
      return NextResponse.json(
        { error: `AI API 오류 (${res.status}): ${errData?.error?.message || "알 수 없는 오류"}` },
        { status: 500 }
      );
    }

    const data = await res.json();
    const corrected =
      data.content?.[0]?.type === "text" ? data.content[0].text : "";

    return NextResponse.json({ corrected });
  } catch (err: unknown) {
    const errMsg = err instanceof Error ? err.message : "AI 교정 중 오류가 발생했습니다.";
    console.error("Proofread error:", errMsg);
    return NextResponse.json({ error: errMsg }, { status: 500 });
  }
}
