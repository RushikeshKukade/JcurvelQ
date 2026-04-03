import React from 'react';

function formatElapsed(ms) {
  if (ms < 1000) return `${ms}ms`;
  const s = Math.floor(ms / 1000);
  const m = Math.floor(s / 60);
  if (m === 0) return `${s}s`;
  return `${m}m ${s % 60}s`;
}

const STATUS_CONFIG = {
  running: { label: 'Running', dot: 'bg-sky-400 animate-pulse', text: 'text-sky-300', bar: 'bg-sky-500/20 border-sky-500/30' },
  complete: { label: 'Complete', dot: 'bg-emerald-400', text: 'text-emerald-300', bar: 'bg-emerald-500/10 border-emerald-500/20' },
  failed: { label: 'Failed', dot: 'bg-red-400', text: 'text-red-300', bar: 'bg-red-500/10 border-red-500/20' },
  idle: { label: 'Idle', dot: 'bg-zinc-500', text: 'text-zinc-400', bar: 'bg-zinc-800/50 border-zinc-700/30' },
};

export function RunHeader({ status, query, elapsedMs, runId }) {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.idle;

  return (
    <div className={`rounded-xl border px-5 py-4 mb-4 ${cfg.bar}`}>
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-mono text-zinc-500 uppercase tracking-widest">Research Query</span>
            {runId && <span className="text-xs font-mono text-zinc-600">#{runId}</span>}
          </div>
          <p className="text-zinc-100 font-medium text-base leading-snug">{query || '—'}</p>
        </div>
        <div className="flex items-center gap-3 shrink-0 mt-0.5">
          {status === 'running' && (
            <span className="text-sm font-mono text-zinc-400">{formatElapsed(elapsedMs)}</span>
          )}
          {status === 'complete' && elapsedMs > 0 && (
            <span className="text-sm font-mono text-zinc-500">{formatElapsed(elapsedMs)}</span>
          )}
          <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-medium ${cfg.text} ${cfg.bar}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
            {cfg.label}
          </div>
        </div>
      </div>
    </div>
  );
}
