import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useExperimentStore } from '../../store/useExperimentStore';
import { getGenotypeColor } from '../../utils/genetics';
import { Mars, Venus } from 'lucide-react';

export default function PunnettSquare() {
  const {
    result,
    selectedTrait,
    animation,
    startAnimation,
    pauseAnimation,
    fillCell,
    setShowGametes,
    setCurrentStep,
  } = useExperimentStore();

  const animationRef = useRef<number | null>(null);
  const stepRef = useRef(0);

  useEffect(() => {
    if (!result) return;

    const totalSteps = result.maleGametes.length * result.femaleGametes.length + 2;

    if (animation.isPlaying) {
      const animate = () => {
        const delay = 800 / animation.speed;

        if (stepRef.current === 0) {
          setShowGametes(true);
          stepRef.current = 1;
          setCurrentStep(1);
          animationRef.current = window.setTimeout(animate, delay);
        } else if (stepRef.current <= totalSteps - 1) {
          const cellIndex = stepRef.current - 1;
          const row = Math.floor(cellIndex / result.femaleGametes.length);
          const col = cellIndex % result.femaleGametes.length;
          fillCell(`${row}-${col}`);
          stepRef.current++;
          setCurrentStep(stepRef.current);
          animationRef.current = window.setTimeout(animate, delay);
        } else {
          pauseAnimation();
        }
      };

      animationRef.current = window.setTimeout(animate, 500);
    }

    return () => {
      if (animationRef.current) {
        clearTimeout(animationRef.current);
      }
    };
  }, [animation.isPlaying, animation.speed, result, fillCell, pauseAnimation, setCurrentStep, setShowGametes]);

  useEffect(() => {
    stepRef.current = 0;
  }, [result]);

  if (!result) {
    return (
      <div className="flex flex-col items-center justify-center h-80 bg-bio-cream-50 rounded-2xl border-2 border-dashed border-bio-green-300">
        <div className="text-6xl mb-4">🧬</div>
        <p className="text-bio-green-700 text-lg font-medium">点击"开始实验"按钮</p>
        <p className="text-bio-green-600 text-sm mt-1">查看棋盘格演示动画</p>
      </div>
    );
  }

  const { maleGametes, femaleGametes, punnettSquare } = result;

  return (
    <div className="flex flex-col items-center">
      <div className="flex items-center gap-4 mb-4">
        <div className="flex items-center gap-2 px-4 py-2 bg-blue-50 rounded-full border border-blue-200">
          <Mars className="w-5 h-5 text-blue-600" />
          <span className="text-sm font-medium text-blue-700">父本配子</span>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-pink-50 rounded-full border border-pink-200">
          <Venus className="w-5 h-5 text-pink-600" />
          <span className="text-sm font-medium text-pink-700">母本配子</span>
        </div>
      </div>

      <div className="relative">
        <table className="border-collapse">
          <thead>
            <tr>
              <th className="w-20 h-16"></th>
              {femaleGametes.map((gamete, index) => (
                <th key={index} className="w-24 h-16">
                  <AnimatePresence>
                    {animation.showGametes && (
                      <motion.div
                        initial={{ opacity: 0, y: -20, scale: 0.5 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        transition={{ delay: index * 0.15, type: 'spring', stiffness: 300 }}
                        className="w-full h-full flex items-center justify-center bg-pink-100 border-2 border-pink-300 rounded-xl text-xl font-bold text-pink-700"
                      >
                        {gamete}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {maleGametes.map((gamete, rowIndex) => (
              <tr key={rowIndex}>
                <td className="w-20 h-20">
                  <AnimatePresence>
                    {animation.showGametes && (
                      <motion.div
                        initial={{ opacity: 0, x: -20, scale: 0.5 }}
                        animate={{ opacity: 1, x: 0, scale: 1 }}
                        transition={{ delay: rowIndex * 0.15, type: 'spring', stiffness: 300 }}
                        className="w-full h-full flex items-center justify-center bg-blue-100 border-2 border-blue-300 rounded-xl text-xl font-bold text-blue-700"
                      >
                        {gamete}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </td>
                {femaleGametes.map((_, colIndex) => {
                  const cellKey = `${rowIndex}-${colIndex}`;
                  const isFilled = animation.filledCells.has(cellKey);
                  const genotype = punnettSquare[rowIndex][colIndex];
                  const bgColor = getGenotypeColor(genotype, selectedTrait);

                  return (
                    <td key={colIndex} className="w-24 h-20 p-1">
                      <AnimatePresence>
                        {isFilled && (
                          <motion.div
                            initial={{ opacity: 0, scale: 0 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ type: 'spring', stiffness: 400, damping: 15 }}
                            className="w-full h-full flex flex-col items-center justify-center rounded-xl border-2 border-gray-200 shadow-sm"
                            style={{ backgroundColor: bgColor + '25', borderColor: bgColor + '60' }}
                          >
                            <span
                              className="text-lg font-bold"
                              style={{ color: bgColor }}
                            >
                              {genotype}
                            </span>
                          </motion.div>
                        )}
                      </AnimatePresence>
                      {!isFilled && animation.showGametes && (
                        <div className="w-full h-full rounded-xl border-2 border-dashed border-gray-200 bg-gray-50"></div>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-6 flex items-center gap-6">
        <div className="flex items-center gap-2">
          <div
            className="w-4 h-4 rounded"
            style={{ backgroundColor: selectedTrait.dominantColor }}
          ></div>
          <span className="text-sm text-gray-600">
            显性性状: {selectedTrait.dominantTrait}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <div
            className="w-4 h-4 rounded"
            style={{ backgroundColor: selectedTrait.recessiveColor }}
          ></div>
          <span className="text-sm text-gray-600">
            隐性性状: {selectedTrait.recessiveTrait}
          </span>
        </div>
      </div>
    </div>
  );
}
