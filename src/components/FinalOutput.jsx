import React from 'react';

export function FinalOutput({ output, status }) {
  if (!output) return null;

  return (
    <div className="mt-6 rounded-xl border border-emerald-700/40 bg-gradient-to-b from-emerald-950/40 to-zinc-900/60 overflow-hidden">
      {/* Header bar */}
      <div className="flex items-center gap-2 px-5 py-3 border-b border-emerald-800/30 bg-emerald-950/30">
        <span className="text-emerald-400 text-base">✦</span>
        <span className="text-sm font-semibold text-emerald-300 tracking-wide">Research Output</span>
        <div className="ml-auto flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
          <span className="text-xs text-emerald-500 font-mono">Analysis complete</span>
        </div>
      </div>

      {/* Summary */}
      <div className="px-5 py-4">
        <p className="text-zinc-200 text-sm leading-relaxed">{output.summary}</p>

        {/* Citations */}
        {output.citations && output.citations.length > 0 && (
          <div className="mt-4 pt-3 border-t border-zinc-800/60">
            <p className="text-xs font-mono text-zinc-600 uppercase tracking-wider mb-2">Sources</p>
            <div className="flex flex-wrap gap-2">
              {output.citations.map(c => (
                <div
                  key={c.ref_id}
                  className="flex items-center gap-1.5 text-xs bg-zinc-800/70 border border-zinc-700/50 rounded-md px-2.5 py-1.5 text-zinc-400"
                >
                  <span className="text-zinc-600">📄</span>
                  <span>{c.title}</span>
                  <span className="text-zinc-600">·</span>
                  <span className="text-zinc-500">{c.source} p.{c.page}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
