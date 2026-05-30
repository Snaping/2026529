import { Heart, Github } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-white/5 bg-black/20 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-6 py-10">
      <div className="flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="text-center md:text-left">
          <h3 className="text-lg font-bold text-white mb-1" style={{ fontFamily: "'Playfair Display', serif" }}>
            视错觉博物馆
          </h3>
          <p className="text-sm text-gray-500">
            探索人类感知的奇妙与局限 · 科学与艺术的交汇
          </p>
        </div>

        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 text-sm text-gray-400">
            <span>Made with</span>
            <Heart size={14} className="text-red-500 fill-red-500" />
            <span>by curious minds</span>
          </div>
          <a
            href="#"
            className="flex items-center gap-2 text-sm text-gray-400 hover:text-white transition-colors duration-200"
          >
            <Github size={16} />
            <span>Source</span>
          </a>
        </div>
      </div>

      <div className="mt-8 pt-6 border-t border-white/5 text-center">
        <p className="text-xs text-gray-600">
          本平台收录的错觉现象均来自公开的科学研究成果，旨在科普教育目的。
          所有错觉演示基于经典视错觉原理实现。
        </p>
      </div>
      </div>
    </footer>
  );
}
