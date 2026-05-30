import { cn } from "@/lib/utils";

interface Stage {
  id: number;
  title: string;
  subtitle: string;
}

interface TimelineProps {
  stages: Stage[];
  currentStage: number;
  onStageClick: (id: number) => void;
  accentColor: "amber" | "jade";
}

const accentMap = {
  amber: {
    filled: "bg-amber-400",
    glow: "shadow-[0_0_12px_4px_rgba(251,191,36,0.5)]",
    ring: "ring-amber-400/30",
    text: "text-amber-400",
  },
  jade: {
    filled: "bg-emerald-400",
    glow: "shadow-[0_0_12px_4px_rgba(52,211,153,0.5)]",
    ring: "ring-emerald-400/30",
    text: "text-emerald-400",
  },
};

export default function Timeline({
  stages,
  currentStage,
  onStageClick,
  accentColor,
}: TimelineProps) {
  const accent = accentMap[accentColor];

  return (
    <div className="flex flex-col items-center gap-0">
      {stages.map((stage, index) => {
        const isCompleted = stage.id < currentStage;
        const isCurrent = stage.id === currentStage;
        const isUpcoming = stage.id > currentStage;
        const isLast = index === stages.length - 1;

        return (
          <div key={stage.id} className="flex flex-col items-center">
            <button
              onClick={() => onStageClick(stage.id)}
              className="flex flex-col items-center group cursor-pointer focus:outline-none"
            >
              <div
                className={cn(
                  "w-4 h-4 rounded-full transition-all duration-300",
                  isCompleted && accent.filled,
                  isCurrent && `${accent.filled} ring-4 ${accent.ring} animate-pulse ${accent.glow}`,
                  isUpcoming && "bg-stone-600"
                )}
              />
              <span
                className={cn(
                  "mt-2 text-xs font-semibold text-center leading-tight transition-colors",
                  isCurrent && accent.text,
                  isCompleted && "text-stone-300",
                  isUpcoming && "text-stone-500 group-hover:text-stone-400"
                )}
              >
                {stage.title}
              </span>
              <span className="text-[10px] text-stone-500 text-center mt-0.5">
                {stage.subtitle}
              </span>
            </button>

            {!isLast && (
              <div
                className={cn(
                  "w-0.5 h-10 transition-colors duration-300",
                  isCompleted ? accent.filled : "bg-stone-700"
                )}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
