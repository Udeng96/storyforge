"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { BookOpen, PenTool, Search, Bookmark, User, LogOut, Menu, X } from "lucide-react";

export default function Header() {
  const { data: session } = useSession();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileMenu, setMobileMenu] = useState(false);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/books?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery("");
    }
  }

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 shrink-0">
          <BookOpen className="w-7 h-7 text-indigo-600" />
          <span className="text-xl font-bold text-gray-900">StoryForge</span>
        </Link>

        {/* Search */}
        <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-md">
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="eBook 검색..."
              className="w-full pl-10 pr-4 py-2 bg-gray-100 border border-transparent rounded-lg focus:bg-white focus:border-indigo-300 focus:ring-1 focus:ring-indigo-300 outline-none text-sm"
            />
          </div>
        </form>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1">
          <Link
            href="/books"
            className="px-3 py-2 text-sm text-gray-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition"
          >
            둘러보기
          </Link>
          {session ? (
            <>
              <Link
                href="/write"
                className="px-3 py-2 text-sm text-gray-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition flex items-center gap-1"
              >
                <PenTool className="w-4 h-4" /> 글쓰기
              </Link>
              <Link
                href="/my/bookmarks"
                className="px-3 py-2 text-sm text-gray-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition flex items-center gap-1"
              >
                <Bookmark className="w-4 h-4" /> 북마크
              </Link>
              <Link
                href="/my/profile"
                className="px-3 py-2 text-sm text-gray-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition flex items-center gap-1"
              >
                <User className="w-4 h-4" /> 프로필
              </Link>
              <button
                onClick={() => signOut({ callbackUrl: "/" })}
                className="px-3 py-2 text-sm text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition flex items-center gap-1"
              >
                <LogOut className="w-4 h-4" /> 로그아웃
              </button>
            </>
          ) : (
            <Link
              href="/auth/login"
              className="px-4 py-2 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-700 transition"
            >
              로그인
            </Link>
          )}
        </nav>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setMobileMenu(!mobileMenu)}
          className="md:hidden p-2 text-gray-600"
        >
          {mobileMenu ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileMenu && (
        <div className="md:hidden border-t border-gray-200 bg-white p-4 space-y-2">
          <form onSubmit={handleSearch} className="mb-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="eBook 검색..."
                className="w-full pl-10 pr-4 py-2 bg-gray-100 rounded-lg outline-none text-sm"
              />
            </div>
          </form>
          <Link href="/books" className="block px-3 py-2 text-gray-600 hover:bg-gray-50 rounded-lg" onClick={() => setMobileMenu(false)}>
            둘러보기
          </Link>
          {session ? (
            <>
              <Link href="/write" className="block px-3 py-2 text-gray-600 hover:bg-gray-50 rounded-lg" onClick={() => setMobileMenu(false)}>글쓰기</Link>
              <Link href="/my/bookmarks" className="block px-3 py-2 text-gray-600 hover:bg-gray-50 rounded-lg" onClick={() => setMobileMenu(false)}>북마크</Link>
              <Link href="/my/profile" className="block px-3 py-2 text-gray-600 hover:bg-gray-50 rounded-lg" onClick={() => setMobileMenu(false)}>프로필</Link>
              <button onClick={() => signOut({ callbackUrl: "/" })} className="block w-full text-left px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg">로그아웃</button>
            </>
          ) : (
            <Link href="/auth/login" className="block px-3 py-2 text-indigo-600 font-medium hover:bg-indigo-50 rounded-lg" onClick={() => setMobileMenu(false)}>로그인</Link>
          )}
        </div>
      )}
    </header>
  );
}
