import { useAtmosphereStore } from "@/store/useAtmosphereStore";
import { atmosphereLayers } from "@/data/atmosphereData";
import { Thermometer, Mountain, CloudLightning, Sparkles } from "lucide-react";
import type { LayerId } from "@/types";

const icons = {
  troposphere: CloudLightning,
  stratosphere: Mountain,
  mesosphere: Sparkles,
  thermosphere: Thermometer,
};

export function LayerInfoCard() {
  const { selectedLayerId, setSelectedLayer, setShowDetailPanel } =
    useAtmosphereStore();

  return (
    <div className="space-y-4">
      <h3 className="font-display text-xl font-bold text-white mb-4">
        大气层信息
      </h3>
      <div className="grid grid-cols-2 gap-3">
        {atmosphereLayers.map((layer, index) => {
          const Icon = icons[layer.id as keyof typeof icons];
          const isSelected = selectedLayerId === layer.id;

          return (
            <div
              key={layer.id}
              className={`group cursor-pointer transition-all duration-300 animate-stagger-fade-in ${
                isSelected ? "scale-105" : "hover:scale-102"
              }`}
              style={{ animationDelay: `${index * 0.1}s` }}
              onClick={() => {
                setSelectedLayer(layer.id as LayerId);
                setShowDetailPanel(true);
              }}
            >
              <div
                className={`p-4 rounded-xl border transition-all duration-300 ${
                  isSelected
                    ? "bg-white/10 border-white/30 shadow-lg"
                    : "bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20"
                }`}
                style={{
                  boxShadow: isSelected
                    ? `0 0 30px ${layer.color.start}44`
                    : "none",
                }}
              >
                <div className="flex items-center gap-3 mb-2">
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: `${layer.color.start}22` }}
                  >
                    <Icon
                      className="w-5 h-5"
                      style={{ color: layer.color.start }}
                    />
                  </div>
                  <div>
                    <h4
                      className="font-display font-bold text-sm"
                      style={{ color: layer.color.start }}
                    >
                      {layer.name}
                    </h4>
                    <p className="text-xs text-white/50">{layer.nameEn}</p>
                  </div>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-white/60">
                    <span className="text-white/40">高度：</span>
                    {layer.altitudeRange[0]} - {layer.altitudeRange[1]} km
                  </p>
                  <p className="text-xs text-white/60">
                    <span className="text-white/40">温度：</span>
                    {layer.temperatureRange[0]}°C ~ {layer.temperatureRange[1]}°C
                  </p>
                </div>
                <div className="mt-3 flex flex-wrap gap-1">
                  {layer.weatherPhenomena.slice(0, 3).map((phenomenon) => (
                    <span
                      key={phenomenon}
                      className="text-[10px] px-2 py-0.5 rounded-full"
                      style={{
                        backgroundColor: `${layer.color.start}22`,
                        color: layer.color.start,
                      }}
                    >
                      {phenomenon}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-6 p-4 bg-space-700/50 rounded-xl border border-white/10">
        <h4 className="font-display font-bold text-white mb-3 text-sm">
          温度变化规律
        </h4>
        <div className="space-y-2 text-xs">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-tropo-start" />
            <span className="text-white/70">
              <strong className="text-tropo-start">对流层</strong>：气温随高度递减
            </span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-strato-start" />
            <span className="text-white/70">
              <strong className="text-strato-start">平流层</strong>：气温随高度递增
            </span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-meso-start" />
            <span className="text-white/70">
              <strong className="text-meso-start">中间层</strong>：气温随高度递减
            </span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-thermo-start" />
            <span className="text-white/70">
              <strong className="text-thermo-start">热层</strong>：气温随高度剧增
            </span>
          </div>
        </div>
      </div>

      <div className="mt-4 p-4 bg-gradient-to-br from-temp-curve/10 to-cyan-500/10 rounded-xl border border-temp-curve/20">
        <p className="text-xs text-white/70 leading-relaxed">
          💡 <strong className="text-temp-curve">提示</strong>：点击任意大气层或曲线上的数据点，查看详细科普内容！
        </p>
      </div>
    </div>
  );
}
