import React, { useState } from 'react';
import { X, ChevronDown, ChevronUp, BookOpen, Lightbulb } from 'lucide-react';
import { astronomyTopics, topicCategories } from '../data/astronomyKnowledge';
import { AstronomyTopic } from '../types';

interface KnowledgeBaseProps {
  isOpen: boolean;
  onClose: () => void;
}

export const KnowledgeBase: React.FC<KnowledgeBaseProps> = ({ isOpen, onClose }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('mechanism');
  const [expandedTopic, setExpandedTopic] = useState<string | null>(null);

  if (!isOpen) return null;

  const filteredTopics = astronomyTopics.filter(
    (topic) => topic.category === selectedCategory
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
      <div className="relative w-full max-w-4xl max-h-[85vh] m-4 glass-panel rounded-3xl overflow-hidden">
        <div className="flex items-center justify-between p-6 border-b border-white/10">
          <div className="flex items-center gap-3">
            <BookOpen size={28} className="text-cyan-400" />
            <h2 className="font-orbitron text-2xl font-bold text-white">
              天文学知识库
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-white/10 transition-colors"
          >
            <X size={24} className="text-gray-400" />
          </button>
        </div>

        <div className="flex flex-col lg:flex-row h-full max-h-[calc(85vh-100px)]">
          <div className="lg:w-64 p-4 border-r border-white/10 overflow-y-auto scrollbar-thin">
            <h3 className="text-sm font-semibold text-gray-400 mb-3">知识分类</h3>
            <div className="space-y-2">
              {topicCategories.map((category) => (
                <button
                  key={category.id}
                  onClick={() => {
                    setSelectedCategory(category.id);
                    setExpandedTopic(null);
                  }}
                  className={`w-full text-left px-4 py-3 rounded-xl transition-all ${
                    selectedCategory === category.id
                      ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/50'
                      : 'text-gray-300 hover:bg-white/5'
                  }`}
                >
                  <span className="mr-2">{category.icon}</span>
                  {category.name}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 p-6 overflow-y-auto scrollbar-thin">
            <div className="space-y-4">
              {filteredTopics.map((topic: AstronomyTopic) => (
                <div
                  key={topic.id}
                  className="bg-white/5 rounded-2xl overflow-hidden border border-white/10"
                >
                  <button
                    onClick={() =>
                      setExpandedTopic(expandedTopic === topic.id ? null : topic.id)
                    }
                    className="w-full flex items-center justify-between p-4 text-left hover:bg-white/5 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <Lightbulb size={20} className="text-yellow-400" />
                      <h3 className="font-semibold text-white">{topic.title}</h3>
                    </div>
                    {expandedTopic === topic.id ? (
                      <ChevronUp size={20} className="text-gray-400" />
                    ) : (
                      <ChevronDown size={20} className="text-gray-400" />
                    )}
                  </button>

                  {expandedTopic === topic.id && (
                    <div className="px-4 pb-4 border-t border-white/10">
                      <div className="pt-4">
                        <p className="text-gray-300 leading-relaxed mb-4">
                          {topic.content}
                        </p>

                        <div className="mb-4">
                          <h4 className="text-sm font-semibold text-cyan-400 mb-2">
                            关键要点
                          </h4>
                          <ul className="space-y-2">
                            {topic.keyPoints.map((point, index) => (
                              <li
                                key={index}
                                className="flex items-start gap-2 text-sm text-gray-400"
                              >
                                <span className="text-yellow-400 mt-1">•</span>
                                {point}
                              </li>
                            ))}
                          </ul>
                        </div>

                        {topic.relatedTopics.length > 0 && (
                          <div>
                            <h4 className="text-sm font-semibold text-cyan-400 mb-2">
                              相关主题
                            </h4>
                            <div className="flex flex-wrap gap-2">
                              {topic.relatedTopics.map((relatedId) => {
                                const relatedTopic = astronomyTopics.find(
                                  (t) => t.id === relatedId
                                );
                                return relatedTopic ? (
                                  <button
                                    key={relatedId}
                                    onClick={() => {
                                      const category = topicCategories.find(
                                        (c) => c.id === relatedTopic.category
                                      );
                                      if (category) {
                                        setSelectedCategory(category.id);
                                        setExpandedTopic(relatedId);
                                      }
                                    }}
                                    className="px-3 py-1 text-xs rounded-full bg-purple-500/20 text-purple-300 hover:bg-purple-500/30 transition-colors"
                                  >
                                    {relatedTopic.title}
                                  </button>
                                ) : null;
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
