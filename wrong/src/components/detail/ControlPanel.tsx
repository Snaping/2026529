import { cn } from "@/lib/utils";
import { Eye, EyeOff, RotateCcw } from "lucide-react";

interface ControlPanelProps {
  onReveal?: () => void;
  onReset?: () => void;
  isRevealed?: boolean;
  hasReveal?: boolean;
  children?: React.ReactNode;
  className?: string;
}

export default function ControlPanel({
  onReveal,
  onReset,
  isRevealed = false,
  hasReveal = true,
  children,
  className,
}: ControlPanelProps) {
  return (
    <div className={cn(
      "rounded-xl border border-white/10 bg-white/5 backdrop-blur-md p-5 space-y-5",
      className
    )}>
      {children}
      <div className="flex items-center gap-3 pt-3 border-t border-white/10">
        {hasReveal && onReveal && (
          <button
            onClick={onReveal}
            className={cn(
              "flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg font-medium text-sm transition-all duration-200",
              isRevealed
                ? "bg-amber-500 text-gray-900 hover:bg-amber-400"
                : "bg-white/10 text-gray-200 hover:bg-white/20"
            )}
          >
            {isRevealed ? <EyeOff size={18} /> : <Eye size={18} />}
            {isRevealed ? "隐藏真相" : "揭穿真相"}
          </button>
        )}
        {onReset && (
          <button
            onClick={onReset}
            className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-white/5 text-gray-300 hover:bg-white/10 hover:text-white transition-all duration-200 font-medium text-sm"
          >
            <RotateCcw size={18} />
            重置
          </button>
        )}
      </div>
    </div>
  );
}
