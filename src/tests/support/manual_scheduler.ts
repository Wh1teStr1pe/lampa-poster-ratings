import type { Scheduler } from '../../application/ports/scheduler';

// A scheduler that runs delayed work only when the test asks it to.
export function manualScheduler() {
  let tasks: { run: () => void; cancelled: boolean }[] = [];
  const scheduler: Scheduler = {
    after(_ms, run) {
      const task = { run, cancelled: false };
      tasks.push(task);
      return () => { task.cancelled = true; };
    },
  };
  return {
    scheduler,
    runDue() {
      const due = tasks;
      tasks = [];
      for (const task of due) if (!task.cancelled) task.run();
    },
  };
}

export async function settle(rounds = 8) {
  for (let i = 0; i < rounds; i++) await new Promise(resolve => setImmediate(resolve));
}
