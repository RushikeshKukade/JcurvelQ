import React, { useRef, useCallback } from 'react';
import { useAgentRun } from '../hooks/useAgentRun';
import { MockEventEmitter } from '../../mock/MockEventEmitter';
import { RunHeader } from './RunHeader';
import { CoordinatorThoughts } from './CoordinatorThoughts';
import { TaskList } from './TaskList';
import { FinalOutput } from './FinalOutput';
import { IdleState } from './IdleState';

import successFixture from '../../mock/fixtures/run_success.json';
import errorFixture from '../../mock/fixtures/run_error.json';

export function AgentRunPanel() {
  const { state, handleEvent, reset } = useAgentRun();
  const emitterRef = useRef(null);

  const startFixture = useCallback((fixture) => {
    if (emitterRef.current) emitterRef.current.stop();
    reset();

    // Tiny defer so reset clears state before first event fires
    setTimeout(() => {
      const emitter = new MockEventEmitter(fixture, handleEvent, () => {});
      emitterRef.current = emitter;
      emitter.start();
    }, 50);
  }, [reset, handleEvent]);

  const handleReset = useCallback(() => {
    if (emitterRef.current) emitterRef.current.stop();
    reset();
  }, [reset]);

  const isIdle = state.status === 'idle';
  const isRunning = state.status === 'running';
  const isComplete = state.status === 'complete';
  const isFailed = state.status === 'failed';

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans">
      {/* Top nav */}
      <header className="border-b border-zinc-800/70 px-6 py-3 flex items-center justify-between bg-zinc-950/80 backdrop-blur sticky top-0 z-10">
        <div className="flex items-center gap-2.5">
          <span className="text-sky-400 text-lg font-mono">⬡</span>
          <span className="text-sm font-semibold text-zinc-300 tracking-tight">JcurveIQ</span>
          <span className="text-zinc-700 text-xs font-mono">/ Agent Run</span>
        </div>
        <div className="flex items-center gap-2">
          {!isIdle && (
            <>
              <button
                onClick={() => startFixture(successFixture)}
                className="text-xs px-3 py-1.5 rounded-md bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-zinc-200 transition-colors border border-zinc-700"
              >
                ▶ Success fixture
              </button>
              <button
                onClick={() => startFixture(errorFixture)}
                className="text-xs px-3 py-1.5 rounded-md bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-zinc-200 transition-colors border border-zinc-700"
              >
                ⚠ Error fixture
              </button>
              <button
                onClick={handleReset}
                className="text-xs px-3 py-1.5 rounded-md bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-zinc-200 transition-colors border border-zinc-700"
              >
                ↺ Reset
              </button>
            </>
          )}
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-3xl mx-auto px-4 py-6">
        {isIdle ? (
          <IdleState
            onStartSuccess={() => startFixture(successFixture)}
            onStartError={() => startFixture(errorFixture)}
          />
        ) : (
          <div>
            {/* Run header */}
            <RunHeader
              status={state.status}
              query={state.query}
              elapsedMs={state.elapsedMs}
              runId={state.runId}
            />

            {/* Coordinator thoughts (collapsible) */}
            <CoordinatorThoughts thoughts={state.thoughts} />

            {/* Task list */}
            <div className="mb-2">
              <p className="text-xs font-mono text-zinc-600 uppercase tracking-widest mb-3">
                Tasks · {state.taskOrder.length}
              </p>
              <TaskList taskOrder={state.taskOrder} tasks={state.tasks} />
            </div>

            {/* Run error banner */}
            {isFailed && state.errorMessage && (
              <div className="mt-4 rounded-lg border border-red-800/50 bg-red-950/30 px-4 py-3">
                <div className="flex items-start gap-2">
                  <span className="text-red-400 text-sm shrink-0 mt-0.5">⚠</span>
                  <div>
                    <p className="text-sm font-medium text-red-300">Run failed</p>
                    <p className="text-xs text-red-400/70 mt-0.5">{state.errorMessage}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Final output */}
            {isComplete && state.finalOutput && (
              <FinalOutput output={state.finalOutput} status={state.status} />
            )}
          </div>
        )}
      </main>
    </div>
  );
}
