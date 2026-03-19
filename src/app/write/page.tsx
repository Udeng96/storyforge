"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, BookOpen, PenTool, Trash2, Eye, EyeOff } from "lucide-react";
import { getGenre } from "@/lib/genres";

interface Book {
  id: string;
  title: string;
  description: string | null;
  genre: string;
  status: string;
  updatedAt: string;
  chapters: { id: string }[];
}

export default function WritePage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === "unauthenticated") router.push("/auth/login");
  }, [status, router]);

  useEffect(() => {
    if (session) {
      fetch("/api/books?mine=true")
        .then((r) => r.json())
        .then(setBooks)
        .finally(() => setLoading(false));
    }
  }, [session]);

  async function handleDelete(id: string) {
    if (!confirm("정말 삭제하시겠습니까? 모든 챕터가 삭제됩니다.")) return;
    await fetch(`/api/books/${id}`, { method: "DELETE" });
    setBooks(books.filter((b) => b.id !== id));
  }

  async function handleTogglePublish(id: string) {
    const res = await fetch(`/api/books/${id}/publish`, { method: "POST" });
    if (res.ok) {
      const updated = await res.json();
      setBooks(books.map((b) => (b.id === id ? { ...b, status: updated.status } : b)));
    } else {
      const err = await res.json();
      alert(err.error);
    }
  }

  if (status === "loading" || loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-16 text-center text-gray-400">로딩 중...</div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <PenTool className="w-6 h-6 text-indigo-600" /> 내 작품
        </h1>
        <Link
          href="/write/new"
          className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> 새 eBook
        </Link>
      </div>

      {books.length === 0 ? (
        <div className="text-center py-20 bg-gray-50 rounded-2xl">
          <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 mb-4">아직 작성한 eBook이 없습니다.</p>
          <Link
            href="/write/new"
            className="px-6 py-2 bg-indigo-600 text-white rounded-lg text-sm hover:bg-indigo-700 transition"
          >
            첫 번째 eBook 만들기
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {books.map((book) => (
            <div
              key={book.id}
              className="bg-white border border-gray-200 rounded-xl p-6 hover:shadow-md transition"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <Link
                    href={`/write/${book.id}`}
                    className="text-lg font-bold hover:text-indigo-600 transition"
                  >
                    {book.title}
                  </Link>
                  {book.description && (
                    <p className="text-sm text-gray-500 mt-1">{book.description}</p>
                  )}
                  <div className="flex items-center gap-3 mt-3 text-xs text-gray-400">
                    <span className={`px-2 py-0.5 rounded-full font-medium ${getGenre(book.genre).color}`}>
                      {getGenre(book.genre).emoji} {getGenre(book.genre).label}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full font-medium ${
                        book.status === "published"
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {book.status === "published" ? "출판됨" : "초안"}
                    </span>
                    <span>{book.chapters.length}개 챕터</span>
                    <span>{new Date(book.updatedAt).toLocaleDateString("ko-KR")}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleTogglePublish(book.id)}
                    className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition"
                    title={book.status === "published" ? "비공개로 전환" : "출판하기"}
                  >
                    {book.status === "published" ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                  <button
                    onClick={() => handleDelete(book.id)}
                    className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                    title="삭제"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
