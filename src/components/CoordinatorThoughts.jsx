import React, { useState } from 'react';

export function CoordinatorThoughts({ thoughts }) {
  const [open, setOpen] = useState(false);
  const coordinatorThoughts = thoughts.filter(t => t.task_id === 'coordinator' || t.task_id === null);

  if (coordinatorThoughts.length === 0) return null;

  return (
    <div className="mb-4">
      <button
        onClick={() => setOpen(o => !o)}
        className="flex items-center gap-2 text-xs text-zinc-600 hover:text-zinc-400 transition-colors group"
      >
        <span>💭</span>
        <span className="font-mono uppercase tracking-wider">Coordinator reasoning</span>
        <span className={`transition-transform duration-200 ${open ? 'rotate-90' : ''}`}>▶</span>
      </button>

      {open && (
        <div className="mt-2 pl-4 border-l border-zinc-800 space-y-2">
          {coordinatorThoughts.map((t, i) => (
            <p key={i} className="text-xs text-zinc-500 italic leading-relaxed">{t.thought}</p>
          ))}
        </div>
      )}
    </div>
  );
}
