import { useState } from 'react';
import { motion } from 'framer-motion';
import KnowledgeCard from '../components/Encyclopedia/KnowledgeCard';
import { knowledgePoints, categories } from '../data/knowledgePoints';
import { BookOpen, Music, Layers, Clock, Search } from 'lucide-react';

const iconMap = {
  theory: BookOpen,
  scale: Music,
  chord: Layers,
  history: Clock,
};

const Encyclopedia = () => {
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredPoints = knowledgePoints.filter((point) => {
    const matchesCategory = !activeCategory || point.category === activeCategory;
    const matchesSearch =
      searchQuery === '' ||
      point.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      point.content.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="min-h-screen pt-24 pb-12 px-4"
    >
      <div className="container mx-auto max-w-6xl">
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h1 className="font-display text-4xl md:text-5xl font-bold mb-3">
            <span className="gold-text">知识百科</span>
          </h1>
          <p className="text-white/50 max-w-2xl mx-auto mb-8">
            探索音乐理论的核心概念，从基础到高级，系统化学习音乐理论
          </p>

          <div className="relative max-w-md mx-auto mb-8">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
            <input
              type="text"
              placeholder="搜索知识点..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 rounded-full bg-white/10 border border-white/20 text-white placeholder-white/40 focus:outline-none focus:border-warm-gold/50 transition-colors"
            />
          </div>

          <div className="flex flex-wrap justify-center gap-2">
            <button
              onClick={() => setActiveCategory(null)}
              className={`px-5 py-2 rounded-full text-sm font-medium transition-all ${
                activeCategory === null
                  ? 'bg-gradient-to-r from-warm-gold to-glow-gold text-deep-indigo'
                  : 'bg-white/10 text-white/60 hover:bg-white/20 hover:text-white'
              }`}
            >
              全部
            </button>
            {categories.map((category) => {
              const Icon = iconMap[category.id as keyof typeof iconMap];
              return (
                <button
                  key={category.id}
                  onClick={() => setActiveCategory(category.id)}
                  className={`flex items-center gap-2 px-5 py-2 rounded-full text-sm font-medium transition-all ${
                    activeCategory === category.id
                      ? 'bg-gradient-to-r from-warm-gold to-glow-gold text-deep-indigo'
                      : 'bg-white/10 text-white/60 hover:bg-white/20 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {category.name}
                </button>
              );
            })}
          </div>
        </motion.div>

        {filteredPoints.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-panel p-12 text-center"
          >
            <BookOpen className="w-16 h-16 text-white/20 mx-auto mb-4" />
            <h3 className="font-display text-xl text-white/60 mb-2">没有找到相关知识点</h3>
            <p className="text-white/40">尝试其他搜索关键词或分类</p>
          </motion.div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPoints.map((point, index) => (
              <KnowledgeCard key={point.id} point={point} />
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default Encyclopedia;
