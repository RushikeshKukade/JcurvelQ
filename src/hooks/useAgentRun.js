import { useReducer, useRef, useEffect, useCallback } from 'react';

// ─── State shape ────────────────────────────────────────────────────────────
const initialState = {
  status: 'idle',        // idle | running | complete | failed
  runId: null,
  query: null,
  startTime: null,
  elapsedMs: 0,
  tasks: {},             // taskId → TaskRecord
  taskOrder: [],         // ordered list of taskIds as they appear
  thoughts: [],          // { task_id, thought, timestamp }[]
  finalOutput: null,     // run_complete output
  errorMessage: null,
};

// ─── Task record shape ───────────────────────────────────────────────────────
function makeTask(event) {
  return {
    id: event.task_id,
    label: event.label,
    agent: event.agent,
    spawned_by: event.spawned_by,
    parallel_group: event.parallel_group,
    depends_on: event.depends_on || [],
    status: 'pending',       // pending | running | complete | failed | cancelled
    toolCalls: [],           // [{ tool, input_summary, output_summary, timestamp }]
    partialOutputs: [],      // [{ content, is_final, quality_score, timestamp }]
    finalOutput: null,
    errorHistory: [],        // track failed → retry sequences
    cancelReason: null,
    cancelMessage: null,
    thoughts: [],
    retryCount: 0,
    timestamp: event.timestamp,
  };
}

// ─── Reducer ─────────────────────────────────────────────────────────────────
function reducer(state, action) {
  switch (action.type) {

    case 'run_started':
      return {
        ...initialState,
        status: 'running',
        runId: action.run_id,
        query: action.query,
        startTime: Date.now(),
      };

    case 'agent_thought': {
      const thought = { task_id: action.task_id, thought: action.thought, timestamp: action.timestamp };
      // Also attach to task if it's a task thought
      if (action.task_id && action.task_id !== 'coordinator' && state.tasks[action.task_id]) {
        return {
          ...state,
          thoughts: [...state.thoughts, thought],
          tasks: {
            ...state.tasks,
            [action.task_id]: {
              ...state.tasks[action.task_id],
              thoughts: [...state.tasks[action.task_id].thoughts, thought],
            },
          },
        };
      }
      return { ...state, thoughts: [...state.thoughts, thought] };
    }

    case 'task_spawned': {
      if (state.tasks[action.task_id]) return state; // idempotent
      return {
        ...state,
        tasks: { ...state.tasks, [action.task_id]: makeTask(action) },
        taskOrder: [...state.taskOrder, action.task_id],
      };
    }

    case 'task_update': {
      const task = state.tasks[action.task_id];
      if (!task) return state;
      const updates = { status: action.status };

      if (action.status === 'failed') {
        updates.errorHistory = [
          ...task.errorHistory,
          { error: action.error, timestamp: action.timestamp, recovered: false },
        ];
      }
      // If task goes back to running after a failure, mark last error as recovered
      if (action.status === 'running' && task.status === 'failed') {
        updates.retryCount = task.retryCount + 1;
        updates.errorHistory = task.errorHistory.map((e, i) =>
          i === task.errorHistory.length - 1 ? { ...e, recovered: true } : e
        );
      }
      if (action.status === 'cancelled') {
        updates.cancelReason = action.reason;
        updates.cancelMessage = action.message;
      }

      return {
        ...state,
        tasks: { ...state.tasks, [action.task_id]: { ...task, ...updates } },
      };
    }

    case 'tool_call': {
      const task = state.tasks[action.task_id];
      if (!task) return state;
      const call = {
        tool: action.tool,
        input_summary: action.input_summary,
        output_summary: null,
        timestamp: action.timestamp,
        id: `${action.task_id}-${action.tool}-${action.timestamp}`,
      };
      return {
        ...state,
        tasks: {
          ...state.tasks,
          [action.task_id]: { ...task, toolCalls: [...task.toolCalls, call] },
        },
      };
    }

    case 'tool_result': {
      const task = state.tasks[action.task_id];
      if (!task) return state;
      // Match to the most recent call for this tool without an output yet
      const toolCalls = task.toolCalls.map((c) => {
        if (c.tool === action.tool && c.output_summary === null) {
          return { ...c, output_summary: action.output_summary };
        }
        return c;
      });
      return {
        ...state,
        tasks: { ...state.tasks, [action.task_id]: { ...task, toolCalls } },
      };
    }

    case 'partial_output': {
      const task = state.tasks[action.task_id];
      if (!task) return state;
      const output = {
        content: action.content,
        is_final: action.is_final,
        quality_score: action.quality_score,
        timestamp: action.timestamp,
      };
      const partialOutputs = [...task.partialOutputs, output];
      const finalOutput = action.is_final ? output : task.finalOutput;
      return {
        ...state,
        tasks: {
          ...state.tasks,
          [action.task_id]: { ...task, partialOutputs, finalOutput },
        },
      };
    }

    case 'run_complete':
      return {
        ...state,
        status: 'complete',
        finalOutput: action.output,
        elapsedMs: action.duration_ms,
      };

    case 'run_error':
      return {
        ...state,
        status: 'failed',
        errorMessage: action.message,
      };

    case 'tick':
      return { ...state, elapsedMs: state.startTime ? Date.now() - state.startTime : 0 };

    case 'reset':
      return { ...initialState };

    default:
      return state;
  }
}

// ─── Hook ────────────────────────────────────────────────────────────────────
export function useAgentRun() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const tickRef = useRef(null);

  const startTick = useCallback(() => {
    if (tickRef.current) return;
    tickRef.current = setInterval(() => dispatch({ type: 'tick' }), 500);
  }, []);

  const stopTick = useCallback(() => {
    if (tickRef.current) { clearInterval(tickRef.current); tickRef.current = null; }
  }, []);

  const handleEvent = useCallback((event) => {
    dispatch(event);
    if (event.type === 'run_started') startTick();
    if (event.type === 'run_complete' || event.type === 'run_error') stopTick();
  }, [startTick, stopTick]);

  const reset = useCallback(() => {
    stopTick();
    dispatch({ type: 'reset' });
  }, [stopTick]);

  useEffect(() => () => stopTick(), [stopTick]);

  return { state, handleEvent, reset };
}
