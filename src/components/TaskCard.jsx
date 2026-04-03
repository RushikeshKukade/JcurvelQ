import React, { useState } from 'react';

// ─── Status config ────────────────────────────────────────────────────────────
const STATUS = {
  pending: {
    icon: '○',
    label: 'Waiting',
    dot: 'text-zinc-600',
    badge: 'bg-zinc-800 text-zinc-500 border-zinc-700',
    border: 'border-zinc-800',
    glow: '',
  },
  running: {
    icon: '◎',
    label: 'Running',
    dot: 'text-sky-400 animate-pulse',
    badge: 'bg-sky-950 text-sky-300 border-sky-800',
    border: 'border-sky-800/50',
    glow: 'shadow-sky-900/30',
  },
  complete: {
    icon: '✓',
    label: 'Complete',
    dot: 'text-emerald-400',
    badge: 'bg-emerald-950 text-emerald-300 border-emerald-800',
    border: 'border-emerald-800/40',
    glow: '',
  },
  failed: {
    icon: '✕',
    label: 'Failed',
    dot: 'text-red-400',
    badge: 'bg-red-950 text-red-300 border-red-800',
    border: 'border-red-800/50',
    glow: 'shadow-red-900/20',
  },
  cancelled: {
    icon: '◈',
    label: 'Sufficient data',
    dot: 'text-amber-400',
    badge: 'bg-amber-950/60 text-amber-300 border-amber-700/50',
    border: 'border-amber-800/30',
    glow: '',
  },
};

function QualityDot({ score }) {
  if (score === null || score === undefined) return null;
  const pct = Math.round(score * 100);
  const color = score >= 0.9 ? 'text-emerald-400' : score >= 0.7 ? 'text-amber-400' : 'text-red-400';
  return (
    <span className={`text-xs font-mono ${color} ml-1`} title={`Quality score: ${pct}%`}>
      {pct}%
    </span>
  );
}

function ToolCallRow({ call }) {
  return (
    <div className="flex items-start gap-2 py-1.5 border-b border-zinc-800/60 last:border-0">
      <span className="text-xs font-mono text-violet-400 mt-0.5 shrink-0">⌘</span>
      <div className="flex-1 min-w-0">
        <span className="text-xs font-mono text-violet-300">{call.tool}</span>
        <p className="text-xs text-zinc-500 mt-0.5 truncate">{call.input_summary}</p>
        {call.output_summary && (
          <p className="text-xs text-zinc-400 mt-0.5">↳ {call.output_summary}</p>
        )}
      </div>
    </div>
  );
}

