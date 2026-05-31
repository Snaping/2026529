import { useSimStore, KNOWLEDGE_CARDS } from '@/store/simulation'
import { BookOpen, ChevronLeft, ChevronRight, X } from 'lucide-react'

export default function KnowledgeCard() {
  const { showKnowledge, toggleKnowledge, knowledgeIndex, setKnowledgeIndex } = useSimStore()

  if (!showKnowledge) {
    return (
      <button
        onClick={toggleKnowledge}
        className="fixed bottom-24 right-4 z-20 glass-card p-3 text-acid-yellow/70 hover:text-acid-yellow transition-all"
      >
        <BookOpen size={20} />
      </button>
    )
  }

  const card = KNOWLEDGE_CARDS[knowledgeIndex]
  const total = KNOWLEDGE_CARDS.length

  return (
    <div className="fixed bottom-24 right-4 z-20 w-72 animate-slide-in-right">
      <div className="glass-panel p-5">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <BookOpen size={16} className="text-acid-yellow" />
            <span className="font-display text-xs tracking-widest text-acid-yellow">
              科普知识
            </span>
          </div>
          <button
            onClick={toggleKnowledge}
            className="text-acid-cloud/40 hover:text-acid-cloud/80 transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        <div className="mb-3">
          <div className="text-3xl mb-2">{card.icon}</div>
          <h4 className="font-body text-base font-medium text-acid-cloud/90 mb-2">
            {card.title}
          </h4>
          <p className="text-xs text-acid-cloud/60 leading-relaxed">
            {card.content}
          </p>
        </div>

        <div className="flex items-center justify-between">
          <button
            onClick={() => setKnowledgeIndex((knowledgeIndex - 1 + total) % total)}
            className="p-1.5 rounded-full text-acid-cloud/40 hover:text-acid-cloud/80 hover:bg-white/5 transition-all"
          >
            <ChevronLeft size={16} />
          </button>
          <div className="flex gap-1.5">
            {KNOWLEDGE_CARDS.map((_, idx) => (
              <div
                key={idx}
                className={`w-1.5 h-1.5 rounded-full transition-all ${
                  idx === knowledgeIndex ? 'bg-acid-yellow' : 'bg-white/20'
                }`}
              />
            ))}
          </div>
          <button
            onClick={() => setKnowledgeIndex((knowledgeIndex + 1) % total)}
            className="p-1.5 rounded-full text-acid-cloud/40 hover:text-acid-cloud/80 hover:bg-white/5 transition-all"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </div>
  )
}
