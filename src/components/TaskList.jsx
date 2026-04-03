import React from 'react';
import { TaskCard } from './TaskCard';
import { ParallelGroup } from './ParallelGroup';

/**
 * Organise tasks into rendering segments:
 * - Tasks without a parallel_group render as individual TaskCards
 * - Tasks sharing a parallel_group are collected and rendered as a ParallelGroup
 * Order is preserved as tasks appear in taskOrder.
 */
function buildSegments(taskOrder, tasks) {
  const segments = [];
  const seenGroups = new Set();

  for (const id of taskOrder) {
    const task = tasks[id];
    if (!task) continue;

    if (!task.parallel_group) {
      segments.push({ type: 'single', task });
    } else {
      if (!seenGroups.has(task.parallel_group)) {
        seenGroups.add(task.parallel_group);
        const groupTasks = taskOrder
          .map(tid => tasks[tid])
          .filter(t => t && t.parallel_group === task.parallel_group);
        segments.push({ type: 'group', groupId: task.parallel_group, tasks: groupTasks });
      }
    }
  }

  return segments;
}

export function TaskList({ taskOrder, tasks }) {
  const segments = buildSegments(taskOrder, tasks);

  if (segments.length === 0) {
    return (
      <div className="text-center py-8 text-zinc-700 text-sm">
        Waiting for tasks…
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {segments.map((seg, i) => {
        if (seg.type === 'single') {
          return <TaskCard key={seg.task.id} task={seg.task} isParallel={false} />;
        }
        return (
          <ParallelGroup key={seg.groupId} groupId={seg.groupId} tasks={seg.tasks} />
        );
      })}
    </div>
  );
}
