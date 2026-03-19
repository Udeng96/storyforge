"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { User, BookOpen, PenTool, Check, Edit3 } from "lucide-react";

interface Profile {
  name: string;
  nickname: string | null;
  email: string;
  bio: string | null;
}

export default function ProfilePage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [stats, setStats] = useState({ books: 0, published: 0 });
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [nickname, setNickname] = useState("");
  const [bio, setBio] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") router.push("/auth/login");
  }, [status, router]);

  useEffect(() => {
    if (session) {
      Promise.all([
        fetch("/api/books?mine=true").then((r) => r.json()),
        fetch("/api/user/profile").then((r) => r.json()),
      ]).then(([books, prof]) => {
        if (Array.isArray(books)) {
          setStats({
            books: books.length,
            published: books.filter((b: { status: string }) => b.status === "published").length,
          });
        }
        if (prof && !prof.error) {
          setProfile(prof);
          setNickname(prof.nickname || "");
          setBio(prof.bio || "");
        }
      }).finally(() => setLoading(false));
    }
  }, [session]);

  async function handleSave() {
    setSaving(true);
    try {
      const res = await fetch("/api/user/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nickname, bio }),
      });
      const updated = await res.json();
      if (updated && !updated.error) {
        setProfile(updated);
        setEditing(false);
      } else {
        alert(updated.error || "저장에 실패했습니다.");
      }
    } catch {
      alert("저장 중 오류가 발생했습니다.");
    } finally {
      setSaving(false);
    }
  }

  if (status === "loading" || loading) {
    return <div className="max-w-2xl mx-auto px-4 py-16 text-center text-gray-400">로딩 중...</div>;
  }

  const displayName = profile?.nickname || profile?.name || session?.user?.name;

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <div className="bg-white border border-gray-200 rounded-2xl p-8">
        <div className="text-center">
          <div className="w-24 h-24 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <User className="w-12 h-12 text-indigo-400" />
          </div>
          <h1 className="text-2xl font-bold">{displayName}</h1>
          {profile?.nickname && (
            <p className="text-sm text-gray-400 mt-0.5">{profile.name} (실명)</p>
          )}
          <p className="text-gray-500 mt-1">{profile?.email}</p>
        </div>

        {/* 프로필 편집 */}
        <div className="mt-8 border-t border-gray-100 pt-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-gray-700">프로필 설정</h2>
            {!editing && (
              <button
                onClick={() => setEditing(true)}
                className="text-sm text-indigo-600 hover:text-indigo-700 flex items-center gap-1"
              >
                <Edit3 className="w-3.5 h-3.5" /> 수정
              </button>
            )}
          </div>

          {editing ? (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">
                  작가명 (닉네임)
                </label>
                <input
                  type="text"
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  placeholder={profile?.name || "닉네임을 입력하세요"}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-300 focus:border-transparent outline-none text-sm"
                />
                <p className="text-xs text-gray-400 mt-1">비워두면 실명({profile?.name})이 표시됩니다</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">
                  소개
                </label>
                <textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  rows={3}
                  placeholder="자기소개를 입력하세요"
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-300 focus:border-transparent outline-none text-sm resize-none"
                />
              </div>
              <div className="flex items-center gap-2 justify-end">
                <button
                  onClick={() => {
                    setEditing(false);
                    setNickname(profile?.nickname || "");
                    setBio(profile?.bio || "");
                  }}
                  className="px-4 py-2 text-sm text-gray-500 hover:text-gray-700"
                >
                  취소
                </button>
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="px-4 py-2 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition flex items-center gap-1.5"
                >
                  <Check className="w-4 h-4" /> {saving ? "저장 중..." : "저장"}
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <span className="text-sm text-gray-400 w-20">작가명</span>
                <span className="text-sm font-medium text-gray-700">
                  {profile?.nickname || <span className="text-gray-400">{profile?.name} (실명)</span>}
                </span>
              </div>
              <div className="flex items-start gap-3">
                <span className="text-sm text-gray-400 w-20">소개</span>
                <span className="text-sm text-gray-700">
                  {profile?.bio || <span className="text-gray-400">소개가 없습니다</span>}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* 통계 */}
        <div className="grid grid-cols-2 gap-4 mt-8">
          <div className="bg-gray-50 rounded-xl p-4 text-center">
            <PenTool className="w-6 h-6 text-indigo-500 mx-auto mb-2" />
            <div className="text-2xl font-bold">{stats.books}</div>
            <div className="text-xs text-gray-500">전체 작품</div>
          </div>
          <div className="bg-gray-50 rounded-xl p-4 text-center">
            <BookOpen className="w-6 h-6 text-green-500 mx-auto mb-2" />
            <div className="text-2xl font-bold">{stats.published}</div>
            <div className="text-xs text-gray-500">출판된 작품</div>
          </div>
        </div>
      </div>
    </div>
  );
}
