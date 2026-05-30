import { motion } from 'framer-motion';
import { useExperimentStore } from '../../store/useExperimentStore';
import { TRAITS, Genotype } from '../../types';
import { Play, Pause, RotateCcw, Settings, Zap, Gauge } from 'lucide-react';

export default function ControlPanel() {
  const {
    experimentType,
    selectedTrait,
    parent1Genotype,
    parent2Genotype,
    animation,
    result,
    setExperimentType,
    setSelectedTrait,
    setParent1Genotype,
    setParent2Genotype,
    runExperiment,
    resetExperiment,
    startAnimation,
    pauseAnimation,
    resetAnimation,
    setAnimationSpeed,
  } = useExperimentStore();

  const genotypeOptions = [
    { label: '纯合显性 (AA)', value: 'homozygous-dominant' },
    { label: '杂合 (Aa)', value: 'heterozygous' },
    { label: '纯合隐性 (aa)', value: 'homozygous-recessive' },
  ];

  const getGenotypeFromOption = (option: string, traitIndex: number = 0): Genotype => {
    const trait = TRAITS[traitIndex];
    switch (option) {
      case 'homozygous-dominant':
        return { alleles: [trait.dominantAllele, trait.dominantAllele] };
      case 'heterozygous':
        return { alleles: [trait.dominantAllele, trait.recessiveAllele] };
      case 'homozygous-recessive':
        return { alleles: [trait.recessiveAllele, trait.recessiveAllele] };
      default:
        return { alleles: [trait.dominantAllele, trait.recessiveAllele] };
    }
  };

  const getCurrentGenotypeOption = (genotype: Genotype): string => {
    const a1 = genotype.alleles[0];
    const a2 = genotype.alleles[1];
    if (a1 === a2 && a1 === a1.toUpperCase()) return 'homozygous-dominant';
    if (a1 === a2 && a1 === a1.toLowerCase()) return 'homozygous-recessive';
    return 'heterozygous';
  };

  const handleParent1Change = (option: string) => {
    setParent1Genotype(getGenotypeFromOption(option));
  };

  const handleParent2Change = (option: string) => {
    setParent2Genotype(getGenotypeFromOption(option));
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
      <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
        <Settings className="w-6 h-6 text-bio-green-600" />
        实验设置
      </h3>

      <div className="space-y-5">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            实验类型
          </label>
          <div className="flex gap-2">
            <button
              onClick={() => setExperimentType('monohybrid')}
              className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all ${
                experimentType === 'monohybrid'
                  ? 'bg-bio-green-600 text-white shadow-md'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              单对性状
            </button>
            <button
              onClick={() => setExperimentType('dihybrid')}
              className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all ${
                experimentType === 'dihybrid'
                  ? 'bg-bio-green-600 text-white shadow-md'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              双对性状
            </button>
          </div>
        </div>

        {experimentType === 'monohybrid' && (
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              选择性状
            </label>
            <select
              value={selectedTrait.id}
              onChange={(e) => {
                const trait = TRAITS.find((t) => t.id === e.target.value);
                if (trait) setSelectedTrait(trait);
              }}
              className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-bio-green-500 focus:border-transparent outline-none bg-gray-50"
            >
              {TRAITS.map((trait) => (
                <option key={trait.id} value={trait.id}>
                  {trait.name} ({trait.dominantTrait}/{trait.recessiveTrait})
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1">
              <span className="w-3 h-3 bg-blue-500 rounded-full"></span>
              父本基因型
            </label>
            <select
              value={getCurrentGenotypeOption(parent1Genotype)}
              onChange={(e) => handleParent1Change(e.target.value)}
              className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none bg-gray-50 text-sm"
              disabled={result !== null}
            >
              {genotypeOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1">
              <span className="w-3 h-3 bg-pink-500 rounded-full"></span>
              母本基因型
            </label>
            <select
              value={getCurrentGenotypeOption(parent2Genotype)}
              onChange={(e) => handleParent2Change(e.target.value)}
              className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent outline-none bg-gray-50 text-sm"
              disabled={result !== null}
            >
              {genotypeOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="bg-bio-cream-50 rounded-xl p-4">
          <div className="flex items-center justify-between mb-3">
            <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
              <Gauge className="w-4 h-4" />
              动画速度
            </label>
            <span className="text-sm font-bold text-bio-green-700">
              {animation.speed}x
            </span>
          </div>
          <input
            type="range"
            min="0.5"
            max="3"
            step="0.5"
            value={animation.speed}
            onChange={(e) => setAnimationSpeed(Number(e.target.value))}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-bio-green-600"
          />
          <div className="flex justify-between text-xs text-gray-500 mt-1">
            <span>慢</span>
            <span>快</span>
          </div>
        </div>

        <div className="space-y-3 pt-2">
          {!result ? (
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={runExperiment}
              className="w-full py-4 bg-gradient-to-r from-bio-green-600 to-bio-green-700 text-white rounded-xl font-bold text-lg shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2"
            >
              <Zap className="w-5 h-5" />
              开始实验
            </motion.button>
          ) : (
            <>
              <div className="flex gap-3">
                {!animation.isPlaying ? (
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={startAnimation}
                    className="flex-1 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl font-bold shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2"
                  >
                    <Play className="w-5 h-5" />
                    播放动画
                  </motion.button>
                ) : (
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={pauseAnimation}
                    className="flex-1 py-3 bg-gradient-to-r from-amber-500 to-amber-600 text-white rounded-xl font-bold shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2"
                  >
                    <Pause className="w-5 h-5" />
                    暂停
                  </motion.button>
                )}
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={resetAnimation}
                  className="py-3 px-5 bg-gray-100 text-gray-700 rounded-xl font-bold hover:bg-gray-200 transition-all"
                >
                  <RotateCcw className="w-5 h-5" />
                </motion.button>
              </div>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={resetExperiment}
                className="w-full py-3 bg-gray-100 text-gray-700 rounded-xl font-bold hover:bg-gray-200 transition-all flex items-center justify-center gap-2"
              >
                <RotateCcw className="w-5 h-5" />
                重新设置实验
              </motion.button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
