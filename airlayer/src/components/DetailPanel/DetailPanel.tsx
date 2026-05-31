import { useAtmosphereStore } from "@/store/useAtmosphereStore";
import { atmosphereLayers } from "@/data/atmosphereData";
import { X, Info, Wind, Sun, Zap, Lightbulb } from "lucide-react";

export function DetailPanel() {
  const { selectedLayerId, showDetailPanel, setShowDetailPanel } =
    useAtmosphereStore();

  const selectedLayer = atmosphereLayers.find(
    (layer) => layer.id === selectedLayerId
  );

  if (!showDetailPanel || !selectedLayer) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      onClick={() => setShowDetailPanel(false)}
    >
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />

      <div
        className="relative w-full max-w-2xl mx-4 max-h-[85vh] overflow-hidden rounded-2xl shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        style={{
          background: `linear-gradient(135deg, ${selectedLayer.color.start}22 0%, rgba(10, 14, 39, 0.95) 50%, rgba(10, 14, 39, 0.98) 100%)`,
          border: `1px solid ${selectedLayer.color.start}44`,
        }}
      >
        <div
          className="absolute top-0 left-0 right-0 h-1"
          style={{
            background: `linear-gradient(90deg, ${selectedLayer.color.start}, ${selectedLayer.color.end})`,
          }}
        />

        <button
          className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors z-10"
          onClick={() => setShowDetailPanel(false)}
        >
          <X className="w-5 h-5 text-white/80" />
        </button>

        <div className="p-8 overflow-y-auto max-h-[85vh]">
          <div className="flex items-center gap-4 mb-6">
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center"
              style={{
                backgroundColor: `${selectedLayer.color.start}22`,
                boxShadow: `0 0 30px ${selectedLayer.color.start}44`,
              }}
            >
              <div
                className="w-8 h-8 rounded-full animate-pulse"
                style={{ backgroundColor: selectedLayer.color.start }}
              />
            </div>
            <div>
              <h2
                className="font-display text-3xl font-bold"
                style={{ color: selectedLayer.color.start }}
              >
                {selectedLayer.name}
              </h2>
              <p className="text-lg text-white/60">{selectedLayer.nameEn}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-8">
            <div className="bg-white/5 rounded-xl p-4 border border-white/10">
              <p className="text-xs text-white/50 mb-1">高度范围</p>
              <p className="font-display text-xl font-bold text-white">
                {selectedLayer.altitudeRange[0]} - {selectedLayer.altitudeRange[1]} km
              </p>
            </div>
            <div className="bg-white/5 rounded-xl p-4 border border-white/10">
              <p className="text-xs text-white/50 mb-1">温度范围</p>
              <p className="font-display text-xl font-bold text-temp-curve">
                {selectedLayer.temperatureRange[0]}°C ~ {selectedLayer.temperatureRange[1]}°C
              </p>
            </div>
          </div>

          <div className="mb-6">
            <h3 className="font-display font-bold text-lg text-white mb-3 flex items-center gap-2">
              <Info className="w-5 h-5" style={{ color: selectedLayer.color.start }} />
              概述
            </h3>
            <p className="text-white/70 leading-relaxed">
              {selectedLayer.detailContent.overview}
            </p>
          </div>

          <div className="mb-6">
            <h3 className="font-display font-bold text-lg text-white mb-3 flex items-center gap-2">
              <Wind className="w-5 h-5" style={{ color: selectedLayer.color.start }} />
              大气组成
            </h3>
            <p className="text-white/70 leading-relaxed">
              {selectedLayer.detailContent.composition}
            </p>
          </div>

          <div className="mb-6">
            <h3 className="font-display font-bold text-lg text-white mb-3 flex items-center gap-2">
              <Zap className="w-5 h-5" style={{ color: selectedLayer.color.start }} />
              现象与特征
            </h3>
            <p className="text-white/70 leading-relaxed mb-4">
              {selectedLayer.detailContent.phenomena}
            </p>
            <div className="flex flex-wrap gap-2">
              {selectedLayer.features.map((feature, index) => (
                <span
                  key={index}
                  className="px-3 py-1.5 rounded-lg text-sm"
                  style={{
                    backgroundColor: `${selectedLayer.color.start}15`,
                    color: selectedLayer.color.start,
                    border: `1px solid ${selectedLayer.color.start}33`,
                  }}
                >
                  {feature}
                </span>
              ))}
            </div>
          </div>

          <div className="mb-6">
            <h3 className="font-display font-bold text-lg text-white mb-3 flex items-center gap-2">
              <Sun className="w-5 h-5" style={{ color: selectedLayer.color.start }} />
              重要意义
            </h3>
            <p className="text-white/70 leading-relaxed">
              {selectedLayer.detailContent.significance}
            </p>
          </div>

          <div className="mt-8">
            <h3 className="font-display font-bold text-lg text-white mb-4 flex items-center gap-2">
              <Lightbulb className="w-5 h-5" style={{ color: selectedLayer.color.start }} />
              趣味知识
            </h3>
            <div className="space-y-3">
              {selectedLayer.detailContent.funFacts.map((fact, index) => (
                <div
                  key={index}
                  className="p-4 rounded-xl border"
                  style={{
                    backgroundColor: `${selectedLayer.color.start}08`,
                    borderColor: `${selectedLayer.color.start}22`,
                  }}
                >
                  <div className="flex gap-3">
                    <span
                      className="font-display font-bold text-lg flex-shrink-0"
                      style={{ color: selectedLayer.color.start }}
                    >
                      #{index + 1}
                    </span>
                    <p className="text-white/70 text-sm leading-relaxed">
                      {fact}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-white/10">
            <h4 className="font-display font-bold text-sm text-white/60 mb-3">
              相关气象现象
            </h4>
            <div className="flex flex-wrap gap-2">
              {selectedLayer.weatherPhenomena.map((phenomenon) => (
                <span
                  key={phenomenon}
                  className="px-4 py-2 rounded-full text-sm"
                  style={{
                    background: `linear-gradient(135deg, ${selectedLayer.color.start}33, ${selectedLayer.color.end}22)`,
                    color: selectedLayer.color.start,
                  }}
                >
                  {phenomenon}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
