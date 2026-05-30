import { cn } from "@/lib/utils";

interface KnowledgeCardProps {
  title: string;
  description: string;
  details: string[];
  accentColor: "amber" | "jade";
  time: string;
}

const accentBorderMap = {
  amber: "border-l-amber-400",
  jade: "border-l-emerald-400",
};

const accentBadgeMap = {
  amber: "bg-amber-400/20 text-amber-300",
  jade: "bg-emerald-400/20 text-emerald-300",
};

const accentDotMap = {
  amber: "bg-amber-400",
  jade: "bg-emerald-400",
};

export default function KnowledgeCard({
  title,
  description,
  details,
  accentColor,
  time,
}: KnowledgeCardProps) {
  return (
    <div
      className={cn(
        "border-l-4 bg-stone-800/50 backdrop-blur-md rounded-lg p-5 animate-[slideIn_0.4s_ease-out] border border-stone-700/30",
        accentBorderMap[accentColor]
      )}
    >
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-lg font-bold text-stone-100">{title}</h3>
        <span
          className={cn(
            "text-xs px-2 py-0.5 rounded-full font-medium",
            accentBadgeMap[accentColor]
          )}
        >
          {time}
        </span>
      </div>

      <p className="text-sm text-stone-300 mb-3 leading-relaxed">{description}</p>

      {details.length > 0 && (
        <ul className="space-y-1.5">
          {details.map((detail, i) => (
            <li key={i} className="flex items-start gap-2 text-sm text-stone-400">
              <span
                className={cn(
                  "w-1.5 h-1.5 rounded-full mt-1.5 shrink-0",
                  accentDotMap[accentColor]
                )}
              />
              {detail}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
