"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { BookOpen, User, Calendar, BookmarkPlus, BookmarkCheck, ChevronRight, Eye } from "lucide-react";
import CoverImage from "@/components/books/CoverImage";
import { getGenre } from "@/lib/genres";

interface Chapter {
  id: string;
  title: string;
  orderIndex: number;
}

interface Book {
  id: string;
  title: string;
  description: string | null;
  coverImage: string | null;
  genre: string;
  status: string;
  createdAt: string;
  author: { id: string; name: string; bio: string | null };
  chapters: Chapter[];
}

export default function BookDetailPage() {
  const params = useParams();
  const bookId = params.id as string;
  const { data: session } = useSession();
  const [book, setBook] = useState<Book | null>(null);
  const [loading, setLoading] = useState(true);
  const [bookmarked, setBookmarked] = useState(false);
  const [bookmarkLoading, setBookmarkLoading] = useState(false);

  useEffect(() => {
    fetch(`/api/books/${bookId}`)
      .then((r) => r.json())
      .then(setBook)
      .finally(() => setLoading(false));
  }, [bookId]);

  useEffect(() => {
    if (session) {
      fetch("/api/bookmarks")
        .then((r) => r.json())
        .then((bms: { book: { id: string } }[]) => {
          setBookmarked(bms.some((bm) => bm.book.id === bookId));
        });
    }
  }, [session, bookId]);

  async function toggleBookmark() {
    if (!session) return;
    setBookmarkLoading(true);
    const res = await fetch("/api/bookmarks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bookId }),
    });
    const data = await res.json();
    setBookmarked(data.bookmarked);
    setBookmarkLoading(false);
  }

  if (loading) {
    return <div className="max-w-4xl mx-auto px-4 py-16 text-center text-gray-400">로딩 중...</div>;
  }

  if (!book) {
    return <div className="max-w-4xl mx-auto px-4 py-16 text-center text-gray-400">eBook을 찾을 수 없습니다.</div>;
  }

  const sortedChapters = [...book.chapters].sort((a, b) => a.orderIndex - b.orderIndex);

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Book Header */}
      <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl p-8 mb-8">
        <div className="flex flex-col md:flex-row gap-8">
          {/* Cover */}
          <div className="w-48 h-64 rounded-xl overflow-hidden shrink-0 mx-auto md:mx-0 shadow-lg">
            <CoverImage title={book.title} coverImage={book.coverImage} />
          </div>

          <div className="flex-1">
            <div className="flex items-center gap-2 mb-3">
              <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${getGenre(book.genre).color}`}>
                {getGenre(book.genre).emoji} {getGenre(book.genre).label}
              </span>
              <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${book.status === "published" ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}`}>
                {book.status === "published" ? "완결" : "연재중"}
              </span>
            </div>
            <h1 className="text-3xl font-bold mb-2">{book.title}</h1>
            {book.description && (
              <p className="text-gray-600 mb-4">{book.description}</p>
            )}
            <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 mb-6">
              <span className="flex items-center gap-1">
                <User className="w-4 h-4" /> {book.author.nickname || book.author.name}
              </span>
              <span className="flex items-center gap-1">
                <Calendar className="w-4 h-4" /> {new Date(book.createdAt).toLocaleDateString("ko-KR")}
              </span>
              <span>{sortedChapters.length}개 챕터</span>
            </div>

            <div className="flex gap-3">
              {sortedChapters.length > 0 && (
                <Link
                  href={`/books/${bookId}/read/${sortedChapters[0].id}`}
                  className="px-6 py-2.5 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition"
                >
                  읽기 시작
                </Link>
              )}
              {session && (
                <button
                  onClick={toggleBookmark}
                  disabled={bookmarkLoading}
                  className={`px-4 py-2.5 rounded-lg font-medium transition flex items-center gap-2 ${
                    bookmarked
                      ? "bg-yellow-100 text-yellow-700 hover:bg-yellow-200"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  {bookmarked ? (
                    <>
                      <BookmarkCheck className="w-4 h-4" /> 북마크됨
                    </>
                  ) : (
                    <>
                      <BookmarkPlus className="w-4 h-4" /> 북마크
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Chapter List */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
          <h2 className="font-semibold">목차</h2>
        </div>
        {sortedChapters.length === 0 ? (
          <div className="p-8 text-center text-gray-400">아직 챕터가 없습니다.</div>
        ) : (
          <div className="divide-y divide-gray-100">
            {sortedChapters.map((chapter, idx) => (
              <Link
                key={chapter.id}
                href={`/books/${bookId}/read/${chapter.id}`}
                className="flex items-center px-6 py-4 hover:bg-indigo-50 transition group"
              >
                <span className="text-sm text-gray-400 w-10">{idx + 1}.</span>
                <span className="flex-1 font-medium text-gray-700 group-hover:text-indigo-600">
                  {chapter.title || <span className="text-gray-400 italic">제목 없음</span>}
                </span>
                <span className="flex items-center gap-1 text-xs text-gray-400 mr-3">
                  <Eye className="w-3.5 h-3.5" /> {chapter.viewCount || 0}
                </span>
                <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-indigo-400" />
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
