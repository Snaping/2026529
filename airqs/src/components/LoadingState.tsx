import React from 'react';

const LoadingState: React.FC = () => {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="relative w-20 h-20 mx-auto mb-6">
          <div className="absolute inset-0 border-4 border-white/20 rounded-full" />
          <div className="absolute inset-0 border-4 border-t-emerald-500 rounded-full animate-spin" />
          <div className="absolute inset-2 border-4 border-b-emerald-400 rounded-full animate-spin" style={{ animationDirection: 'reverse', animationDuration: '0.8s' }} />
        </div>
        <p className="text-white/70 text-lg font-medium">正在获取数据...</p>
        <p className="text-white/50 text-sm mt-2">请稍候</p>
      </div>
    </div>
  );
};

export default LoadingState;
