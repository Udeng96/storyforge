import { BookOpen } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-gray-200 bg-white mt-auto">
      <div className="max-w-7xl mx-auto px-4 py-8 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-gray-500">
          <BookOpen className="w-5 h-5" />
          <span className="font-semibold">StoryForge</span>
        </div>
        <p className="text-sm text-gray-400">
          &copy; 2026 StoryForge. 당신의 이야기를 세상에 전하세요.
        </p>
      </div>
    </footer>
  );
}
