"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import BookCard from "@/components/books/BookCard";
import { Bookmark, BookOpen } from "lucide-react";

interface BookmarkItem {
  id: string;
  book: {
    id: string;
    title: string;
    description: string | null;
    coverImage: string | null;
    status: string;
    updatedAt: string;
    author: { name: string };
    chapters: { id: string }[];
  };
}

export default function BookmarksPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === "unauthenticated") router.push("/auth/login");
  }, [status, router]);

  useEffect(() => {
    if (session) {
      fetch("/api/bookmarks")
        .then((r) => r.json())
        .then(setBookmarks)
        .finally(() => setLoading(false));
    }
  }, [session]);

  if (status === "loading" || loading) {
    return <div className="max-w-7xl mx-auto px-4 py-16 text-center text-gray-400">로딩 중...</div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-8 flex items-center gap-2">
        <Bookmark className="w-6 h-6 text-yellow-500" /> 내 북마크
      </h1>

      {bookmarks.length === 0 ? (
        <div className="text-center py-20 bg-gray-50 rounded-2xl">
          <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">북마크한 eBook이 없습니다.</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {bookmarks.map((bm) => (
            <BookCard
              key={bm.id}
              id={bm.book.id}
              title={bm.book.title}
              description={bm.book.description}
              coverImage={bm.book.coverImage}
              authorName={bm.book.author.nickname || bm.book.author.name}
              chapterCount={bm.book.chapters.length}
              status={bm.book.status}
              updatedAt={bm.book.updatedAt}
            />
          ))}
        </div>
      )}
    </div>
  );
}
