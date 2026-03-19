"use client";

import { useParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { ArrowLeft, ChevronLeft, ChevronRight, BookOpen, MessageCircle, Send, Trash2, Heart, ThumbsUp } from "lucide-react";

interface Chapter {
  id: string;
  title: string;
  content: string;
  authorNote: string;
  orderIndex: number;
}

interface Book {
  id: string;
  title: string;
  chapters: Chapter[];
}

interface Comment {
  id: string;
  content: string;
  createdAt: string;
  user: { id: string; name: string; nickname: string | null };
  likeCount: number;
  liked: boolean;
}

export default function ReaderPage() {
  const { data: session } = useSession();
  const params = useParams();
  const bookId = params.id as string;
  const chapterId = params.chapterId as string;

  const [book, setBook] = useState<Book | null>(null);
  const [chapter, setChapter] = useState<Chapter | null>(null);
  const [loading, setLoading] = useState(true);
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [chapterLiked, setChapterLiked] = useState(false);
  const [chapterLikeCount, setChapterLikeCount] = useState(0);

  const currentUserId = (session?.user as { id?: string })?.id;
  const viewCounted = useRef(false);

  useEffect(() => {
    Promise.all([
      fetch(`/api/books/${bookId}`).then((r) => r.json()),
      fetch(`/api/books/${bookId}/chapters/${chapterId}`).then((r) => r.json()),
      fetch(`/api/chapters/${chapterId}/comments`).then((r) => r.json()),
      fetch(`/api/chapters/${chapterId}/like`).then((r) => r.json()),
    ])
      .then(([bookData, chapterData, commentsData, likeData]) => {
        setBook(bookData);
        setChapter(chapterData);
        if (Array.isArray(commentsData)) setComments(commentsData);
        if (likeData) {
          setChapterLiked(likeData.liked || false);
          setChapterLikeCount(likeData.count || 0);
        }
        // 조회수 1번만 증가
        if (!viewCounted.current) {
          viewCounted.current = true;
          fetch(`/api/chapters/${chapterId}/view`, { method: "POST" });
        }
      })
      .finally(() => setLoading(false));
  }, [bookId, chapterId]);

  async function toggleChapterLike() {
    if (!session) return;
    const res = await fetch(`/api/chapters/${chapterId}/like`, { method: "POST" });
    const data = await res.json();
    if (!data.error) {
      setChapterLiked(data.liked);
      setChapterLikeCount(data.count);
    }
  }

  async function toggleCommentLike(commentId: string) {
    if (!session) return;
    const res = await fetch(`/api/comments/${commentId}/like`, { method: "POST" });
    const data = await res.json();
    if (!data.error) {
      setComments((prev) =>
        prev.map((c) =>
          c.id === commentId ? { ...c, liked: data.liked, likeCount: data.count } : c
        )
      );
    }
  }

  async function handleSubmitComment() {
    if (!newComment.trim() || submitting) return;
    setSubmitting(true);
    const res = await fetch(`/api/chapters/${chapterId}/comments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: newComment }),
    });
    const comment = await res.json();
    if (!comment.error) {
      setComments((prev) => [comment, ...prev]);
      setNewComment("");
    }
    setSubmitting(false);
  }

  async function handleDeleteComment(commentId: string) {
    if (!confirm("댓글을 삭제하시겠습니까?")) return;
    await fetch(`/api/chapters/${chapterId}/comments/${commentId}`, { method: "DELETE" });
    setComments((prev) => prev.filter((c) => c.id !== commentId));
  }

  function timeAgo(dateStr: string) {
    const diff = Date.now() - new Date(dateStr).getTime();
    const min = Math.floor(diff / 60000);
    if (min < 1) return "방금 전";
    if (min < 60) return `${min}분 전`;
    const hr = Math.floor(min / 60);
    if (hr < 24) return `${hr}시간 전`;
    const day = Math.floor(hr / 24);
    if (day < 30) return `${day}일 전`;
    return new Date(dateStr).toLocaleDateString("ko-KR");
  }

  if (loading) {
    return <div className="max-w-3xl mx-auto px-4 py-16 text-center text-gray-400">로딩 중...</div>;
  }

  if (!book || !chapter) {
    return <div className="max-w-3xl mx-auto px-4 py-16 text-center text-gray-400">콘텐츠를 찾을 수 없습니다.</div>;
  }

  const sortedChapters = [...book.chapters].sort((a, b) => a.orderIndex - b.orderIndex);
  const currentIndex = sortedChapters.findIndex((c) => c.id === chapterId);
  const prevChapter = currentIndex > 0 ? sortedChapters[currentIndex - 1] : null;
  const nextChapter = currentIndex < sortedChapters.length - 1 ? sortedChapters[currentIndex + 1] : null;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top navigation */}
      <div className="sticky top-16 z-40 bg-white border-b border-gray-200">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link
            href={`/books/${bookId}`}
            className="text-sm text-gray-500 hover:text-indigo-600 flex items-center gap-1"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">{book.title}</span>
            <span className="sm:hidden">목차</span>
          </Link>
          <span className="text-sm text-gray-400">
            {currentIndex + 1} / {sortedChapters.length}
          </span>
        </div>
      </div>

      {/* Reader content */}
      <article className="max-w-3xl mx-auto px-4 py-12">
        <div className="bg-white rounded-2xl shadow-sm p-8 md:p-12">
          <div className="flex items-center gap-2 text-sm text-indigo-600 mb-4">
            <BookOpen className="w-4 h-4" />
            챕터 {currentIndex + 1}
          </div>
          <h1 className="text-3xl font-bold mb-8">{chapter.title || `챕터 ${currentIndex + 1}`}</h1>

          <div
            className="prose prose-lg max-w-none prose-headings:text-gray-900 prose-p:text-gray-700 prose-p:leading-relaxed"
            dangerouslySetInnerHTML={{ __html: chapter.content || "<p class='text-gray-400'>내용이 없습니다.</p>" }}
          />
        </div>

        {/* Author Note */}
        {chapter.authorNote && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 md:p-8 mt-6">
            <p className="text-sm font-medium text-amber-700 mb-2">&#9997;&#65039; 작가의 말</p>
            <p className="text-sm text-amber-900/70 leading-relaxed whitespace-pre-wrap">{chapter.authorNote}</p>
          </div>
        )}

        {/* Chapter Like */}
        <div className="flex justify-center mt-8">
          <button
            onClick={toggleChapterLike}
            disabled={!session}
            className={`flex flex-col items-center gap-2 px-8 py-4 rounded-2xl border-2 transition ${
              chapterLiked
                ? "border-red-300 bg-red-50 text-red-500"
                : "border-gray-200 bg-white text-gray-400 hover:border-red-200 hover:text-red-400"
            } ${!session ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
          >
            <Heart className={`w-8 h-8 ${chapterLiked ? "fill-current" : ""}`} />
            <span className="text-sm font-medium">
              {chapterLikeCount > 0 ? chapterLikeCount : "좋아요"}
            </span>
          </button>
        </div>

        {/* Comments */}
        <div className="bg-white rounded-2xl shadow-sm p-6 md:p-8 mt-6">
          <h3 className="font-semibold text-gray-800 flex items-center gap-2 mb-6">
            <MessageCircle className="w-5 h-5" />
            댓글 {comments.length > 0 && <span className="text-sm text-gray-400">({comments.length})</span>}
          </h3>

          {/* Comment input */}
          {session ? (
            <div className="flex gap-3 mb-6">
              <div className="w-9 h-9 bg-indigo-100 rounded-full flex items-center justify-center shrink-0">
                <span className="text-sm font-bold text-indigo-500">
                  {((session.user as { name?: string })?.name || "?")[0]}
                </span>
              </div>
              <div className="flex-1">
                <textarea
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="댓글을 작성해보세요..."
                  rows={2}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-300 focus:border-transparent outline-none text-sm resize-none"
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSubmitComment();
                    }
                  }}
                />
                <div className="flex justify-end mt-2">
                  <button
                    onClick={handleSubmitComment}
                    disabled={!newComment.trim() || submitting}
                    className="px-4 py-2 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition flex items-center gap-1.5"
                  >
                    <Send className="w-3.5 h-3.5" /> {submitting ? "등록 중..." : "등록"}
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-4 mb-6 bg-gray-50 rounded-xl">
              <p className="text-sm text-gray-500">
                댓글을 작성하려면{" "}
                <Link href="/auth/login" className="text-indigo-600 hover:underline font-medium">
                  로그인
                </Link>
                하세요.
              </p>
            </div>
          )}

          {/* Comment list */}
          {comments.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-8">아직 댓글이 없습니다. 첫 댓글을 남겨보세요!</p>
          ) : (
            <div className="space-y-4">
              {comments.map((comment) => (
                <div key={comment.id} className="flex gap-3 group">
                  <div className="w-9 h-9 bg-gray-100 rounded-full flex items-center justify-center shrink-0">
                    <span className="text-sm font-bold text-gray-400">
                      {(comment.user.nickname || comment.user.name || "?")[0]}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-gray-800">
                        {comment.user.nickname || comment.user.name}
                      </span>
                      <span className="text-xs text-gray-400">{timeAgo(comment.createdAt)}</span>
                      {currentUserId === comment.user.id && (
                        <button
                          onClick={() => handleDeleteComment(comment.id)}
                          className="opacity-0 group-hover:opacity-100 p-1 text-gray-300 hover:text-red-500 transition"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                    <p className="text-sm text-gray-600 mt-1 whitespace-pre-wrap">{comment.content}</p>
                    <button
                      onClick={() => toggleCommentLike(comment.id)}
                      disabled={!session}
                      className={`mt-1.5 flex items-center gap-1 text-xs transition ${
                        comment.liked
                          ? "text-indigo-600"
                          : "text-gray-400 hover:text-indigo-500"
                      } ${!session ? "cursor-not-allowed" : ""}`}
                    >
                      <ThumbsUp className={`w-3.5 h-3.5 ${comment.liked ? "fill-current" : ""}`} />
                      {comment.likeCount > 0 && <span>{comment.likeCount}</span>}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Navigation */}
        <div className="flex items-center justify-between mt-8 gap-4">
          {prevChapter ? (
            <Link
              href={`/books/${bookId}/read/${prevChapter.id}`}
              className="flex items-center gap-2 px-5 py-3 bg-white border border-gray-200 rounded-xl hover:border-indigo-300 hover:bg-indigo-50 transition text-sm"
            >
              <ChevronLeft className="w-4 h-4" />
              <div className="text-left">
                <div className="text-xs text-gray-400">이전 챕터</div>
                <div className="font-medium">{prevChapter.title || `챕터 ${currentIndex}`}</div>
              </div>
            </Link>
          ) : (
            <div />
          )}
          {nextChapter ? (
            <Link
              href={`/books/${bookId}/read/${nextChapter.id}`}
              className="flex items-center gap-2 px-5 py-3 bg-white border border-gray-200 rounded-xl hover:border-indigo-300 hover:bg-indigo-50 transition text-sm"
            >
              <div className="text-right">
                <div className="text-xs text-gray-400">다음 챕터</div>
                <div className="font-medium">{nextChapter.title || `챕터 ${currentIndex + 2}`}</div>
              </div>
              <ChevronRight className="w-4 h-4" />
            </Link>
          ) : (
            <Link
              href={`/books/${bookId}`}
              className="px-5 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition text-sm font-medium"
            >
              읽기 완료
            </Link>
          )}
        </div>
      </article>
    </div>
  );
}
