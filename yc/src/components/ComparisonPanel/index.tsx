import { motion } from 'framer-motion';
import { useExperimentStore } from '../../store/useExperimentStore';
import { performCross, formatRatio } from '../../utils/genetics';
import { TRAITS, Genotype } from '../../types';
import { GitCompare, ArrowRight } from 'lucide-react';

interface ComparisonCase {
  id: string;
  name: string;
  parent1: Genotype;
  parent2: Genotype;
  description: string;
}

export default function ComparisonPanel() {
  const { showComparison, toggleComparison, selectedTrait } = useExperimentStore();

  const comparisonCases: ComparisonCase[] = [
    {
      id: '1',
      name: '纯合显性 × 纯合隐性',
      parent1: { alleles: [selectedTrait.dominantAllele, selectedTrait.dominantAllele] },
      parent2: { alleles: [selectedTrait.recessiveAllele, selectedTrait.recessiveAllele] },
      description: 'F1代全部为杂合显性',
    },
    {
      id: '2',
      name: '杂合 × 杂合',
      parent1: { alleles: [selectedTrait.dominantAllele, selectedTrait.recessiveAllele] },
      parent2: { alleles: [selectedTrait.dominantAllele, selectedTrait.recessiveAllele] },
      description: 'F2代性状分离比 3:1',
    },
    {
      id: '3',
      name: '杂合 × 纯合隐性',
      parent1: { alleles: [selectedTrait.dominantAllele, selectedTrait.recessiveAllele] },
      parent2: { alleles: [selectedTrait.recessiveAllele, selectedTrait.recessiveAllele] },
      description: '测交实验，比例 1:1',
    },
    {
      id: '4',
      name: '纯合显性 × 杂合',
      parent1: { alleles: [selectedTrait.dominantAllele, selectedTrait.dominantAllele] },
      parent2: { alleles: [selectedTrait.dominantAllele, selectedTrait.recessiveAllele] },
      description: '后代全部表现显性',
    },
  ];

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
          <GitCompare className="w-6 h-6 text-bio-green-600" />
          对照实验
        </h3>
        <button
          onClick={toggleComparison}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            showComparison
              ? 'bg-bio-green-600 text-white'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          {showComparison ? '收起' : '展开'}
        </button>
      </div>

      {showComparison && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.3 }}
          className="space-y-4"
        >
          {comparisonCases.map((comparison, index) => {
            const result = performCross(comparison.parent1, comparison.parent2, selectedTrait);

            return (
              <motion.div
                key={comparison.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
                className="bg-gray-50 rounded-xl p-4 border border-gray-200 hover:border-bio-green-300 transition-colors"
              >
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h4 className="font-semibold text-gray-800">{comparison.name}</h4>
                    <p className="text-sm text-gray-500">{comparison.description}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 mb-3">
                  <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">
                    {comparison.parent1.alleles.join('')}
                  </span>
                  <ArrowRight className="w-4 h-4 text-gray-400" />
                  <span className="px-3 py-1 bg-pink-100 text-pink-700 rounded-full text-sm font-medium">
                    {comparison.parent2.alleles.join('')}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-white rounded-lg p-3 border border-gray-200">
                    <div className="text-xs text-gray-500 mb-1">表现型</div>
                    <div className="text-sm font-semibold text-bio-green-700">
                      {formatRatio(result.phenotypeRatio)}
                    </div>
                  </div>
                  <div className="bg-white rounded-lg p-3 border border-gray-200">
                    <div className="text-xs text-gray-500 mb-1">基因型</div>
                    <div className="text-sm font-semibold text-blue-700">
                      {formatRatio(result.genotypeRatio)}
                    </div>
                  </div>
                </div>

                <div className="flex gap-2 mt-3">
                  {result.punnettSquare.flat().slice(0, 4).map((genotype, i) => (
                    <div
                      key={i}
                      className="flex-1 text-center py-2 rounded-lg text-xs font-medium"
                      style={{
                        backgroundColor: genotype.includes(selectedTrait.dominantAllele)
                          ? selectedTrait.dominantColor + '20'
                          : selectedTrait.recessiveColor + '20',
                        color: genotype.includes(selectedTrait.dominantAllele)
                          ? selectedTrait.dominantColor
                          : selectedTrait.recessiveColor,
                      }}
                    >
                      {genotype}
                    </div>
                  ))}
                </div>
              </motion.div>
            );
          })}

          <div className="mt-6 p-4 bg-bio-green-50 rounded-xl border border-bio-green-200">
            <h4 className="font-semibold text-bio-green-800 mb-2">💡 实验对照分析</h4>
            <ul className="space-y-1 text-sm text-bio-green-700">
              <li>• <strong>纯合显性 × 纯合隐性</strong>：验证显性性状的表现</li>
              <li>• <strong>杂合子自交</strong>：验证分离定律 (3:1)</li>
              <li>• <strong>测交实验</strong>：验证杂合子产生两种配子</li>
              <li>• <strong>纯合显性 × 杂合</strong>：后代无性状分离</li>
            </ul>
          </div>
        </motion.div>
      )}

      {!showComparison && (
        <div className="text-center py-8 text-gray-400">
          <GitCompare className="w-12 h-12 mx-auto mb-2 opacity-50" />
          <p>点击"展开"查看不同杂交组合的对照结果</p>
        </div>
      )}
    </div>
  );
}
