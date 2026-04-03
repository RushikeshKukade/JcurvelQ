import React from 'react';

export function IdleState({ onStartSuccess, onStartError }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="w-16 h-16 rounded-2xl bg-zinc-800 border border-zinc-700 flex items-center justify-center mb-5">
        <span className="text-2xl">⬡</span>
      </div>
      <h2 className="text-zinc-300 font-semibold text-lg mb-1">No active run</h2>
      <p className="text-zinc-600 text-sm max-w-xs mb-8 leading-relaxed">
        Submit a research query to watch the agent pipeline unfold in real time.
      </p>
      <div className="flex gap-3">
        <button
          onClick={onStartSuccess}
          className="px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-sm font-medium transition-colors"
        >
          ▶ Run success fixture
        </button>
        <button
          onClick={onStartError}
          className="px-4 py-2 rounded-lg bg-zinc-700 hover:bg-zinc-600 text-zinc-200 text-sm font-medium transition-colors"
        >
          ⚠ Run error fixture
        </button>
      </div>
    </div>
  );
}
