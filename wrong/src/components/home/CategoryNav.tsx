import { Link } from "react-router-dom";
import { Move, Shapes, Palette, Sun, Box, Brain } from "lucide-react";
import GlassCard from "@/components/ui/GlassCard";
import { categories } from "@/illusions/categories";
import { getIllusionsByCategory } from "@/illusions/data";
import { cn } from "@/lib/utils";

const iconMap = {
  motion: Move,
  geometric: Shapes,
  color: Palette,
  brightness: Sun,
  depth: Box,
  cognitive: Brain,
};

export default function CategoryNav() {
  return (
    <section id="categories" className="py-24 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2
            className="text-4xl md:text-5xl font-bold text-white mb-4"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            六大错觉类别
          </h2>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">
            从运动感知到认知错觉，每一类都展示了大脑处理信息时的独特机制
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((category, index) => {
            const Icon = iconMap[category.id];
            const illusions = getIllusionsByCategory(category.id);
            return (
              <Link
                key={category.id}
                to={`/gallery?category=${category.id}`}
                className="block group"
                style={{
                  animationDelay: `${index * 0.1}s`,
                }}
              >
                <GlassCard className="p-6 h-full relative overflow-hidden">
                  <div
                    className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                    style={{
                      background: `radial-gradient(circle at 30% 20%, ${category.color}20 0%, transparent 50%)`,
                    }}
                  />
                  <div className="relative z-10">
                    <div
                      className="w-14 h-14 rounded-xl flex items-center justify-center mb-4 transition-all duration-300 group-hover:scale-110 group-hover:rotate-3"
                      style={{
                        backgroundColor: `${category.color}20`,
                        color: category.color,
                      }}
                    >
                      <Icon size={28} />
                    </div>

                    <h3
                      className="text-xl font-bold text-white mb-2 group-hover:text-amber-300 transition-colors"
                    >
                      {category.name}
                    </h3>
                    <p className="text-sm text-gray-500 mb-3">{category.nameEn}</p>
                    <p className="text-gray-400 text-sm leading-relaxed mb-4">
                      {category.description}
                    </p>

                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium" style={{ color: category.color }}>
                        {illusions.length} 个错觉
                      </span>
                      <div className="flex items-center gap-1 text-sm text-gray-500 group-hover:text-amber-400 transition-colors">
                        <span>查看全部</span>
                        <span className="transition-transform duration-300 group-hover:translate-x-1">→</span>
                      </div>
                    </div>
                  </div>

                  <div
                    className="absolute bottom-0 left-0 h-1 w-0 group-hover:w-full transition-all duration-500"
                    style={{ backgroundColor: category.color }}
                  />
                </GlassCard>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
