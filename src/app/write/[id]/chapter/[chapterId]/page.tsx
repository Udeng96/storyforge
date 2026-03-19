"use client";

import { useSession } from "next-auth/react";
import { useRouter, useParams } from "next/navigation";
import { useEffect, useState, useCallback, useRef } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { ArrowLeft, Save, Check, Send, FileEdit, X, RotateCcw, Sparkles, Loader2 } from "lucide-react";

const TipTapEditor = dynamic(() => import("@/components/editor/TipTapEditor"), {
  ssr: false,
  loading: () => <div className="border border-gray-200 rounded-xl bg-white p-8 text-center text-gray-400">에디터 로딩 중...</div>,
});

interface DraftSnapshot {
  title: string;
  content: string;
  authorNote: string;
  savedAt: string; // ISO string
}

export default function ChapterEditorPage() {
  const { status: authStatus } = useSession();
  const router = useRouter();
  const params = useParams();
  const bookId = params.id as string;
  const chapterId = params.chapterId as string;

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [authorNote, setAuthorNote] = useState("");
  const [isDraft, setIsDraft] = useState(true);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");
  const [draftSnapshot, setDraftSnapshot] = useState<DraftSnapshot | null>(null);
  const [showDraftPanel, setShowDraftPanel] = useState(false);
  const [proofreading, setProofreading] = useState(false);
  const autoSaveTimer = useRef<NodeJS.Timeout | null>(null);
  const editorKey = useRef(0);

  useEffect(() => {
    if (authStatus === "unauthenticated") router.push("/auth/login");
  }, [authStatus, router]);

  useEffect(() => {
    fetch(`/api/books/${bookId}/chapters/${chapterId}?mode=edit`)
      .then((r) => r.json())
      .then((data) => {
        setTitle(data.editTitle || data.title);
        setContent(data.editContent || data.content || "");
        setAuthorNote(data.editAuthorNote || data.authorNote || "");
        setIsDraft(data.isDraft !== false);

        // 발행된 챕터에 초안 변경사항이 있으면 스냅샷 저장
        if (data.hasDraftChanges && data.draftContent !== null) {
          setDraftSnapshot({
            title: data.draftTitle ?? data.title,
            content: data.draftContent ?? data.content,
            authorNote: data.draftAuthorNote ?? data.authorNote,
            savedAt: data.updatedAt,
          });
        }
      })
      .finally(() => setLoading(false));
  }, [bookId, chapterId]);

  const saveDraft = useCallback(
    async (titleVal: string, contentVal: string, noteVal: string) => {
      setSaving(true);
      const res = await fetch(`/api/books/${bookId}/chapters/${chapterId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: titleVal,
          content: contentVal,
          authorNote: noteVal,
          action: "draft",
        }),
      });
      const data = await res.json();
      setSaving(false);
      setSaved(true);
      setSaveMessage("임시저장됨");
      setTimeout(() => setSaved(false), 2000);

      // 스냅샷 업데이트
      const now = new Date().toISOString();
      setDraftSnapshot({
        title: titleVal,
        content: contentVal,
        authorNote: noteVal,
        savedAt: now,
      });

      return data;
    },
    [bookId, chapterId]
  );

  const publish = useCallback(
    async (titleVal: string, contentVal: string, noteVal: string) => {
      setSaving(true);
      await fetch(`/api/books/${bookId}/chapters/${chapterId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: titleVal,
          content: contentVal,
          authorNote: noteVal,
          action: "publish",
        }),
      });
      setIsDraft(false);
      setSaving(false);
      setSaved(true);
      setSaveMessage("발행됨");
      // 발행 후 초안 기록 삭제
      setDraftSnapshot(null);
      setShowDraftPanel(false);
      setTimeout(() => {
        setSaved(false);
        router.push(`/write/${bookId}`);
      }, 1000);
    },
    [bookId, chapterId]
  );

  function scheduleAutoSave(t: string, c: string, n: string) {
    if (autoSaveTimer.current) clearTimeout(autoSaveTimer.current);
    autoSaveTimer.current = setTimeout(() => saveDraft(t, c, n), 3000);
  }

  function handleContentChange(html: string) {
    setContent(html);
    scheduleAutoSave(title, html, authorNote);
  }

  function handleTitleChange(val: string) {
    setTitle(val);
    scheduleAutoSave(val, content, authorNote);
  }

  function handleNoteChange(val: string) {
    setAuthorNote(val);
    scheduleAutoSave(title, content, val);
  }

  async function proofread() {
    if (!content || proofreading) return;
    setProofreading(true);
    try {
      const res = await fetch("/api/ai/proofread", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: content }),
      });
      const data = await res.json();
      if (data.error) {
        alert(data.error);
        return;
      }
      setContent(data.corrected);
      editorKey.current += 1;
      setSaved(true);
      setSaveMessage("교정 완료");
      setTimeout(() => setSaved(false), 2000);
    } catch {
      alert("교정 중 오류가 발생했습니다.");
    } finally {
      setProofreading(false);
    }
  }

  function loadDraft() {
    if (!draftSnapshot) return;
    setTitle(draftSnapshot.title);
    setContent(draftSnapshot.content);
    setAuthorNote(draftSnapshot.authorNote);
    editorKey.current += 1;
    setShowDraftPanel(false);
  }

  function formatDate(iso: string) {
    const d = new Date(iso);
    return d.toLocaleDateString("ko-KR", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  function stripHtml(html: string) {
    if (typeof document === "undefined") return html;
    const div = document.createElement("div");
    div.innerHTML = html;
    return div.textContent || div.innerText || "";
  }

  if (loading) {
    return <div className="max-w-4xl mx-auto px-4 py-16 text-center text-gray-400">로딩 중...</div>;
  }

  return (
    <div className="flex gap-0">
      {/* Main editor area */}
      <div className={`flex-1 transition-all duration-300 ${showDraftPanel ? "mr-[380px]" : ""}`}>
        <div className="max-w-4xl mx-auto px-4 py-8">
          {/* Top bar */}
          <div className="flex items-center justify-between mb-6">
            <Link
              href={`/write/${bookId}`}
              className="text-sm text-gray-500 hover:text-indigo-600 flex items-center gap-1"
            >
              <ArrowLeft className="w-4 h-4" /> 챕터 목록
            </Link>
            <div className="flex items-center gap-2">
              {saved && (
                <span className="text-sm text-green-600 flex items-center gap-1 mr-1">
                  <Check className="w-4 h-4" /> {saveMessage}
                </span>
              )}
              {isDraft && (
                <span className="text-xs text-amber-600 bg-amber-50 px-2 py-1 rounded-full font-medium">
                  미발행
                </span>
              )}
              {!isDraft && draftSnapshot && (
                <span className="text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded-full font-medium">
                  수정 중
                </span>
              )}
              <button
                onClick={async () => {
                  await saveDraft(title, content, authorNote);
                  setShowDraftPanel(true);
                }}
                disabled={saving}
                className="px-3 py-2 bg-slate-100 text-slate-600 text-sm rounded-lg hover:bg-slate-200 disabled:opacity-50 transition flex items-center gap-1.5"
              >
                <FileEdit className="w-4 h-4" /> 임시저장
              </button>
              {draftSnapshot && !showDraftPanel && (
                <button
                  onClick={() => setShowDraftPanel(true)}
                  className="px-3 py-2 bg-blue-50 text-blue-600 text-sm rounded-lg hover:bg-blue-100 transition flex items-center gap-1.5"
                >
                  <Save className="w-4 h-4" /> 임시저장 보기
                </button>
              )}
              <button
                onClick={() => {
                  const msg = isDraft
                    ? "이 챕터를 발행하시겠습니까? 독자에게 공개됩니다."
                    : "변경사항을 발행하시겠습니까?";
                  if (confirm(msg)) {
                    publish(title, content, authorNote);
                  }
                }}
                disabled={saving}
                className="px-3 py-2 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition flex items-center gap-1.5"
              >
                <Send className="w-4 h-4" /> {isDraft ? "발행하기" : "발행"}
              </button>
            </div>
          </div>

          {/* Chapter title */}
          <input
            type="text"
            value={title}
            onChange={(e) => handleTitleChange(e.target.value)}
            className="w-full text-3xl font-bold border-none outline-none mb-6 placeholder-gray-300"
            placeholder="챕터 제목"
          />

          {/* AI 교정 + Editor */}
          <div className="flex items-center justify-end mb-2">
            <button
              onClick={proofread}
              disabled={proofreading || !content}
              className="px-3 py-1.5 bg-gradient-to-r from-violet-500 to-purple-600 text-white text-xs font-medium rounded-lg hover:from-violet-600 hover:to-purple-700 disabled:opacity-50 transition flex items-center gap-1.5 shadow-sm"
            >
              {proofreading ? (
                <><Loader2 className="w-3.5 h-3.5 animate-spin" /> AI 교정 중...</>
              ) : (
                <><Sparkles className="w-3.5 h-3.5" /> AI 맞춤법 교정</>
              )}
            </button>
          </div>
          <TipTapEditor key={editorKey.current} content={content} onChange={handleContentChange} />

          {/* Author Note */}
          <div className="mt-8 border border-amber-200 bg-amber-50/50 rounded-xl p-5">
            <label className="block text-sm font-medium text-amber-700 mb-2">
              &#9997;&#65039; 작가의 말
            </label>
            <textarea
              value={authorNote}
              onChange={(e) => handleNoteChange(e.target.value)}
              rows={3}
              className="w-full px-4 py-3 bg-white border border-amber-200 rounded-lg focus:ring-2 focus:ring-amber-300 focus:border-transparent outline-none text-sm resize-none"
              placeholder="이번 화에 대한 소감이나 독자에게 전하고 싶은 말을 적어보세요..."
            />
          </div>
        </div>
      </div>

      {/* Draft panel (오른쪽 슬라이드) */}
      {showDraftPanel && draftSnapshot && (
        <div className="fixed right-0 top-0 h-full w-[380px] bg-white border-l border-gray-200 shadow-xl z-50 flex flex-col">
          {/* Panel header */}
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 bg-gray-50/80">
            <div>
              <h3 className="font-semibold text-gray-800 text-sm">임시저장된 글</h3>
              <p className="text-xs text-gray-500 mt-0.5">
                {formatDate(draftSnapshot.savedAt)}
              </p>
            </div>
            <button
              onClick={() => setShowDraftPanel(false)}
              className="p-1.5 hover:bg-gray-200 rounded-lg transition"
            >
              <X className="w-4 h-4 text-gray-500" />
            </button>
          </div>

          {/* Panel content */}
          <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
            {/* Draft title */}
            <div>
              <span className="text-xs font-medium text-gray-400 uppercase tracking-wider">제목</span>
              <p className="mt-1 text-base font-semibold text-gray-800">
                {draftSnapshot.title || "(제목 없음)"}
              </p>
            </div>

            {/* Draft content preview */}
            <div>
              <span className="text-xs font-medium text-gray-400 uppercase tracking-wider">본문</span>
              <div className="mt-1 text-sm text-gray-600 leading-relaxed max-h-[400px] overflow-y-auto bg-gray-50 rounded-lg p-3 border border-gray-100">
                {stripHtml(draftSnapshot.content) || "(내용 없음)"}
              </div>
            </div>

            {/* Draft author note */}
            {draftSnapshot.authorNote && (
              <div>
                <span className="text-xs font-medium text-gray-400 uppercase tracking-wider">작가의 말</span>
                <div className="mt-1 text-sm text-gray-600 bg-amber-50 rounded-lg p-3 border border-amber-100">
                  {draftSnapshot.authorNote}
                </div>
              </div>
            )}
          </div>

          {/* Panel footer */}
          <div className="px-5 py-4 border-t border-gray-100 bg-gray-50/80 space-y-2">
            <button
              onClick={loadDraft}
              className="w-full px-4 py-2.5 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition flex items-center justify-center gap-2"
            >
              <RotateCcw className="w-4 h-4" /> 이 내용으로 불러오기
            </button>
            <p className="text-xs text-gray-400 text-center">
              불러오면 현재 편집 중인 내용이 교체됩니다
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
