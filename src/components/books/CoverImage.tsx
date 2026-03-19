"use client";

interface CoverImageProps {
  title: string;
  coverImage?: string | null;
  className?: string;
}

export default function CoverImage({ title, coverImage, className = "" }: CoverImageProps) {
  // 업로드된 이미지가 있는 경우
  if (coverImage) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={coverImage} alt={title} className={`w-full h-full object-cover ${className}`} />
    );
  }

  // 커버 없으면 기본 플레이스홀더
  return (
    <div className={`w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 ${className}`}>
      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
      </svg>
      <span className="text-[10px] text-slate-400 mt-1.5 px-2 text-center line-clamp-2">{title || "커버 없음"}</span>
    </div>
  );
}
