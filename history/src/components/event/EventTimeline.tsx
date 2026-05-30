import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Event } from '../../types';
import { formatYear } from '../../hooks/useDynasty';
import { ChevronDown, ChevronUp } from 'lucide-react';

interface EventTimelineProps {
  events: Event[];
  primaryColor: string;
}

const EventTimeline = ({ events, primaryColor }: EventTimelineProps) => {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  return (
    <div className="relative">
      <div
        className="absolute left-6 top-0 bottom-0 w-0.5"
        style={{ backgroundColor: primaryColor + '40' }}
      />

      <div className="space-y-6">
        {events.map((event, index) => (
          <motion.div
            key={event.id}
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 + index * 0.1 }}
            className="relative pl-16"
          >
            <div
              className="absolute left-4 top-0 w-5 h-5 rounded-full border-4 z-10"
              style={{
                backgroundColor: '#fff',
                borderColor: primaryColor,
              }}
            />

            <motion.div
              whileHover={{ x: 8 }}
              onClick={() => toggleExpand(event.id)}
              className="cursor-pointer"
            >
              <div
                className="bg-white/80 backdrop-blur-sm rounded-xl p-4 border transition-all duration-300"
                style={{
                  borderColor: expandedId === event.id ? primaryColor : 'transparent',
                  borderWidth: 2,
                  boxShadow: expandedId === event.id
                    ? `0 4px 20px ${primaryColor}30`
                    : '0 2px 10px rgba(0, 0, 0, 0.05)',
                }}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span
                        className="px-3 py-1 rounded-full text-xs font-bold text-white"
                        style={{ backgroundColor: primaryColor }}
                      >
                        {formatYear(event.year)}
                      </span>
                      <h4 className="font-display text-xl" style={{ color: primaryColor }}>
                        {event.name}
                      </h4>
                    </div>

                    <AnimatePresence>
                      {expandedId === event.id && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.3 }}
                          className="overflow-hidden"
                        >
                          <div className="pt-4 space-y-4">
                            <div>
                              <h5 className="font-display text-sm mb-1 text-amber-700">
                                事件描述
                              </h5>
                              <p className="text-amber-800 text-sm leading-relaxed">
                                {event.description}
                              </p>
                            </div>
                            <div>
                              <h5 className="font-display text-sm mb-1 text-amber-700">
                                历史影响
                              </h5>
                              <p className="text-amber-800 text-sm leading-relaxed">
                                {event.impact}
                              </p>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  <motion.div
                    animate={{ rotate: expandedId === event.id ? 180 : 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    {expandedId === event.id ? (
                      <ChevronUp className="w-5 h-5" style={{ color: primaryColor }} />
                    ) : (
                      <ChevronDown className="w-5 h-5" style={{ color: primaryColor }} />
                    )}
                  </motion.div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default EventTimeline;
