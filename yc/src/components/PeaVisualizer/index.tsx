import { motion } from 'framer-motion';
import { useExperimentStore } from '../../store/useExperimentStore';
import { Sprout, Flower2 } from 'lucide-react';

export default function PeaVisualizer() {
  const { result, selectedTrait, animation } = useExperimentStore();

  if (!result) {
    return (
      <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
        <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
          <Sprout className="w-6 h-6 text-bio-green-600" />
          豌豆性状展示
        </h3>
        <div className="flex flex-col items-center justify-center h-48 text-gray-400">
          <Sprout className="w-12 h-12 mb-2" />
          <p>暂无数据</p>
        </div>
      </div>
    );
  }

  const isComplete = animation.filledCells.size === result.punnettSquare.flat().length;
  const totalCells = result.punnettSquare.flat().length;

  const getPeaEmoji = (phenotype: string) => {
    if (phenotype.includes('高') || phenotype.includes('矮')) {
      return phenotype === selectedTrait.dominantTrait ? '🌱' : '🌿';
    }
    if (phenotype.includes('圆') || phenotype.includes('皱')) {
      return phenotype === selectedTrait.dominantTrait ? '🟢' : '🫘';
    }
    if (phenotype.includes('黄') || phenotype.includes('绿')) {
      return phenotype === selectedTrait.dominantTrait ? '🟡' : '🟢';
    }
    if (phenotype.includes('紫') || phenotype.includes('白')) {
      return phenotype === selectedTrait.dominantTrait ? '🟣' : '⚪';
    }
    return '🟢';
  };

  const getPeaStyle = (phenotype: string) => {
    const isDominant = phenotype === selectedTrait.dominantTrait;
    return {
      backgroundColor: isDominant ? selectedTrait.dominantColor + '20' : selectedTrait.recessiveColor + '20',
      borderColor: isDominant ? selectedTrait.dominantColor : selectedTrait.recessiveColor,
    };
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
      <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
        <Sprout className="w-6 h-6 text-bio-green-600" />
        豌豆性状展示
      </h3>

      <div className="space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isComplete ? { opacity: 1, y: 0 } : { opacity: 0.3, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h4 className="text-sm font-semibold text-gray-700 mb-4">
            {selectedTrait.name} 性状分布
          </h4>
          <div className="grid grid-cols-4 gap-3">
            {result.punnettSquare.flat().map((genotype, index) => {
              const phenotype = genotype.includes(selectedTrait.dominantAllele)
                ? selectedTrait.dominantTrait
                : selectedTrait.recessiveTrait;
              const isFilled = animation.filledCells.has(
                `${Math.floor(index / result.femaleGametes.length)}-${index % result.femaleGametes.length}`
              );

              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, scale: 0 }}
                  animate={isFilled ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0 }}
                  transition={{ duration: 0.3, delay: 0.05 * index }}
                  className="flex flex-col items-center p-3 rounded-xl border-2"
                  style={getPeaStyle(phenotype)}
                >
                  <span className="text-2xl mb-1">{getPeaEmoji(phenotype)}</span>
                  <span className="text-xs font-medium" style={{ color: phenotype === selectedTrait.dominantTrait ? selectedTrait.dominantColor : selectedTrait.recessiveColor }}>
                    {genotype}
                  </span>
                  <span className="text-xs text-gray-500">{phenotype}</span>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isComplete ? { opacity: 1, y: 0 } : { opacity: 0.3, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="grid grid-cols-2 gap-4"
        >
          <div
            className="p-4 rounded-xl border-2 text-center"
            style={{
              backgroundColor: selectedTrait.dominantColor + '15',
              borderColor: selectedTrait.dominantColor + '50',
            }}
          >
            <div className="text-4xl mb-2">
              {getPeaEmoji(selectedTrait.dominantTrait)}
            </div>
            <div className="font-bold" style={{ color: selectedTrait.dominantColor }}>
              {selectedTrait.dominantTrait}
            </div>
            <div className="text-sm text-gray-500 mt-1">
              显性性状 (有{selectedTrait.dominantAllele}即表现)
            </div>
          </div>
          <div
            className="p-4 rounded-xl border-2 text-center"
            style={{
              backgroundColor: selectedTrait.recessiveColor + '15',
              borderColor: selectedTrait.recessiveColor + '50',
            }}
          >
            <div className="text-4xl mb-2">
              {getPeaEmoji(selectedTrait.recessiveTrait)}
            </div>
            <div className="font-bold" style={{ color: selectedTrait.recessiveColor }}>
              {selectedTrait.recessiveTrait}
            </div>
            <div className="text-sm text-gray-500 mt-1">
              隐性性状 (需要{selectedTrait.recessiveAllele}{selectedTrait.recessiveAllele}才表现)
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isComplete ? { opacity: 1, y: 0 } : { opacity: 0.3, y: 0 }}
          transition={{ duration: 0.5, delay: 0.5 }}
          className="bg-bio-cream-50 rounded-xl p-4"
        >
          <h4 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
            <Flower2 className="w-4 h-4" />
            孟德尔分离定律要点
          </h4>
          <ul className="space-y-2 text-sm text-gray-600">
            <li className="flex items-start gap-2">
              <span className="text-bio-green-500 font-bold">•</span>
              控制同一性状的遗传因子成对存在，不相融合
            </li>
            <li className="flex items-start gap-2">
              <span className="text-bio-green-500 font-bold">•</span>
              形成配子时，成对的遗传因子发生分离
            </li>
            <li className="flex items-start gap-2">
              <span className="text-bio-green-500 font-bold">•</span>
              分离后的遗传因子分别进入不同的配子中
            </li>
            <li className="flex items-start gap-2">
              <span className="text-bio-green-500 font-bold">•</span>
              杂合子自交后代性状分离比为 3:1
            </li>
          </ul>
        </motion.div>
      </div>
    </div>
  );
}
