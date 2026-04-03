import React, { useState } from 'react';
import { TaskCard } from './TaskCard';

export function ParallelGroup({ groupId, tasks }) {
  const allComplete = tasks.every(t => t.status === 'complete' || t.status === 'cancelled');
  const anyRunning = tasks.some(t => t.status === 'running');
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="relative">
      {/* Left rail indicating parallelism */}
      <div className="absolute left-0 top-0 bottom-0 w-0.5 bg-gradient-to-b from-sky-700/60 via-sky-600/40 to-sky-700/20 rounded-full ml-2" />

      <div className="pl-6">
        {/* Group header */}
        <button
          onClick={() => setCollapsed(c => !c)}
          className="flex items-center gap-2 mb-2 group"
        >
          <div className="flex items-center gap-1.5">
            {anyRunning ? (
              <span className="flex gap-0.5">
                {[0, 1, 2].map(i => (
                  <span
                    key={i}
                    className="w-1 h-1 rounded-full bg-sky-400 animate-bounce"
                    style={{ animationDelay: `${i * 150}ms` }}
                  />
                ))}
              </span>
            ) : (
              <span className={`w-2 h-2 rounded-full ${allComplete ? 'bg-emerald-500' : 'bg-zinc-600'}`} />
            )}
            <span className="text-xs font-mono text-zinc-500 uppercase tracking-wider group-hover:text-zinc-400 transition-colors">
              Parallel · {tasks.length} tasks
            </span>
          </div>
          <span className={`text-zinc-700 text-xs transition-transform duration-200 ${collapsed ? '' : 'rotate-90'}`}>▶</span>
        </button>

        {/* Tasks in group */}
        {!collapsed && (
          <div className="space-y-2">
            {tasks.map(task => (
              <TaskCard key={task.id} task={task} isParallel />
            ))}
          </div>
        )}

        {collapsed && (
          <div className="flex gap-1 flex-wrap mb-1">
            {tasks.map(task => (
              <span
                key={task.id}
                className="text-xs px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-500 border border-zinc-700"
              >
                {task.label.slice(0, 28)}{task.label.length > 28 ? '…' : ''}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
