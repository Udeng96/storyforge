import Link from "next/link";
import { User } from "lucide-react";
import CoverImage from "./CoverImage";
import { getGenre } from "@/lib/genres";

interface BookCardProps {
  id: string;
  title: string;
  description?: string | null;
  coverImage?: string | null;
  genre?: string;
  authorName: string;
  chapterCount: number;
  status: string;
  updatedAt: string;
}

export default function BookCard({
  id,
  title,
  description,
  coverImage,
  genre,
  authorName,
  chapterCount,
  status,
  updatedAt,
}: BookCardProps) {
  const isPublished = status === "published";
  const genreInfo = getGenre(genre || "etc");

  return (
    <Link href={`/books/${id}`} className="block group">
      <div className="bg-white rounded-2xl border border-slate-200 p-5 hover:shadow-md hover:border-slate-300 transition-all duration-200">
        {/* Cover */}
        <div className="relative w-full h-44 rounded-xl mb-4 overflow-hidden">
          <CoverImage title={title} coverImage={coverImage} />
          <div className="absolute top-2.5 right-2.5 flex gap-1.5">
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wide shadow-sm ${
                isPublished
                  ? "bg-emerald-500 text-white"
                  : "bg-amber-500 text-white"
              }`}
            >
              {isPublished ? "완결" : "연재중"}
            </span>
          </div>
          <div className="absolute bottom-2.5 left-2.5">
            <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${genreInfo.color}`}>
              {genreInfo.emoji} {genreInfo.label}
            </span>
          </div>
        </div>

        <h3 className="font-bold text-[15px] text-slate-800 group-hover:text-slate-600 transition line-clamp-1">
          {title}
        </h3>

        {description && (
          <p className="mt-1 text-sm text-slate-400 line-clamp-2 leading-relaxed">{description}</p>
        )}

        <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
          <div className="flex items-center gap-1.5">
            <User className="w-3.5 h-3.5" />
            <span>{authorName}</span>
          </div>
          <div className="flex items-center gap-2">
            <span>{chapterCount}화</span>
            <span className="text-slate-300">&middot;</span>
            <span>{new Date(updatedAt).toLocaleDateString("ko-KR")}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
