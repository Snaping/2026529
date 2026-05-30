import { useState } from "react";
import { ChevronDown, ChevronRight, Brain, Microscope, BookOpen, Link2 } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Illusion } from "@/illusions/types";
import TagBadge from "@/components/ui/TagBadge";

interface ExplanationPanelProps {
  illusion: Illusion;
  className?: string;
}

interface SectionProps {
  icon: React.ReactNode;
  title: string;
  content: string;
  defaultOpen?: boolean;
}

function Section({ icon, title, content, defaultOpen = false }: SectionProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="border-b border-white/10 last:border-b-0">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center gap-3 py-4 text-left hover:bg-white/5 transition-colors duration-200 rounded-lg px-2 -mx-2"
      >
        <div className="text-amber-400">{icon}</div>
        <span className="flex-1 font-medium text-gray-100">{title}</span>
        {isOpen ? (
          <ChevronDown size={20} className="text-gray-400" />
        ) : (
          <ChevronRight size={20} className="text-gray-400" />
        )}
      </button>
      <div
        className={cn(
          "overflow-hidden transition-all duration-300",
          isOpen ? "max-h-[500px] opacity-100 pb-4" : "max-h-0 opacity-0"
        )}
      >
        <div className="pl-11 pr-4 text-gray-300 leading-relaxed text-[15px]">
          {content}
        </div>
      </div>
    </div>
  );
}

export default function ExplanationPanel({ illusion, className }: ExplanationPanelProps) {
  return (
    <div className={cn(
      "rounded-xl border border-white/10 bg-white/5 backdrop-blur-md",
      className
    )}>
      <div className="p-5 pb-2">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <h2 className="text-2xl font-bold text-white mb-1" style={{ fontFamily: "'Playfair Display', serif" }}>
              {illusion.name}
            </h2>
            <p className="text-sm text-gray-400 italic">{illusion.nameEn}</p>
          </div>
          <TagBadge category={illusion.category} />
        </div>
        <p className="text-gray-300 mb-4 leading-relaxed">{illusion.description}</p>
        <div className="flex flex-wrap gap-2 mb-4">
          {illusion.tags.map((tag) => (
            <span
              key={tag}
              className="px-2.5 py-1 text-xs rounded-full bg-white/5 text-gray-300 border border-white/10"
            >
              #{tag}
            </span>
          ))}
        </div>
      </div>
      <div className="px-3 pb-3">
        <Section
          icon={<Microscope size={20} />}
          title="你会看到什么？"
          content={illusion.phenomenon}
          defaultOpen
        />
        <Section
          icon={<Brain size={20} />}
          title="为什么会发生？"
          content={illusion.principle}
        />
        <Section
          icon={<BookOpen size={20} />}
          title="它从哪里来？"
          content={illusion.history}
        />
        {illusion.relatedIds.length > 0 && (
          <Section
            icon={<Link2 size={20} />}
            title="相关错觉"
            content="尝试浏览下方的相关错觉，进一步探索感知的奥秘。"
          />
        )}
      </div>
    </div>
  );
}
