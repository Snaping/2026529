import { Link } from "react-router-dom";
import { ArrowRight, Play } from "lucide-react";
import GlassCard from "@/components/ui/GlassCard";
import TagBadge from "@/components/ui/TagBadge";
import { getIllusionById } from "@/illusions/data";
import { cn } from "@/lib/utils";

const featuredIds = ["rotating-snakes", "checker-shadow", "impossible-triangle", "rubins-vase"];

export default function FeaturedIllusions() {
  const featured = featuredIds.map((id) => getIllusionById(id)).filter(Boolean);

  return (
    <section className="py-24 px-6 bg-gradient-to-b from-transparent via-black/20 to-transparent">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-end justify-between mb-12">
          <div>
            <h2
              className="text-4xl md:text-5xl font-bold text-white mb-3"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              精选错觉
            </h2>
            <p className="text-gray-400 text-lg">最受欢迎的视错觉体验，不容错过</p>
          </div>
          <Link
            to="/gallery"
            className="hidden md:flex items-center gap-2 text-amber-400 hover:text-amber-300 font-medium transition-colors"
          >
            查看全部
            <ArrowRight size={18} />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {featured.map((illusion, index) => {
            if (!illusion) return null;
            return (
              <Link
                key={illusion.id}
                to={`/illusion/${illusion.id}`}
                className="group block"
              >
                <GlassCard className="overflow-hidden h-full">
                  <div className="relative flex flex-col md:flex-row h-full">
                    <div className="relative w-full md:w-1/2 aspect-square md:aspect-auto bg-gray-900 overflow-hidden">
                      <div
                        className="absolute inset-0 bg-gradient-to-br"
                        style={{
                          backgroundImage: `radial-gradient(circle at 50% 50%, ${getCategoryColor(illusion.category)}30 0%, transparent 70%)`,
                        }}
                      />
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div
                          className="w-16 h-16 rounded-full flex items-center justify-center bg-white/5 border border-white/20 backdrop-blur-sm group-hover:bg-white/10 group-hover:scale-110 transition-all duration-300"
                        >
                          <Play size={28} className="text-white ml-1" />
                        </div>
                      </div>
                      <div className="absolute inset-0 opacity-30">
                        <div className="absolute inset-0 bg-[radial-gradient(circle,_rgba(255,255,255,0.05)_1px,_transparent_1px)] bg-[length:20px_20px]" />
                      </div>
                      <div className="absolute top-4 left-4">
                        <TagBadge category={illusion.category} size="sm" />
                      </div>
                    </div>

                    <div className="w-full md:w-1/2 p-6 flex flex-col justify-center">
                      <h3 className="text-2xl font-bold text-white mb-2 group-hover:text-amber-300 transition-colors">
                        {illusion.name}
                      </h3>
                      <p className="text-sm text-gray-500 mb-4">{illusion.nameEn}</p>
                      <p className="text-gray-400 text-sm leading-relaxed mb-6 flex-1">
                        {illusion.description}
                      </p>
                      <div className="flex items-center gap-2 text-amber-400 text-sm font-medium group-hover:text-amber-300 transition-colors">
                        <span>开始体验</span>
                        <ArrowRight
                          size={16}
                          className={cn(
                            "transition-transform duration-300",
                            "group-hover:translate-x-1"
                          )}
                        />
                      </div>
                    </div>
                  </div>
                </GlassCard>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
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
