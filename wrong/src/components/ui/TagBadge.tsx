import { cn } from "@/lib/utils";
import { getCategoryById } from "@/illusions/categories";
import type { IllusionCategory } from "@/illusions/types";

interface TagBadgeProps {
  category: IllusionCategory;
  size?: "sm" | "md";
  className?: string;
}

export default function TagBadge({ category, size = "md", className }: TagBadgeProps) {
  const config = getCategoryById(category);
  if (!config) return null;

  const sizeClasses = size === "sm" ? "px-2 py-0.5 text-xs" : "px-3 py-1 text-sm";

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full font-medium",
        sizeClasses,
        className
      )}
      style={{
        backgroundColor: `${config.color}20`,
        color: config.color,
        border: `1px solid ${config.color}40`,
      }}
    >
      {config.name}
    </span>
  );
}
