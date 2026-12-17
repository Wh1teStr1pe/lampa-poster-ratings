export type Phase =
  | 'new'
  | 'local'
  | 'delay'
  | 'reading'
  | 'subscribed'
  | 'settled'
  | 'disposed'
  | 'queued'
  | 'yielding'
  | 'working'
  | 'interruptible'
  | 'draining'
  | 'grace'
  | 'cancelled'
  | 'done';
export type Signal =
  | 'DELAY'
  | 'LOCAL'
  | 'TIMER'
  | 'JOIN'
  | 'REFUSED'
  | 'RESULT'
  | 'CLOSE'
  | 'START'
  | 'YIELD'
  | 'REQUEUE'
  | 'ARM'
  | 'DISARM'
  | 'LEAVE'
  | 'RETURN'
  | 'RESET'
  | 'ABORT'
  | 'FINISH';
export type Graph = Partial<Record<Phase, Partial<Record<Signal, Phase>>>>;
export interface Machine {
  state(): Phase;
  send(event: Signal): void;
  stop(): void;
}
export type Factory = () => Machine;
export type Engine = (initial: Phase, graph: Graph) => Factory;
