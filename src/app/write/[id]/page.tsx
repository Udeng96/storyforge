"use client";

import { useSession } from "next-auth/react";
import { useRouter, useParams } from "next/navigation";
import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import {
  Plus, GripVertical, Trash2, Edit3, ArrowLeft, Save,
  RefreshCw, Upload, ImageOff, Sparkles, BookOpen,
} from "lucide-react";
import CoverImage from "@/components/books/CoverImage";
import { genres } from "@/lib/genres";

interface Chapter {
  id: string;
  title: string;
  isDraft: boolean;
  orderIndex: number;
}

interface Book {
  id: string;
  title: string;
  description: string | null;
  coverImage: string | null;
  genre: string;
  status: string;
  chapters: Chapter[];
}

export default function EditBookPage() {
  const { data: session, status: authStatus } = useSession();
  const router = useRouter();
  const params = useParams();
  const bookId = params.id as string;
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [book, setBook] = useState<Book | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [genre, setGenre] = useState("etc");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [coverLoading, setCoverLoading] = useState(false);

  useEffect(() => {
    if (authStatus === "unauthenticated") router.push("/auth/login");
  }, [authStatus, router]);

  useEffect(() => {
    if (session && bookId) {
      fetch(`/api/books/${bookId}?all=true`)
        .then((r) => r.json())
        .then((data) => {
          setBook(data);
          setTitle(data.title);
          setDescription(data.description || "");
          setGenre(data.genre || "etc");
        })
        .finally(() => setLoading(false));
    }
  }, [session, bookId]);

  async function handleSave() {
    setSaving(true);
    const res = await fetch(`/api/books/${bookId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, description: description || null, genre }),
    });
    if (res.ok) {
      const updated = await res.json();
      setBook((b) => b ? { ...b, title: updated.title, description: updated.description, genre: updated.genre } : b);
    }
    setSaving(false);
  }

  async function handleAICover() {
    setCoverLoading(true);
    const res = await fetch(`/api/books/${bookId}/cover`, { method: "POST" });
    if (res.ok) {
      const updated = await res.json();
      setBook((b) => b ? { ...b, coverImage: updated.coverImage } : b);
    }
    setCoverLoading(false);
  }

  async function handleUploadCover(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setCoverLoading(true);

    const formData = new FormData();
    formData.append("file", file);

    const uploadRes = await fetch("/api/upload", { method: "POST", body: formData });
    if (uploadRes.ok) {
      const { url } = await uploadRes.json();
      const res = await fetch(`/api/books/${bookId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ coverImage: url }),
      });
      if (res.ok) {
        setBook((b) => b ? { ...b, coverImage: url } : b);
      }
    }
    setCoverLoading(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  async function handleRemoveCover() {
    setCoverLoading(true);
    const res = await fetch(`/api/books/${bookId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ coverImage: null }),
    });
    if (res.ok) {
      setBook((b) => b ? { ...b, coverImage: null } : b);
    }
    setCoverLoading(false);
  }

  async function handleAddChapter() {
    const res = await fetch(`/api/books/${bookId}/chapters`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: "" }),
    });
    if (res.ok) {
      const chapter = await res.json();
      setBook((b) => b ? { ...b, chapters: [...b.chapters, chapter] } : b);
      router.push(`/write/${bookId}/chapter/${chapter.id}`);
    }
  }

  async function handleDeleteChapter(chapterId: string) {
    if (!confirm("챕터를 삭제하시겠습니까?")) return;
    await fetch(`/api/books/${bookId}/chapters/${chapterId}`, { method: "DELETE" });
    setBook((b) => b ? { ...b, chapters: b.chapters.filter((c) => c.id !== chapterId) } : b);
  }

  if (loading) {
    return <div className="max-w-4xl mx-auto px-4 py-16 text-center text-gray-400">로딩 중...</div>;
  }

  if (!book) {
    return <div className="max-w-4xl mx-auto px-4 py-16 text-center text-gray-400">eBook을 찾을 수 없습니다.</div>;
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <Link href="/write" className="text-sm text-gray-500 hover:text-indigo-600 flex items-center gap-1 mb-6">
        <ArrowLeft className="w-4 h-4" /> 내 작품으로 돌아가기
      </Link>

      {/* Book Info */}
      <div className="bg-white border border-gray-200 rounded-xl p-6 mb-8">
        <h2 className="text-sm font-medium text-gray-500 mb-4">eBook 정보</h2>
        <div className="flex flex-col md:flex-row gap-6">
          {/* Cover */}
          <div className="shrink-0">
            <div className="w-40 h-52 rounded-xl overflow-hidden border border-gray-200 bg-slate-50">
              {coverLoading ? (
                <div className="w-full h-full flex items-center justify-center">
                  <RefreshCw className="w-6 h-6 text-slate-300 animate-spin" />
                </div>
              ) : book.coverImage ? (
                <CoverImage title={book.title} coverImage={book.coverImage} />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-slate-100 to-slate-200 flex flex-col items-center justify-center gap-2">
                  <BookOpen className="w-8 h-8 text-slate-300" />
                  <span className="text-[11px] text-slate-400">기본 이미지</span>
                </div>
              )}
            </div>

            {/* Cover Actions */}
            <div className="mt-3 space-y-1.5 w-40">
              <button
                onClick={handleAICover}
                disabled={coverLoading}
                className="w-full px-3 py-2 text-xs font-medium text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition flex items-center justify-center gap-1.5 disabled:opacity-50"
              >
                <Sparkles className="w-3.5 h-3.5" />
                AI 커버 생성
              </button>
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={coverLoading}
                className="w-full px-3 py-2 text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition flex items-center justify-center gap-1.5 disabled:opacity-50"
              >
                <Upload className="w-3.5 h-3.5" />
                직접 업로드
              </button>
              {book.coverImage && (
                <button
                  onClick={handleRemoveCover}
                  disabled={coverLoading}
                  className="w-full px-3 py-2 text-xs font-medium text-red-500 bg-red-50 hover:bg-red-100 rounded-lg transition flex items-center justify-center gap-1.5 disabled:opacity-50"
                >
                  <ImageOff className="w-3.5 h-3.5" />
                  기본화면으로
                </button>
              )}
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleUploadCover}
              className="hidden"
            />
          </div>

          {/* Info Fields */}
          <div className="flex-1 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">제목</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-lg font-bold"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">설명</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-sm resize-none"
                placeholder="eBook에 대한 설명을 입력하세요"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-2">장르</label>
              <div className="flex flex-wrap gap-1.5">
                {genres.map((g) => (
                  <button
                    key={g.value}
                    type="button"
                    onClick={() => setGenre(g.value)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition border ${
                      genre === g.value
                        ? "border-indigo-500 bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200"
                        : "border-gray-200 bg-white text-gray-500 hover:bg-gray-50"
                    }`}
                  >
                    {g.emoji} {g.label}
                  </button>
                ))}
              </div>
            </div>
            <button
              onClick={handleSave}
              disabled={saving}
              className="px-5 py-2.5 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition flex items-center gap-2"
            >
              <Save className="w-4 h-4" /> {saving ? "저장 중..." : "정보 저장"}
            </button>
          </div>
        </div>
      </div>

      {/* Chapters */}
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-medium text-gray-500">챕터 목록</h2>
          <button
            onClick={handleAddChapter}
            className="px-3 py-1.5 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-700 transition flex items-center gap-1"
          >
            <Plus className="w-4 h-4" /> 새 챕터
          </button>
        </div>

        {book.chapters.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <p className="mb-2">아직 챕터가 없습니다.</p>
            <p className="text-sm">위의 &quot;새 챕터&quot; 버튼을 눌러 시작하세요.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {book.chapters
              .sort((a, b) => a.orderIndex - b.orderIndex)
              .map((chapter, idx) => (
                <div
                  key={chapter.id}
                  className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg hover:bg-indigo-50 transition group"
                >
                  <GripVertical className="w-4 h-4 text-gray-300" />
                  <span className="text-sm text-gray-400 w-8">{idx + 1}.</span>
                  <Link
                    href={`/write/${bookId}/chapter/${chapter.id}`}
                    className="flex-1 text-sm font-medium text-gray-700 hover:text-indigo-600 flex items-center gap-2"
                  >
                    {chapter.title || <span className="text-gray-400 italic">제목 없음</span>}
                    {chapter.isDraft && (
                      <span className="px-1.5 py-0.5 text-[10px] font-medium bg-amber-100 text-amber-600 rounded">
                        임시저장
                      </span>
                    )}
                  </Link>
                  <Link
                    href={`/write/${bookId}/chapter/${chapter.id}`}
                    className="p-1.5 text-gray-400 hover:text-indigo-600 rounded opacity-0 group-hover:opacity-100 transition"
                  >
                    <Edit3 className="w-4 h-4" />
                  </Link>
                  <button
                    onClick={() => handleDeleteChapter(chapter.id)}
                    className="p-1.5 text-gray-400 hover:text-red-600 rounded opacity-0 group-hover:opacity-100 transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
          </div>
        )}
      </div>
    </div>
  );
}
