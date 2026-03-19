"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState, Suspense } from "react";
import BookCard from "@/components/books/BookCard";
import { Search, BookOpen, PenTool } from "lucide-react";

interface Book {
  id: string;
  title: string;
  description: string | null;
  coverImage: string | null;
  genre: string;
  status: string;
  updatedAt: string;
  author: { name: string };
  chapters: { id: string }[];
}

type Tab = "all" | "published" | "serial";

function BooksContent() {
  const searchParams = useSearchParams();
  const q = searchParams.get("q") || "";
  const initialTab = (searchParams.get("tab") as Tab) || "all";
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState(q);
  const [tab, setTab] = useState<Tab>(initialTab);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (tab === "published") params.set("status", "published");
    if (tab === "serial") params.set("status", "draft");
    fetch(`/api/books?${params}`)
      .then((r) => r.json())
      .then(setBooks)
      .finally(() => setLoading(false));
  }, [q, tab]);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (tab !== "all") params.set("tab", tab);
    window.history.pushState({}, "", `/books${params.toString() ? `?${params}` : ""}`);
    setLoading(true);
    const apiParams = new URLSearchParams();
    if (query.trim()) apiParams.set("q", query.trim());
    if (tab === "published") apiParams.set("status", "published");
    if (tab === "serial") apiParams.set("status", "draft");
    fetch(`/api/books?${apiParams}`)
      .then((r) => r.json())
      .then(setBooks)
      .finally(() => setLoading(false));
  }

  function handleTabChange(newTab: Tab) {
    setTab(newTab);
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (newTab !== "all") params.set("tab", newTab);
    window.history.pushState({}, "", `/books${params.toString() ? `?${params}` : ""}`);
  }

  const tabs: { key: Tab; label: string; icon: React.ReactNode }[] = [
    { key: "all", label: "전체", icon: null },
    { key: "published", label: "출판 eBook", icon: <BookOpen className="w-4 h-4" /> },
    { key: "serial", label: "연재중 웹소설", icon: <PenTool className="w-4 h-4" /> },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">둘러보기</h1>

      {/* Search */}
      <form onSubmit={handleSearch} className="mb-6">
        <div className="relative max-w-lg">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="제목, 작가로 검색..."
            className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
          />
        </div>
      </form>

      {/* Tabs */}
      <div className="flex gap-2 mb-8">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => handleTabChange(t.key)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition flex items-center gap-1.5 ${
              tab === t.key
                ? "bg-indigo-600 text-white"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            {t.icon}
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-16 text-gray-400">로딩 중...</div>
      ) : books.length === 0 ? (
        <div className="text-center py-16">
          <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">
            {q
              ? `"${q}"에 대한 검색 결과가 없습니다.`
              : tab === "published"
                ? "아직 출판된 eBook이 없습니다."
                : tab === "serial"
                  ? "아직 연재중인 웹소설이 없습니다."
                  : "아직 등록된 작품이 없습니다."}
          </p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {books.map((book) => (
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
              updatedAt={book.updatedAt}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function BooksPage() {
  return (
    <Suspense fallback={<div className="max-w-7xl mx-auto px-4 py-16 text-center text-gray-400">로딩 중...</div>}>
      <BooksContent />
    </Suspense>
  );
}
