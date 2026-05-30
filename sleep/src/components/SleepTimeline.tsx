import { useSleepStore } from '../store/useSleepStore';
import { sleepStages, totalCycleTime } from '../data/sleepData';
import { SleepStageId } from '../types/sleep';

const SleepTimeline = () => {
  const { currentStageId, currentTime, setCurrentStage } = useSleepStore();

  const cycleTime = currentTime % totalCycleTime;
  let accumulatedTime = 0;

  const handleStageClick = (stageId: SleepStageId) => {
    setCurrentStage(stageId);
  };

  return (
    <div className="bg-slate-900/80 backdrop-blur-sm rounded-2xl p-6 border border-slate-700/50">
      <h3 className="text-xl font-semibold text-white mb-4">睡眠周期时间轴</h3>

      <div className="relative h-16 mb-6">
        <div className="absolute inset-0 flex rounded-lg overflow-hidden">
          {sleepStages.map((stage) => {
            const widthPercent = (stage.duration / totalCycleTime) * 100;
            const isActive = stage.id === currentStageId;
            accumulatedTime += stage.duration;

            return (
              <button
                key={stage.id}
                onClick={() => handleStageClick(stage.id)}
                className="relative flex-1 transition-all duration-300 hover:brightness-110 cursor-pointer"
                style={{
                  backgroundColor: stage.color,
                  opacity: isActive ? 1 : 0.6,
                  width: `${widthPercent}%`,
                }}
              >
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className={`text-xs font-bold ${isActive ? 'text-white drop-shadow-lg' : 'text-white/80'}`}>
                    {stage.name}
                  </span>
                </div>
                {isActive && (
                  <div
                    className="absolute inset-0 animate-pulse"
                    style={{
                      boxShadow: `inset 0 0 20px ${stage.color}, 0 0 20px ${stage.color}50`,
                    }}
                  />
                )}
              </button>
            );
          })}
        </div>

        <div
          className="absolute top-0 bottom-0 w-0.5 bg-white z-10 shadow-lg shadow-white/50"
          style={{
            left: `${(cycleTime / totalCycleTime) * 100}%`,
            transition: 'left 0.1s linear',
          }}
        >
          <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-3 h-3 bg-white rounded-full shadow-lg" />
          <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-3 h-3 bg-white rounded-full shadow-lg" />
        </div>
      </div>

      <div className="grid grid-cols-5 gap-2">
        {sleepStages.map((stage) => (
          <button
            key={stage.id}
            onClick={() => handleStageClick(stage.id)}
            className={`p-3 rounded-xl transition-all duration-300 cursor-pointer ${
              stage.id === currentStageId
                ? 'bg-slate-700 ring-2 ring-offset-2 ring-offset-slate-900'
                : 'bg-slate-800/50 hover:bg-slate-700/50'
            }`}
            style={{
              boxShadow: stage.id === currentStageId ? `0 0 0 2px ${stage.color}` : 'none',
            }}
          >
            <div
              className="w-4 h-4 rounded-full mx-auto mb-2"
              style={{ backgroundColor: stage.color, boxShadow: `0 0 10px ${stage.color}80` }}
            />
            <div className="text-sm font-medium text-white">{stage.nameCn}</div>
            <div className="text-xs text-slate-400">{stage.name}</div>
          </button>
        ))}
      </div>

      <div className="mt-6 p-4 rounded-xl border" style={{ borderColor: `${sleepStages.find((s) => s.id === currentStageId)?.color}50`, backgroundColor: `${sleepStages.find((s) => s.id === currentStageId)?.color}10` }}>
        <div className="flex items-center gap-3 mb-2">
          <span
            className="text-lg font-bold"
            style={{ color: sleepStages.find((s) => s.id === currentStageId)?.color }}
          >
            {sleepStages.find((s) => s.id === currentStageId)?.nameCn}
          </span>
          <span className="text-slate-400">阶段</span>
        </div>
        <p className="text-slate-300 text-sm">
          {sleepStages.find((s) => s.id === currentStageId)?.description}
        </p>
      </div>
    </div>
  );
};

export default SleepTimeline;
