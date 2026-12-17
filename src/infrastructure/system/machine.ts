import type { Engine, Phase } from '../../application/ports/system/lifecycle';
import { type MachineState, createMachine, interpret, state, transition } from 'robot3';
export const engine: Engine = (initial, graph) => {
  const states: Record<string, MachineState<string>> = Object.fromEntries(
    Object.entries(graph).map(([id, on]) => [id, state(...Object.entries(on).map(([event, to]) => transition(event, to)))])
  );
  const spec = createMachine(initial, states);
  return () => {
    const service = interpret(spec, () => {});
    let stopped = false;
    return {
      state: () => service.machine.current as Phase,
      send(signal) {
        if (!stopped) service.send(signal);
      },
      stop() {
        stopped = true;
      },
    };
  };
};
