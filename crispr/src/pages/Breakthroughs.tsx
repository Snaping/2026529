import { teams, timelineEvents } from '@/data/teams'
import { ExternalLink, Calendar, Users } from 'lucide-react'

export default function Breakthroughs() {
  return (
    <div className="min-h-screen bg-crispr-bg pt-20 pb-16 px-6">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16 animate-fade-in">
          <h1 className="font-display text-4xl md:text-5xl font-bold text-white mb-4 tracking-wider">
            <span className="text-glow-accent text-crispr-accent">CRISPR</span>{' '}
            <span className="text-crispr-muted">前沿成果</span>
          </h1>
          <p className="text-crispr-muted font-body text-lg max-w-2xl mx-auto">
            华人科学家在CRISPR基因编辑领域的突破性贡献
          </p>
        </div>

        <section className="mb-20">
          <div className="flex items-center gap-3 mb-8">
            <Users size={20} className="text-crispr-accent" />
            <h2 className="font-display text-xl text-white tracking-wider">代表性研究团队</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {teams.map((team, index) => (
              <div
                key={team.id}
                className="glass-panel rounded-xl p-5 border-l-2 hover:scale-[1.02] transition-all duration-300 animate-slide-up"
                style={{
                  borderLeftColor: team.color,
                  animationDelay: `${index * 100}ms`,
                }}
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3
                      className="font-display text-sm tracking-wider"
                      style={{ color: team.color }}
                    >
                      {team.name}
                    </h3>
                    <p className="text-crispr-muted text-xs mt-1 font-body">
                      {team.institution}
                    </p>
                  </div>
                  <span
                    className="font-mono text-xs px-2 py-0.5 rounded-full"
                    style={{
                      backgroundColor: `${team.color}15`,
                      color: team.color,
                      border: `1px solid ${team.color}30`,
                    }}
                  >
                    {team.year}
                  </span>
                </div>

                <div className="mb-3">
                  <span className="text-xs text-crispr-muted/60 font-body">研究方向</span>
                  <p className="text-sm text-white/80 font-body mt-0.5">{team.direction}</p>
                </div>

                <div>
                  <span className="text-xs text-crispr-muted/60 font-body">代表成果</span>
                  <p className="text-xs text-crispr-muted font-body mt-0.5 leading-relaxed">
                    {team.achievement}
                  </p>
                </div>

                <div className="mt-4 flex items-center gap-1 text-xs" style={{ color: team.color }}>
                  <ExternalLink size={12} />
                  <span className="opacity-60 hover:opacity-100 cursor-pointer transition-opacity">
                    了解更多
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section>
          <div className="flex items-center gap-3 mb-8">
            <Calendar size={20} className="text-crispr-accent" />
            <h2 className="font-display text-xl text-white tracking-wider">发展历程</h2>
          </div>

          <div className="relative pl-8">
            <div className="absolute left-3 top-0 bottom-0 w-px bg-crispr-border" />

            {timelineEvents.map((event, index) => (
              <div
                key={event.year}
                className="relative mb-8 last:mb-0 animate-slide-up"
                style={{ animationDelay: `${index * 80}ms` }}
              >
                <div
                  className="absolute -left-5 w-4 h-4 rounded-full border-2 animate-glow-pulse"
                  style={{
                    backgroundColor: `${event.color}30`,
                    borderColor: event.color,
                    boxShadow: `0 0 10px ${event.color}40`,
                  }}
                />

                <div className="glass-panel rounded-xl p-5 ml-4 hover:border-glow transition-all duration-300">
                  <div className="flex items-center gap-3 mb-2">
                    <span
                      className="font-display text-2xl font-bold"
                      style={{ color: event.color }}
                    >
                      {event.year}
                    </span>
                  </div>
                  <h3 className="text-white font-body text-sm font-medium mb-1">
                    {event.title}
                  </h3>
                  <p className="text-crispr-muted text-xs font-body leading-relaxed">
                    {event.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
