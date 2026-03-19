export interface Genre {
  value: string;
  label: string;
  emoji: string;
  color: string; // tailwind bg color
}

export const genres: Genre[] = [
  { value: "romance", label: "로맨스", emoji: "💕", color: "bg-pink-100 text-pink-700" },
  { value: "fantasy", label: "판타지", emoji: "🔮", color: "bg-indigo-100 text-indigo-700" },
  { value: "action", label: "액션", emoji: "⚔️", color: "bg-red-100 text-red-700" },
  { value: "thriller", label: "스릴러", emoji: "🔪", color: "bg-gray-100 text-gray-700" },
  { value: "sf", label: "SF", emoji: "🚀", color: "bg-cyan-100 text-cyan-700" },
  { value: "healing", label: "힐링", emoji: "🌿", color: "bg-green-100 text-green-700" },
  { value: "school", label: "학원물", emoji: "🏫", color: "bg-blue-100 text-blue-700" },
  { value: "martial", label: "무협", emoji: "🥋", color: "bg-amber-100 text-amber-700" },
  { value: "horror", label: "호러", emoji: "👻", color: "bg-purple-100 text-purple-700" },
  { value: "mystery", label: "미스터리", emoji: "🔍", color: "bg-slate-100 text-slate-700" },
  { value: "drama", label: "드라마", emoji: "🎭", color: "bg-orange-100 text-orange-700" },
  { value: "comedy", label: "코미디", emoji: "😂", color: "bg-yellow-100 text-yellow-700" },
  { value: "etc", label: "기타", emoji: "📚", color: "bg-stone-100 text-stone-700" },
];

export function getGenre(value: string): Genre {
  return genres.find((g) => g.value === value) || genres[genres.length - 1];
}
