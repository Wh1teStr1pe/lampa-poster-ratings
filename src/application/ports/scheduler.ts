export type Cancel = () => void;

export interface Scheduler {
  // Runs once after the delay unless cancelled first.
  after(ms: number, run: () => void): Cancel;
}
