import { Play, Pause, RotateCcw, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface AnimationPlayerProps {
  isPlaying: boolean;
  onTogglePlay: () => void;
  onReset: () => void;
  onPrev: () => void;
  onNext: () => void;
  currentStage: number;
  totalStages: number;
  accentColor: "amber" | "jade";
}

const accentBarMap = {
  amber: "bg-amber-400",
  jade: "bg-emerald-400",
};

const accentBtnMap = {
  amber: "hover:text-amber-400",
  jade: "hover:text-emerald-400",
};

export default function AnimationPlayer({
  isPlaying,
  onTogglePlay,
  onReset,
  onPrev,
  onNext,
  currentStage,
  totalStages,
  accentColor,
}: AnimationPlayerProps) {
  const progress = totalStages > 0 ? ((currentStage + 1) / totalStages) * 100 : 0;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 h-20 bg-stone-900/70 backdrop-blur-lg border-t border-stone-700/50 flex flex-col justify-center px-6 gap-2">
      <div className="w-full h-1 bg-stone-700 rounded-full overflow-hidden">
        <div
          className={cn("h-full rounded-full transition-all duration-500", accentBarMap[accentColor])}
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="flex items-center justify-center gap-4">
        <button
          onClick={onReset}
          className={cn("text-stone-400 transition-colors", accentBtnMap[accentColor])}
        >
          <RotateCcw className="w-5 h-5" />
        </button>

        <button
          onClick={onPrev}
          className={cn("text-stone-400 transition-colors", accentBtnMap[accentColor])}
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <button
          onClick={onTogglePlay}
          className={cn(
            "w-10 h-10 rounded-full flex items-center justify-center transition-colors",
            accentColor === "amber"
              ? "bg-amber-400 text-stone-900 hover:bg-amber-300"
              : "bg-emerald-400 text-stone-900 hover:bg-emerald-300"
          )}
        >
          {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
        </button>

        <button
          onClick={onNext}
          className={cn("text-stone-400 transition-colors", accentBtnMap[accentColor])}
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        <span className="text-xs text-stone-400 ml-2">
          {currentStage + 1} / {totalStages}
        </span>
      </div>
    </div>
  );
}
