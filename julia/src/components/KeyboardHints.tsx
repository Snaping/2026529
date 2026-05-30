import { useState, useEffect } from 'react';
import { Keyboard, X } from 'lucide-react';

export function KeyboardHints() {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false);
    }, 8000);
    return () => clearTimeout(timer);
  }, []);

  if (!isVisible) {
    return (
      <button
        onClick={() => setIsVisible(true)}
        className="fixed top-4 left-4 z-50 p-2 bg-black/60 backdrop-blur-md rounded-lg border border-cyan-500/30 text-cyan-400 hover:bg-black/80 transition-all"
      >
        <Keyboard size={18} />
      </button>
    );
  }

  return (
    <div className="fixed top-4 left-4 z-50 bg-black/70 backdrop-blur-md rounded-lg border border-cyan-500/30 p-4 max-w-xs">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2 text-cyan-400">
          <Keyboard size={16} />
          <span className="font-semibold text-sm">键盘快捷键</span>
        </div>
        <button
          onClick={() => setIsVisible(false)}
          className="text-gray-400 hover:text-cyan-400 transition-colors"
        >
          <X size={16} />
        </button>
      </div>
      <div className="space-y-2 text-xs">
        <div className="flex justify-between">
          <span className="text-gray-400">方向键 / WASD</span>
          <span className="text-cyan-300">移动视图</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-400">+ / -</span>
          <span className="text-cyan-300">缩放</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-400">R</span>
          <span className="text-cyan-300">重置视图</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-400">空格</span>
          <span className="text-cyan-300">暂停/播放动画</span>
        </div>
      </div>
    </div>
  );
}
