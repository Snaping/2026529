import { useState, useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Search, ArrowRight } from "lucide-react";
import GlassCard from "@/components/ui/GlassCard";
import TagBadge from "@/components/ui/TagBadge";
import { categories } from "@/illusions/categories";
import { useSearchIllusions } from "@/hooks/useIllusion";
import { cn } from "@/lib/utils";
import type { IllusionCategory } from "@/illusions/types";

export default function Gallery() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState("");
  const activeCategory = (searchParams.get("category") || "") as IllusionCategory;
  const allIllusions = useSearchIllusions(searchQuery);

  const filteredIllusions = useMemo(() => {
    if (!activeCategory) return allIllusions;
    return allIllusions.filter((i) => i.category === activeCategory);
  }, [allIllusions, activeCategory]);

  return (
    <div className="min-h-screen px-6 py-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-10">
          <h1
            className="text-4xl md:text-5xl font-bold text-white mb-3"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            全部错觉
          </h1>
          <p className="text-gray-400 text-lg">
            探索所有 {allIllusions.length} 个精心复原的视错觉现象
          </p>
        </div>

        <div className="sticky top-[80px] z-30 mb-8">
          <div className="rounded-xl border border-white/10 bg-black/60 backdrop-blur-xl p-4">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-1">
                <Search
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  type="text"
                  placeholder="搜索错觉名称、标签..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-amber-500/50 focus:bg-white/10 transition-all duration-200"
                />
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setSearchParams({})}
                  className={cn(
                    "px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200",
                    !activeCategory
                      ? "bg-amber-500 text-gray-900"
                      : "bg-white/5 text-gray-400 hover:text-white hover:bg-white/10"
                  )}
                >
                  全部
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setSearchParams({ category: cat.id })}
                    className={cn(
                      "px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200",
                      activeCategory === cat.id
                        ? "text-gray-900"
                        : "bg-white/5 text-gray-400 hover:text-white hover:bg-white/10"
                    )}
                    style={
                      activeCategory === cat.id
                        ? { backgroundColor: cat.color }
                        : undefined
                    }
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-3 pt-3 border-t border-white/5 text-sm text-gray-500">
              找到 {filteredIllusions.length} 个错觉
            </div>
          </div>
        </div>

        {filteredIllusions.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-gray-500 text-lg">没有找到匹配的错觉</p>
            <button
              onClick={() => {
                setSearchQuery("");
                setSearchParams({});
              }}
              className="mt-4 text-amber-400 hover:text-amber-300"
            >
              清除筛选
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filteredIllusions.map((illusion) => (
              <Link
                key={illusion.id}
                to={`/illusion/${illusion.id}`}
                className="group block"
              >
                <GlassCard className="p-5 h-full flex flex-col">
                  <div className="flex items-start justify-between gap-2 mb-4">
                    <TagBadge category={illusion.category} size="sm" />
                    <ArrowRight
                      size={16}
                      className={cn(
                        "text-gray-500 transition-all duration-300",
                        "group-hover:translate-x-1 group-hover:text-amber-400"
                      )}
                    />
                  </div>

                  <div className="relative h-32 mb-4 rounded-lg bg-gradient-to-br from-gray-800 to-gray-900 overflow-hidden flex items-center justify-center">
                    <div
                      className="absolute inset-0 opacity-40"
                      style={{
                        background: `radial-gradient(circle at center, ${getCategoryColor(illusion.category)}30 0%, transparent 70%)`,
                      }}
                    />
                    <div className="relative z-10 text-center">
                      <div className="text-3xl font-bold text-white/20 font-serif">
                        {illusion.name.charAt(0)}
                      </div>
                    </div>
                  </div>

                  <h3 className="text-lg font-semibold text-white mb-1 group-hover:text-amber-300 transition-colors">
                    {illusion.name}
                  </h3>
                  <p className="text-xs text-gray-500 mb-3">{illusion.nameEn}</p>
                  <p className="text-sm text-gray-400 line-clamp-2 flex-1">
                    {illusion.description}
                  </p>

                  <div className="flex flex-wrap gap-1.5 mt-4 pt-3 border-t border-white/5">
                    {illusion.tags.slice(0, 3).map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-0.5 text-[10px] rounded-full bg-white/5 text-gray-500"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                </GlassCard>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function getCategoryColor(category: string): string {
  const colors: Record<string, string> = {
    motion: "#f59e0b",
    geometric: "#7c3aed",
    color: "#ec4899",
    brightness: "#06b6d4",
    depth: "#22c55e",
    cognitive: "#f97316",
  };
  return colors[category] || "#f59e0b";
}
