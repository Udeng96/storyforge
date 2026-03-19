import Link from "next/link";
import { BookOpen, PenTool, Search, Sparkles, Flame, Clock, Trophy, Star } from "lucide-react";
import { prisma } from "@/lib/prisma";
import BookCard from "@/components/books/BookCard";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  // 발행된 챕터가 1개 이상인 것만 노출
  const publishedChapterFilter = { chapters: { some: { isDraft: false } } };
  const chapterInclude = { where: { isDraft: false } };

  const [bestSerials, recentSerials, popularEbooks, recentEbooks] = await Promise.all([
    // BEST 웹소설: 연재중(draft) + 북마크 많은 순
    prisma.book.findMany({
      where: { status: "draft", ...publishedChapterFilter },
      include: { author: true, chapters: chapterInclude, _count: { select: { bookmarks: true } } },
      orderBy: { bookmarks: { _count: "desc" } },
      take: 4,
    }),
    // 최근 올라온 웹소설: 연재중(draft) + 최신 순
    prisma.book.findMany({
      where: { status: "draft", ...publishedChapterFilter },
      include: { author: true, chapters: chapterInclude },
      orderBy: { updatedAt: "desc" },
      take: 4,
    }),
    // 인기 eBook: 출판(published) + 북마크 많은 순
    prisma.book.findMany({
      where: { status: "published", ...publishedChapterFilter },
      include: { author: true, chapters: chapterInclude, _count: { select: { bookmarks: true } } },
      orderBy: { bookmarks: { _count: "desc" } },
      take: 4,
    }),
    // 최근 출판 eBook: 출판(published) + 최신 순
    prisma.book.findMany({
      where: { status: "published", ...publishedChapterFilter },
      include: { author: true, chapters: chapterInclude },
      orderBy: { updatedAt: "desc" },
      take: 4,
    }),
  ]);

  const sections = [
    {
      title: "BEST 웹소설",
      icon: <Trophy className="w-5 h-5" />,
      iconBg: "bg-amber-500/10",
      iconColor: "text-amber-500",
      link: "/books?tab=serial",
      books: bestSerials,
      emptyIcon: <Flame className="w-10 h-10 text-slate-300 mx-auto mb-3" />,
      emptyText: "아직 연재중인 웹소설이 없습니다.",
    },
    {
      title: "최근 올라온 웹소설",
      icon: <Clock className="w-5 h-5" />,
      iconBg: "bg-orange-500/10",
      iconColor: "text-orange-500",
      link: "/books?tab=serial",
      books: recentSerials,
      emptyIcon: <PenTool className="w-10 h-10 text-slate-300 mx-auto mb-3" />,
      emptyText: "아직 연재중인 웹소설이 없습니다.",
    },
    {
      title: "인기 eBook",
      icon: <Star className="w-5 h-5" />,
      iconBg: "bg-emerald-500/10",
      iconColor: "text-emerald-500",
      link: "/books?tab=published",
      books: popularEbooks,
      emptyIcon: <BookOpen className="w-10 h-10 text-slate-300 mx-auto mb-3" />,
      emptyText: "아직 출판된 eBook이 없습니다.",
    },
    {
      title: "최근 출판 eBook",
      icon: <Clock className="w-5 h-5" />,
      iconBg: "bg-green-500/10",
      iconColor: "text-green-500",
      link: "/books?tab=published",
      books: recentEbooks,
      emptyIcon: <BookOpen className="w-10 h-10 text-slate-300 mx-auto mb-3" />,
      emptyText: "아직 출판된 eBook이 없습니다.",
    },
  ];

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-50 via-indigo-50/50 to-white">
        {/* Soft blobs */}
        <div className="absolute top-[-80px] right-[-60px] w-[400px] h-[400px] bg-indigo-100/60 rounded-full blur-3xl" />
        <div className="absolute bottom-[-60px] left-[-40px] w-[300px] h-[300px] bg-amber-100/40 rounded-full blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-4 py-20 md:py-28">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            {/* Left: Text */}
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-indigo-100 rounded-full text-sm text-indigo-600 font-medium mb-6">
                <Sparkles className="w-4 h-4" />
                누구나 작가가 될 수 있는 공간
              </div>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-6 text-slate-900">
                당신의 이야기를<br />
                <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">세상에 전하세요</span>
              </h1>
              <p className="text-lg text-slate-500 mb-8 max-w-lg leading-relaxed">
                웹소설을 연재하고, 완성된 작품을 eBook으로 출판하세요.
                독자와 작가가 함께 만드는 이야기 플랫폼.
              </p>
              <div className="flex flex-col sm:flex-row gap-3">
                <Link
                  href="/books"
                  className="px-6 py-3 bg-slate-900 text-white rounded-xl font-semibold hover:bg-slate-800 transition flex items-center justify-center gap-2"
                >
                  <Search className="w-5 h-5" /> 둘러보기
                </Link>
                <Link
                  href="/write/new"
                  className="px-6 py-3 bg-white text-slate-700 rounded-xl font-semibold hover:bg-slate-50 transition flex items-center justify-center gap-2 border border-slate-200 shadow-sm"
                >
                  <PenTool className="w-5 h-5" /> 글쓰기 시작
                </Link>
              </div>
            </div>

            {/* Right: Feature cards */}
            <div className="hidden md:grid grid-cols-2 gap-4">
              <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm hover:shadow-md transition">
                <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center mb-3">
                  <BookOpen className="w-5 h-5 text-indigo-600" />
                </div>
                <h3 className="font-semibold text-slate-800 mb-1">편안한 읽기</h3>
                <p className="text-sm text-slate-400">몰입감 있는 리더 뷰</p>
              </div>
              <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm hover:shadow-md transition mt-8">
                <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center mb-3">
                  <PenTool className="w-5 h-5 text-amber-600" />
                </div>
                <h3 className="font-semibold text-slate-800 mb-1">강력한 에디터</h3>
                <p className="text-sm text-slate-400">리치 텍스트로 작품 집필</p>
              </div>
              <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm hover:shadow-md transition">
                <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center mb-3">
                  <Sparkles className="w-5 h-5 text-emerald-600" />
                </div>
                <h3 className="font-semibold text-slate-800 mb-1">출판 & 공유</h3>
                <p className="text-sm text-slate-400">한 클릭으로 세상에 공개</p>
              </div>
              <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm hover:shadow-md transition mt-8">
                <div className="w-10 h-10 bg-pink-100 rounded-xl flex items-center justify-center mb-3">
                  <Flame className="w-5 h-5 text-pink-600" />
                </div>
                <h3 className="font-semibold text-slate-800 mb-1">웹소설 연재</h3>
                <p className="text-sm text-slate-400">챕터별 연재 시스템</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4 Sections */}
      <div className="bg-slate-50 pt-12 pb-4">
        {sections.map((section, idx) => (
          <section key={section.title} className={`max-w-7xl mx-auto px-4 ${idx < sections.length - 1 ? "mb-12" : "mb-8"}`}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold flex items-center gap-3 text-slate-800">
                <span className={`w-9 h-9 ${section.iconBg} rounded-xl flex items-center justify-center ${section.iconColor}`}>
                  {section.icon}
                </span>
                {section.title}
              </h2>
              <Link href={section.link} className="text-sm text-slate-500 hover:text-slate-800 transition flex items-center gap-1">
                전체보기 <span>&rarr;</span>
              </Link>
            </div>

            {section.books.length > 0 ? (
              <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
                {section.books.map((book) => (
                  <BookCard
                    key={book.id}
                    id={book.id}
                    title={book.title}
                    description={book.description}
                    coverImage={book.coverImage}
                    genre={book.genre}
                    authorName={book.author.nickname || book.author.name}
                    chapterCount={book.chapters.length}
                    status={book.status}
                    updatedAt={book.updatedAt.toISOString()}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-10 bg-white border border-slate-200 rounded-2xl">
                {section.emptyIcon}
                <p className="text-slate-400 text-sm">{section.emptyText}</p>
              </div>
            )}
          </section>
        ))}
      </div>
    </div>
  );
}