export function TaskCard({ task, isParallel }) {
  const [expanded, setExpanded] = useState(false);
  const cfg = STATUS[task.status] || STATUS.pending;
  const hasFailed = task.errorHistory.length > 0;
  const recoveredFailures = task.errorHistory.filter(e => e.recovered);
  const permanentFailure = task.status === 'failed';

  // Determine output to show: final output if available, else last partial
  const displayOutput = task.finalOutput || task.partialOutputs[task.partialOutputs.length - 1] || null;
  const hasTools = task.toolCalls.length > 0;
  const hasThoughts = task.thoughts.length > 0;

  return (
    <div className={`rounded-lg border bg-zinc-900/80 backdrop-blur transition-all duration-300 ${cfg.border} ${cfg.glow ? `shadow-lg ${cfg.glow}` : ''} ${isParallel ? 'border-l-2' : ''}`}>
      {/* Header */}
      <div
        className="flex items-start gap-3 px-4 py-3 cursor-pointer select-none"
        onClick={() => setExpanded(e => !e)}
      >
        <span className={`text-sm mt-0.5 shrink-0 font-mono ${cfg.dot}`}>{cfg.icon}</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm text-zinc-200 font-medium leading-snug">{task.label}</span>
          </div>
          <div className="flex items-center gap-2 mt-1 flex-wrap">
            <span className="text-xs font-mono text-zinc-600 bg-zinc-800 px-1.5 py-0.5 rounded">{task.agent}</span>
            <span className={`text-xs font-medium px-1.5 py-0.5 rounded border ${cfg.badge}`}>
              {task.status === 'cancelled' ? 'Sufficient data' : cfg.label}
            </span>
            {recoveredFailures.length > 0 && (
              <span className="text-xs text-amber-400 font-mono">↺ retried {recoveredFailures.length}×</span>
            )}
          </div>
          {/* Cancelled message */}
          {task.status === 'cancelled' && task.cancelMessage && (
            <p className="text-xs text-amber-300/70 mt-1.5 italic">{task.cancelMessage}</p>
          )}
          {/* Permanent failure */}
          {permanentFailure && task.errorHistory.length > 0 && (
            <p className="text-xs text-red-400/80 mt-1.5">
              {task.errorHistory[task.errorHistory.length - 1]?.error}
            </p>
          )}
          {/* Streaming partial output (not final) shown inline */}
          {task.status === 'running' && !task.finalOutput && task.partialOutputs.length > 0 && (
            <p className="text-xs text-zinc-400 mt-2 leading-relaxed line-clamp-2">
              {task.partialOutputs[task.partialOutputs.length - 1].content}
            </p>
          )}
        </div>
        {/* Expand chevron */}
        {(hasTools || hasThoughts || displayOutput) && (
          <span className={`text-zinc-600 text-xs mt-1 transition-transform duration-200 shrink-0 ${expanded ? 'rotate-90' : ''}`}>▶</span>
        )}
      </div>

      {/* Expanded body */}
      {expanded && (
        <div className="px-4 pb-3 border-t border-zinc-800/60 pt-3 space-y-3">

          {/* Agent thoughts */}
          {hasThoughts && (
            <div>
              <p className="text-xs font-mono text-zinc-600 uppercase tracking-wider mb-1.5">Agent reasoning</p>
              {task.thoughts.map((t, i) => (
                <div key={i} className="flex gap-2 mb-1">
                  <span className="text-zinc-600 text-xs mt-0.5 shrink-0">💭</span>
                  <p className="text-xs text-zinc-500 italic leading-relaxed">{t.thought}</p>
                </div>
              ))}
            </div>
          )}

          {/* Tool calls */}
          {hasTools && (
            <div>
              <p className="text-xs font-mono text-zinc-600 uppercase tracking-wider mb-1.5">Tool calls</p>
              <div className="rounded-md bg-zinc-950/60 border border-zinc-800 px-3 py-1">
                {task.toolCalls.map((call, i) => (
                  <ToolCallRow key={i} call={call} />
                ))}
              </div>
            </div>
          )}

          {/* Error history */}
          {hasFailed && (
            <div>
              <p className="text-xs font-mono text-zinc-600 uppercase tracking-wider mb-1.5">Error history</p>
              {task.errorHistory.map((e, i) => (
                <div key={i} className="flex items-start gap-2 mb-1">
                  <span className={`text-xs mt-0.5 ${e.recovered ? 'text-amber-500' : 'text-red-500'}`}>
                    {e.recovered ? '↺' : '✕'}
                  </span>
                  <p className="text-xs text-zinc-500">{e.error} {e.recovered && <span className="text-amber-500">(recovered)</span>}</p>
                </div>
              ))}
            </div>
          )}

          {/* Final / partial output */}
          {displayOutput && (
            <div>
              <div className="flex items-center gap-2 mb-1.5">
                <p className="text-xs font-mono text-zinc-600 uppercase tracking-wider">
                  {displayOutput.is_final ? 'Output' : 'Partial output'}
                </p>
                <QualityDot score={displayOutput.quality_score} />
                {!displayOutput.is_final && (
                  <span className="text-xs text-zinc-600 italic">streaming…</span>
                )}
              </div>
              <div className="rounded-md bg-zinc-950/60 border border-zinc-800 px-3 py-2">
                <p className="text-xs text-zinc-300 leading-relaxed">{displayOutput.content}</p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
