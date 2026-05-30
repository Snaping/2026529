import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import GlassCard from "@/components/ui/GlassCard";
import TagBadge from "@/components/ui/TagBadge";
import type { Illusion } from "@/illusions/types";
import { getIllusionById } from "@/illusions/data";
import { cn } from "@/lib/utils";

interface RelatedIllusionsProps {
  ids: string[];
  className?: string;
}

export default function RelatedIllusions({ ids, className }: RelatedIllusionsProps) {
  const related = ids.map((id) => getIllusionById(id)).filter(Boolean) as Illusion[];

  if (related.length === 0) return null;

  return (
    <div className={className}>
      <h3 className="text-lg font-semibold text-white mb-4">相关错觉</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {related.map((illusion) => (
          <Link
            key={illusion.id}
            to={`/illusion/${illusion.id}`}
            className="block group"
          >
            <GlassCard className="p-4 h-full">
              <div className="flex items-start justify-between gap-2 mb-2">
                <TagBadge category={illusion.category} size="sm" />
                <ArrowRight
                  size={16}
                  className={cn(
                    "text-gray-500 transition-all duration-300",
                    "group-hover:translate-x-1 group-hover:text-amber-400"
                  )}
                />
              </div>
              <h4 className="font-semibold text-white mb-1 group-hover:text-amber-300 transition-colors duration-200">
                {illusion.name}
              </h4>
              <p className="text-xs text-gray-400 line-clamp-2">
                {illusion.description}
              </p>
            </GlassCard>
          </Link>
        ))}
      </div>
    </div>
  );
}
